const analysisModel = require('../models/analysis.model');
const importModel = require('../models/import.model');
const analytics = require('./analytics.client');
const withTransaction = require('../utils/transaction');
const parseId = require('../utils/parseId');
const AppError = require('../utils/AppError');

const DEFAULT_BUDGET_DA = 10000000; // default budget shown in the UI
const MAX_BUDGET_DA = 1e13;

// The values used for one analysis: saved with it, so a result can be reproduced.
const snapshotOf = (company) => ({
  sector: company.sector.code,
  gas_price_da: company.gasPriceDa,
  elec_price_da: company.elecPriceDa,
  preheater_temp: company.preheaterTemp,
  cooler_temp: company.coolerTemp,
  moisture_pct: company.moisturePct,
  language: company.language,
});

async function buildPayload(assumptions, importId) {
  const { sector, ...settings } = assumptions;
  return { sector, settings, months: await importModel.getMonths(importId) };
}

const actionOut = (a) => ({
  code: a.code, name: a.name, co2AvoidedT: a.co2_avoided_t, savingsDaYear: a.savings_da_year,
  investmentDa: a.investment_da, paybackYears: a.payback_years,
});

const namesOf = (codes, actions) =>
  (codes || []).map((c) => actions.find((a) => a.code === c)?.name || c);

const optOut = (row, actions) => (row ? { ...row, actionNames: namesOf(row.actionCodes, actions) } : null);
const simOut = (row, actions) => (row ? { ...row, actionNames: namesOf(row.actionCodes, actions) } : null);

async function findAnalysisOr404(company, rawId) {
  const a = await analysisModel.findOwned(parseId(rawId), company.id);
  if (!a) throw new AppError('Analysis not found', 404);
  return a;
}

async function runAnalysis(company, rawImportId) {
  const imp = await importModel.findOwned(parseId(rawImportId), company.id);
  if (!imp) throw new AppError('Import not found', 404);

  const assumptions = snapshotOf(company);
  const analysisId = await analysisModel.createRunning(imp.id, company.language, assumptions);

  try {
    const payload = await buildPayload(assumptions, imp.id);
    const result = await analytics.analyze(payload);
    const optimization = await analytics.optimize({ ...payload, budget_da: DEFAULT_BUDGET_DA });

    await withTransaction(async (conn) => {
      await analysisModel.saveResults(conn, analysisId, result);
      await analysisModel.insertOptimization(conn, analysisId, DEFAULT_BUDGET_DA, optimization, true);
    });
    return { analysisId };
  } catch (err) {
    await analysisModel.markFailed(analysisId, err.message).catch(() => {});
    throw err;
  }
}

async function getAnalysis(company, rawId) {
  const a = await findAnalysisOr404(company, rawId);
  const base = {
    id: a.id, status: a.status, errorMessage: a.errorMessage, createdAt: a.createdAt, language: a.language,
    import: { id: a.importId, filename: a.filename, monthsCount: a.monthsCount },
    assumptions: a.assumptions,
  };
  if (a.status !== 'DONE') return base;

  const [monthly, anomalies, recommendations, heat, optimization, reportSimulation] = await Promise.all([
    analysisModel.getMonthly(a.id),
    analysisModel.getAnomalies(a.id),
    analysisModel.getRecommendations(a.id),
    analysisModel.getHeat(a.id),
    analysisModel.getLatestOptimization(a.id),
    analysisModel.getReportSimulation(a.id),
  ]);
  const flagged = new Set(anomalies.map((x) => x.month));

  return {
    ...base,
    co2Total12m: a.co2Total12m,
    co2Process12m: a.co2Process12m,
    processSharePct: a.co2Total12m > 0 ? Math.round((a.co2Process12m / a.co2Total12m) * 100) : 0,
    monthly: monthly.map((m) => ({ ...m, isAnomaly: flagged.has(m.month) })),
    anomalies,
    recommendations,
    actions: a.actions.map(actionOut),
    heat,
    optimization: optOut(optimization, a.actions),
    reportSimulation: simOut(reportSimulation, a.actions),
  };
}

async function optimize(company, rawId, body) {
  const a = await findAnalysisOr404(company, rawId);
  if (a.status !== 'DONE') throw new AppError('Analysis is not finished', 409);

  const budget = Number(body.budgetDa);
  if (!Number.isFinite(budget) || budget <= 0 || budget > MAX_BUDGET_DA) {
    throw new AppError('budgetDa must be a positive number', 400);
  }

  const payload = await buildPayload(a.assumptions, a.importId);
  const result = await analytics.optimize({ ...payload, budget_da: budget });
  const id = await analysisModel.insertOptimization(analysisModel_pool(), a.id, budget, result, false);
  void id;
  return optOut(await analysisModel.getLatestOptimization(a.id), a.actions);
}

async function simulate(company, rawId, body) {
  const a = await findAnalysisOr404(company, rawId);
  if (a.status !== 'DONE') throw new AppError('Analysis is not finished', 409);

  const codes = body.actionCodes;
  if (!Array.isArray(codes) || codes.length === 0 || codes.some((c) => typeof c !== 'string')) {
    throw new AppError('actionCodes must be a non-empty list of action codes', 400);
  }
  const unique = [...new Set(codes)];
  const known = new Set(a.actions.map((x) => x.code));
  const unknown = unique.filter((c) => !known.has(c));
  if (unknown.length) throw new AppError(`Unknown action code(s): ${unknown.join(', ')}`, 400);

  const payload = await buildPayload(a.assumptions, a.importId);
  const result = await analytics.simulate({ ...payload, action_codes: unique });
  const id = await analysisModel.insertSimulation(analysisModel_pool(), a.id, unique, result);
  return simOut(await analysisModel.getSimulation(id), a.actions);
}

async function setInReport(company, rawId, body) {
  const sim = await analysisModel.findSimulationOwned(parseId(rawId), company.id);
  if (!sim) throw new AppError('Simulation not found', 404);

  const inReport = body.inReport === undefined ? true : body.inReport;
  if (typeof inReport !== 'boolean') throw new AppError('inReport must be true or false', 400);

  await withTransaction((conn) => analysisModel.setInReport(conn, sim.id, sim.analysisId, inReport));
  const a = await analysisModel.findOwned(sim.analysisId, company.id);
  return simOut(await analysisModel.getSimulation(sim.id), a.actions);
}

function analysisModel_pool() {
  return require('../config/database');
}

module.exports = { runAnalysis, getAnalysis, optimize, simulate, setInReport, namesOf, optOut };