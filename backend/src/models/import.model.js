const pool = require('../config/database');

async function create(conn, { companyId, filename, monthsCount }) {
  const [result] = await conn.query(
    'INSERT INTO imports (company_id, filename, months_count) VALUES (?, ?, ?)',
    [companyId, filename, monthsCount]
  );
  return result.insertId;
}

async function insertMonths(conn, importId, rows) {
  const values = rows.map((r) => [
    importId, `${r.month}-01`, r.production_t, r.clinker_t,
    r.gas_m3, r.electricity_kwh, r.diesel_l,
  ]);
  await conn.query(
    'INSERT INTO monthly_data (import_id, month, production_t, clinker_t, gas_m3, electricity_kwh, diesel_l) VALUES ?',
    [values]
  );
}

async function findOwned(id, companyId) {
  const [rows] = await pool.query(
    'SELECT id, filename, months_count AS monthsCount FROM imports WHERE id = ? AND company_id = ?',
    [id, companyId]
  );
  return rows[0] || null;
}

async function getMonths(importId) {
  const [rows] = await pool.query(
    `SELECT DATE_FORMAT(month, '%Y-%m') AS month, production_t, clinker_t, gas_m3, electricity_kwh, diesel_l
     FROM monthly_data WHERE import_id = ? ORDER BY month`,
    [importId]
  );
  return rows;
}

async function listForCompany(companyId) {
  const [rows] = await pool.query(
    `SELECT i.id, i.filename, i.months_count AS monthsCount, i.created_at AS createdAt,
            a.id AS analysisId, a.created_at AS analyzedAt,
            IF(a.id IS NULL, NULL, (SELECT COUNT(*) FROM anomalies WHERE analysis_id = a.id)) AS anomaliesCount
     FROM imports i
     LEFT JOIN analyses a
       ON a.id = (SELECT MAX(id) FROM analyses WHERE import_id = i.id AND status = 'DONE')
     WHERE i.company_id = ?
     ORDER BY i.id DESC`,
    [companyId]
  );
  return rows;
}

module.exports = { create, insertMonths, findOwned, getMonths, listForCompany };