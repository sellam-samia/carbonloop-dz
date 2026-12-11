const { parseCsv } = require('../utils/csv');

const MIN_MONTHS = 25;
const MAX_MONTHS = 240;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function toNumber(raw, delimiter) {
  if (raw === undefined || raw === '') return NaN;
  return Number(delimiter === ';' ? raw.replace(',', '.') : raw);
}

// Returns { rows, errors }. clinker_t is required only for cement.
function validateCsv(text, sectorCode) {
  const { delimiter, header, rows } = parseCsv(text);
  const numeric = ['production_t', 'gas_m3', 'electricity_kwh', 'diesel_l'];
  if (sectorCode === 'cement') numeric.push('clinker_t');
  const required = ['month', ...numeric];

  const missing = required.filter((c) => !header.includes(c));
  if (missing.length) return { rows: [], errors: [`Missing column(s): ${missing.join(', ')}`] };

  const idx = Object.fromEntries(required.map((c) => [c, header.indexOf(c)]));
  const errors = [];
  const seen = new Set();
  const clean = [];

  rows.forEach((cells, i) => {
    const n = i + 1;
    const month = cells[idx.month];
    if (!MONTH_RE.test(month || '')) { errors.push(`row ${n}: month must be YYYY-MM`); return; }
    if (seen.has(month)) { errors.push(`row ${n}: duplicate month ${month}`); return; }
    seen.add(month);
    const row = { month, clinker_t: null };
    for (const col of numeric) {
      const v = toNumber(cells[idx[col]], delimiter);
      if (!Number.isFinite(v)) errors.push(`row ${n}: ${col} is empty or not a number`);
      else if (v < 0) errors.push(`row ${n}: ${col} is negative`);
      else row[col] = v;
    }
    clean.push(row);
  });

  if (rows.length < MIN_MONTHS) errors.push(`At least ${MIN_MONTHS} months are required (found ${rows.length})`);
  if (rows.length > MAX_MONTHS) errors.push(`At most ${MAX_MONTHS} months are accepted`);

  clean.sort((a, b) => a.month.localeCompare(b.month));
  return { rows: clean, errors };
}

module.exports = { validateCsv };