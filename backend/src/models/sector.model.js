const pool = require('../config/database');

async function list() {
  const [rows] = await pool.query('SELECT id, code, name FROM sectors ORDER BY id');
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT id, code, name FROM sectors WHERE id = ?', [id]);
  return rows[0] || null;
}

module.exports = { list, findById };