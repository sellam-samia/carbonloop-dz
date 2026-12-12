const { pythonApiUrl, pythonTimeoutMs } = require('../config/environment');
const AppError = require('../utils/AppError');

async function call(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), pythonTimeoutMs);
  try {
    const res = await fetch(`${pythonApiUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new AppError(`Analytics service error ${res.status}: ${text.slice(0, 200)}`, 502);
    }
    return await res.json();
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err.name === 'AbortError') throw new AppError('Analytics service timed out', 504);
    throw new AppError('Analytics service unreachable. Is the Python API running?', 502);
  } finally {
    clearTimeout(timer);
  }
}

// ---- Contract checks: Python's JSON -> clean objects (snake_case, as in the DB) ----
const fail = (where) => {
  throw new AppError(`Analytics returned an invalid response (${where})`, 502);
};
const need = (obj, key, where) => {
  const v = obj == null || obj[key] == null || obj[key] === '' ? NaN : Number(obj[key]);
  return Number.isFinite(v) ? v : fail(`${where}.${key}`);
};
const opt = (obj, key) => (obj == null || obj[key] == null ? null : Number(obj[key]));
const list = (v, where) => (Array.isArray(v) ? v : fail(`${where} must be a list`));
const month = (v, where) =>
  /^\d{4}-\d{2}(-\d{2})?$/.test(String(v)) ? `${String(v).slice(0, 7)}-01` : fail(`${where} is not a month`);

function action(a, where) {
  if (!a || !a.code || !a.name) fail(`${where}.code/name`);
  return {
    code: String(a.code),
    name: String(a.name),
    co2_avoided_t: need(a, 'co2_avoided_t', where),
    savings_da_year: need(a, 'savings_da_year', where),
    investment_da: need(a, 'investment_da', where),
    payback_years: opt(a, 'payback_years'),
  };
}

function normalizeAnalyze(raw) {
  const monthly = list(raw?.monthly, 'monthly').map((m, i) => ({
    month: month(m.month, `monthly[${i}].month`),
    gas_t: need(m, 'gas_t', `monthly[${i}]`),
    electricity_t: need(m, 'electricity_t', `monthly[${i}]`),
    diesel_t: need(m, 'diesel_t', `monthly[${i}]`),
    process_t: opt(m, 'process_t') ?? 0,
    total_t: need(m, 'total_t', `monthly[${i}]`),
  }));
  if (monthly.length === 0) fail('monthly is empty');

  const anomalies = list(raw.anomalies, 'anomalies').map((a, i) => {
    const source = String(a.source || '').toUpperCase();
    if (!['GAS', 'ELECTRICITY'].includes(source)) fail(`anomalies[${i}].source`);
    const src = String(a.advice_source || '').toUpperCase();
    return {
      month: month(a.month, `anomalies[${i}].month`),
      source,
      alert_label: a.alert_label ? String(a.alert_label).slice(0, 100) : null,
      expected: need(a, 'expected', `anomalies[${i}]`),
      actual: need(a, 'actual', `anomalies[${i}]`),
      excess_pct: need(a, 'excess_pct', `anomalies[${i}]`),
      excess_cost_da: opt(a, 'excess_cost_da') ?? 0,
      excess_co2_t: opt(a, 'excess_co2_t') ?? 0,
      advice_text: a.advice_text ? String(a.advice_text) : null,
      advice_source: ['LLM', 'TEMPLATE'].includes(src) ? src : null,
    };
  });

  let heat = null;
  if (raw.heat) {
    heat = {
      kwh_per_t: need(raw.heat, 'kwh_per_t', 'heat'),
      gwh_year: need(raw.heat, 'gwh_year', 'heat'),
      power_mw: need(raw.heat, 'power_mw', 'heat'),
      co2_avoided_t: need(raw.heat, 'co2_avoided_t', 'heat'),
      savings_da_year: need(raw.heat, 'savings_da_year', 'heat'),
      invest_low_da: need(raw.heat, 'invest_low_da', 'heat'),
      invest_high_da: need(raw.heat, 'invest_high_da', 'heat'),
      payback_low: opt(raw.heat, 'payback_low'),
      payback_high: opt(raw.heat, 'payback_high'),
    };
  }

  return {
    co2Total12m: need(raw, 'co2_total_12m', 'root'),
    co2Process12m: opt(raw, 'co2_process_12m') ?? 0,
    monthly,
    anomalies,
    recommendations: list(raw.recommendations, 'recommendations').map((a, i) => action(a, `recommendations[${i}]`)),
    actions: list(raw.actions, 'actions').map((a, i) => action(a, `actions[${i}]`)),
    heat,
  };
}

function normalizeOptimize(raw) {
  return {
    action_codes: list(raw?.action_codes, 'action_codes').map(String),
    co2_avoided_t: need(raw, 'co2_avoided_t', 'optimize'),
    savings_da_year: need(raw, 'savings_da_year', 'optimize'),
    investment_da: need(raw, 'investment_da', 'optimize'),
    payback_years: opt(raw, 'payback_years'),
    combos_in_budget: opt(raw, 'combos_in_budget'),
    combos_total: opt(raw, 'combos_total'),
  };
}

function normalizeSimulate(raw) {
  return {
    co2_before_t: need(raw, 'co2_before_t', 'simulate'),
    co2_after_t: need(raw, 'co2_after_t', 'simulate'),
    co2_avoided_t: need(raw, 'co2_avoided_t', 'simulate'),
    reduction_pct: need(raw, 'reduction_pct', 'simulate'),
    savings_da_year: need(raw, 'savings_da_year', 'simulate'),
    investment_da: need(raw, 'investment_da', 'simulate'),
    payback_years: opt(raw, 'payback_years'),
  };
}

module.exports = {
  analyze: async (payload) => normalizeAnalyze(await call('/analyze', payload)),
  optimize: async (payload) => normalizeOptimize(await call('/optimize', payload)),
  simulate: async (payload) => normalizeSimulate(await call('/simulate', payload)),
};