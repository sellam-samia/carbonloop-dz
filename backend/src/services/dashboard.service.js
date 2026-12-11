const analysisModel = require('../models/analysis.model');
const { namesOf } = require('./analysis.service');

async function getDashboard(company) {
  const a = await analysisModel.latestDoneForCompany(company.id);
  if (!a) return { hasAnalysis: false };

  const [monthly, anomalies, optimization] = await Promise.all([
    analysisModel.getMonthly(a.id),
    analysisModel.getAnomalies(a.id),
    analysisModel.getDefaultOptimization(a.id),
  ]);
  const flagged = new Set(anomalies.map((x) => x.month));

  return {
    hasAnalysis: true,
    analysisId: a.id,
    filename: a.filename,
    analyzedAt: a.createdAt,
    co2Total12m: a.co2Total12m,
    co2Process12m: a.co2Process12m,
    processSharePct: a.co2Total12m > 0 ? Math.round((a.co2Process12m / a.co2Total12m) * 100) : 0,
    anomalies: {
      total: anomalies.length,
      gas: anomalies.filter((x) => x.source === 'GAS').length,
      electricity: anomalies.filter((x) => x.source === 'ELECTRICITY').length,
    },
    avoidable: optimization && {
      budgetDa: optimization.budgetDa,
      co2AvoidedT: optimization.co2AvoidedT,
      savingsDaYear: optimization.savingsDaYear,
      actionNames: namesOf(optimization.actionCodes, a.actions),
    },
    monthly: monthly.map((m) => ({ month: m.month, totalT: m.totalT, isAnomaly: flagged.has(m.month) })),
  };
}

module.exports = { getDashboard };