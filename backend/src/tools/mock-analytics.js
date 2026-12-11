// FAKE numbers: only to test the Node plumbing. Never show these in the demo.
const express = require('express');
const app = express();
app.use(express.json({ limit: '5mb' }));

const ACTIONS = [
  { code: 'burners', name: 'Réglage des brûleurs', co2_avoided_t: 5000, savings_da_year: 30e6, investment_da: 4e6 },
  { code: 'kiln_insulation', name: 'Isolation du four', co2_avoided_t: 4000, savings_da_year: 25e6, investment_da: 6e6 },
  { code: 'air_leaks', name: "Fuites d'air comprimé", co2_avoided_t: 500, savings_da_year: 4e6, investment_da: 1e6 },
  { code: 'vsd', name: 'Variateurs de vitesse', co2_avoided_t: 2700, savings_da_year: 24e6, investment_da: 25e6 },
  { code: 'heat_recovery', name: 'Récupération de chaleur', co2_avoided_t: 11000, savings_da_year: 100e6, investment_da: 937e6 },
].map((a) => ({ ...a, payback_years: +(a.investment_da / a.savings_da_year).toFixed(2) }));

const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
const monthlyOf = (m) => {
  const gas_t = m.gas_m3 * 0.002, electricity_t = m.electricity_kwh * 0.0005;
  const diesel_t = m.diesel_l * 0.0027, process_t = (m.clinker_t || 0) * 0.52;
  return { month: m.month, gas_t, electricity_t, diesel_t, process_t, total_t: gas_t + electricity_t + diesel_t + process_t };
};
const last12 = (months) => months.map(monthlyOf).slice(-12);

app.post('/analyze', (req, res) => {
  const monthly = req.body.months.map(monthlyOf);
  const l12 = monthly.slice(-12);
  const lastM = req.body.months[req.body.months.length - 1];
  res.json({
    co2_total_12m: sum(l12, (m) => m.total_t),
    co2_process_12m: sum(l12, (m) => m.process_t),
    monthly,
    anomalies: [{
      month: lastM.month, source: 'GAS', alert_label: 'Brûleurs',
      expected: lastM.gas_m3 * 0.9, actual: lastM.gas_m3, excess_pct: 11.1,
      excess_cost_da: lastM.gas_m3 * 0.1 * req.body.settings.gas_price_da, excess_co2_t: lastM.gas_m3 * 0.0002,
      advice_text: 'MOCK advice: check the burner settings.', advice_source: 'TEMPLATE',
    }],
    recommendations: ACTIONS.slice(0, 3),
    actions: ACTIONS,
    heat: req.body.sector === 'cement'
      ? { kwh_per_t: 30, gwh_year: 21.6, power_mw: 2.88, co2_avoided_t: 11890, savings_da_year: 108e6,
          invest_low_da: 749e6, invest_high_da: 1124e6, payback_low: 6.9, payback_high: 10.4 }
      : null,
  });
});

app.post('/optimize', (req, res) => {
  let best = null, inBudget = 0;
  for (let mask = 0; mask < 32; mask++) {
    const set = ACTIONS.filter((_, i) => (mask >> i) & 1);
    const inv = sum(set, (a) => a.investment_da);
    if (inv > req.body.budget_da) continue;
    inBudget++;
    const co2 = sum(set, (a) => a.co2_avoided_t);
    if (!best || co2 > best.co2) best = { set, co2, inv };
  }
  const sav = sum(best.set, (a) => a.savings_da_year);
  res.json({
    action_codes: best.set.map((a) => a.code), co2_avoided_t: best.co2, savings_da_year: sav,
    investment_da: best.inv, payback_years: sav ? +(best.inv / sav).toFixed(2) : null,
    combos_in_budget: inBudget, combos_total: 32,
  });
});

app.post('/simulate', (req, res) => {
  const set = ACTIONS.filter((a) => req.body.action_codes.includes(a.code));
  const before = sum(last12(req.body.months), (m) => m.total_t);
  const avoided = sum(set, (a) => a.co2_avoided_t);
  const sav = sum(set, (a) => a.savings_da_year), inv = sum(set, (a) => a.investment_da);
  res.json({
    co2_before_t: before, co2_after_t: before - avoided, co2_avoided_t: avoided,
    reduction_pct: +((avoided / before) * 100).toFixed(2), savings_da_year: sav,
    investment_da: inv, payback_years: sav ? +(inv / sav).toFixed(2) : null,
  });
});

app.listen(8000, () => console.log('MOCK analytics (fake numbers) on http://localhost:8000'));