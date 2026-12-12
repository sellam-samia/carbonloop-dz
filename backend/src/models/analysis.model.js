const pool = require('../config/database');
const { parseJson } = require('../utils/json');

async function createRunning(importId, language, assumptions) {
  const [r] = await pool.query(
    `INSERT INTO analyses (import_id, language, status, assumptions) VALUES (?, ?, 'RUNNING', ?)`,
    [importId, language, JSON.stringify(assumptions)]
  );
  return r.insertId;
}

async function markFailed(id, message) {
  await pool.query(
    `UPDATE analyses SET status = 'FAILED', error_message = ? WHERE id = ?`,
    [String(message).slice(0, 500), id]
  );
}

// Everything is saved inside one transaction (conn), then the analysis becomes DONE.
async function saveResults(conn, id, r) {
  await conn.query(
    'INSERT INTO emission_results (analysis_id, month, gas_t, electricity_t, diesel_t, process_t, total_t) VALUES ?',
    [r.monthly.map((m) => [id, m.month, m.gas_t, m.electricity_t, m.diesel_t, m.process_t, m.total_t])]
  );

  if (r.anomalies.length) {
    await conn.query(
      `INSERT INTO anomalies (analysis_id, month, source, alert_label, expected, actual, excess_pct,
                              excess_cost_da, excess_co2_t, advice_text, advice_source) VALUES ?`,
      [r.anomalies.map((a) => [id, a.month, a.source, a.alert_label, a.expected, a.actual,
        a.excess_pct, a.excess_cost_da, a.excess_co2_t, a.advice_text, a.advice_source])]
    );
  }

  if (r.recommendations.length) {
    await conn.query(
      `INSERT INTO recommendations (analysis_id, action_code, action_name, rank_position, co2_avoided_t,
                                    savings_da_year, investment_da, payback_years) VALUES ?`,
      [r.recommendations.map((a, i) => [id, a.code, a.name, i + 1, a.co2_avoided_t,
        a.savings_da_year, a.investment_da, a.payback_years])]
    );
  }

  if (r.heat) {
    const h = r.heat;
    await conn.query(
      `INSERT INTO heat_results (analysis_id, kwh_per_t, gwh_year, power_mw, co2_avoided_t, savings_da_year,
                                 invest_low_da, invest_high_da, payback_low, payback_high)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, h.kwh_per_t, h.gwh_year, h.power_mw, h.co2_avoided_t, h.savings_da_year,
        h.invest_low_da, h.invest_high_da, h.payback_low, h.payback_high]
    );
  }

  await conn.query(
    `UPDATE analyses SET status = 'DONE', error_message = NULL, co2_total_12m = ?, co2_process_12m = ?, actions = ?
     WHERE id = ?`,
    [r.co2Total12m, r.co2Process12m, JSON.stringify(r.actions), id]
  );
}

async function insertOptimization(db, analysisId, budgetDa, o, isDefault) {
  const [r] = await db.query(
    `INSERT INTO optimizations (analysis_id, budget_da, action_codes, co2_avoided_t, savings_da_year,
                                investment_da, payback_years, combos_in_budget, combos_total, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [analysisId, budgetDa, JSON.stringify(o.action_codes), o.co2_avoided_t, o.savings_da_year,
      o.investment_da, o.payback_years, o.combos_in_budget, o.combos_total, isDefault]
  );
  return r.insertId;
}

async function insertSimulation(db, analysisId, actionCodes, s) {
  const [r] = await db.query(
    `INSERT INTO simulations (analysis_id, action_codes, co2_before_t, co2_after_t, co2_avoided_t,
                              reduction_pct, savings_da_year, investment_da, payback_years)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [analysisId, JSON.stringify(actionCodes), s.co2_before_t, s.co2_after_t, s.co2_avoided_t,
      s.reduction_pct, s.savings_da_year, s.investment_da, s.payback_years]
  );
  return r.insertId;
}

const ANALYSIS_SELECT = `
  SELECT a.id, a.import_id AS importId, a.language, a.status, a.error_message AS errorMessage,
         a.co2_total_12m AS co2Total12m, a.co2_process_12m AS co2Process12m,
         a.assumptions, a.actions, a.created_at AS createdAt,
         i.filename, i.months_count AS monthsCount
  FROM analyses a JOIN imports i ON i.id = a.import_id`;

function shapeAnalysis(row) {
  if (!row) return null;
  return { ...row, assumptions: parseJson(row.assumptions, {}), actions: parseJson(row.actions, []) };
}

async function findOwned(id, companyId) {
  const [rows] = await pool.query(`${ANALYSIS_SELECT} WHERE a.id = ? AND i.company_id = ?`, [id, companyId]);
  return shapeAnalysis(rows[0]);
}

async function latestDoneForCompany(companyId) {
  const [rows] = await pool.query(
    `${ANALYSIS_SELECT} WHERE i.company_id = ? AND a.status = 'DONE' ORDER BY a.id DESC LIMIT 1`,
    [companyId]
  );
  return shapeAnalysis(rows[0]);
}

async function getMonthly(analysisId) {
  const [rows] = await pool.query(
    `SELECT DATE_FORMAT(month, '%Y-%m') AS month, gas_t AS gasT, electricity_t AS electricityT,
            diesel_t AS dieselT, process_t AS processT, total_t AS totalT
     FROM emission_results WHERE analysis_id = ? ORDER BY month`,
    [analysisId]
  );
  return rows;
}

async function getAnomalies(analysisId) {
  const [rows] = await pool.query(
    `SELECT id, DATE_FORMAT(month, '%Y-%m') AS month, source, alert_label AS alertLabel, expected, actual,
            excess_pct AS excessPct, excess_cost_da AS excessCostDa, excess_co2_t AS excessCo2T,
            advice_text AS adviceText, advice_source AS adviceSource
     FROM anomalies WHERE analysis_id = ? ORDER BY month, id`,
    [analysisId]
  );
  return rows;
}

async function getRecommendations(analysisId) {
  const [rows] = await pool.query(
    `SELECT id, action_code AS code, action_name AS name, rank_position AS rank, co2_avoided_t AS co2AvoidedT,
            savings_da_year AS savingsDaYear, investment_da AS investmentDa, payback_years AS paybackYears
     FROM recommendations WHERE analysis_id = ? ORDER BY rank_position`,
    [analysisId]
  );
  return rows;
}

async function getHeat(analysisId) {
  const [rows] = await pool.query(
    `SELECT kwh_per_t AS kwhPerT, gwh_year AS gwhYear, power_mw AS powerMw, co2_avoided_t AS co2AvoidedT,
            savings_da_year AS savingsDaYear, invest_low_da AS investLowDa, invest_high_da AS investHighDa,
            payback_low AS paybackLow, payback_high AS paybackHigh
     FROM heat_results WHERE analysis_id = ?`,
    [analysisId]
  );
  return rows[0] || null;
}

const OPT_SELECT = `
  SELECT id, budget_da AS budgetDa, action_codes AS actionCodes, co2_avoided_t AS co2AvoidedT,
         savings_da_year AS savingsDaYear, investment_da AS investmentDa, payback_years AS paybackYears,
         combos_in_budget AS combosInBudget, combos_total AS combosTotal, is_default AS isDefault,
         created_at AS createdAt
  FROM optimizations`;

const shapeOpt = (row) => (row ? { ...row, actionCodes: parseJson(row.actionCodes, []), isDefault: !!row.isDefault } : null);

async function getLatestOptimization(analysisId) {
  const [rows] = await pool.query(`${OPT_SELECT} WHERE analysis_id = ? ORDER BY id DESC LIMIT 1`, [analysisId]);
  return shapeOpt(rows[0]);
}

async function getDefaultOptimization(analysisId) {
  const [rows] = await pool.query(
    `${OPT_SELECT} WHERE analysis_id = ? AND is_default = TRUE ORDER BY id DESC LIMIT 1`,
    [analysisId]
  );
  return shapeOpt(rows[0]);
}

const SIM_SELECT = `
  SELECT s.id, s.analysis_id AS analysisId, s.action_codes AS actionCodes, s.co2_before_t AS co2BeforeT,
         s.co2_after_t AS co2AfterT, s.co2_avoided_t AS co2AvoidedT, s.reduction_pct AS reductionPct,
         s.savings_da_year AS savingsDaYear, s.investment_da AS investmentDa, s.payback_years AS paybackYears,
         s.in_report AS inReport, s.created_at AS createdAt
  FROM simulations s`;

const shapeSim = (row) => (row ? { ...row, actionCodes: parseJson(row.actionCodes, []), inReport: !!row.inReport } : null);

async function getSimulation(id) {
  const [rows] = await pool.query(`${SIM_SELECT} WHERE s.id = ?`, [id]);
  return shapeSim(rows[0]);
}

async function findSimulationOwned(id, companyId) {
  const [rows] = await pool.query(
    `${SIM_SELECT}
     JOIN analyses a ON a.id = s.analysis_id
     JOIN imports i ON i.id = a.import_id
     WHERE s.id = ? AND i.company_id = ?`,
    [id, companyId]
  );
  return shapeSim(rows[0]);
}

async function getReportSimulation(analysisId) {
  const [rows] = await pool.query(
    `${SIM_SELECT} WHERE s.analysis_id = ? AND s.in_report = TRUE ORDER BY s.id DESC LIMIT 1`,
    [analysisId]
  );
  return shapeSim(rows[0]);
}

// One chosen simulation per analysis.
async function setInReport(conn, simulationId, analysisId, inReport) {
  if (inReport) {
    await conn.query('UPDATE simulations SET in_report = FALSE WHERE analysis_id = ?', [analysisId]);
  }
  await conn.query('UPDATE simulations SET in_report = ? WHERE id = ?', [inReport, simulationId]);
}

module.exports = {
  createRunning, markFailed, saveResults, insertOptimization, insertSimulation,
  findOwned, latestDoneForCompany, getMonthly, getAnomalies, getRecommendations, getHeat,
  getLatestOptimization, getDefaultOptimization, getSimulation, findSimulationOwned,
  getReportSimulation, setInReport,
};