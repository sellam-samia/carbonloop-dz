const pool = require('../config/database');

const SELECT = `
  SELECT c.id, c.name, c.plant_name AS plantName, c.email,
         c.gas_price_da AS gasPriceDa, c.elec_price_da AS elecPriceDa,
         c.preheater_temp AS preheaterTemp, c.cooler_temp AS coolerTemp,
         c.moisture_pct AS moisturePct, c.language, c.created_at AS createdAt,
         s.id AS sectorId, s.code AS sectorCode, s.name AS sectorName
  FROM companies c JOIN sectors s ON s.id = c.sector_id`;

function shape(row) {
  if (!row) return null;
  const { sectorId, sectorCode, sectorName, ...rest } = row;
  return { ...rest, sector: { id: sectorId, code: sectorCode, name: sectorName } };
}

async function findById(id) {
  const [rows] = await pool.query(`${SELECT} WHERE c.id = ?`, [id]);
  return shape(rows[0]);
}

// Only the login service may use the password hash.
async function findCredentials(email) {
  const [rows] = await pool.query(
    'SELECT id, password_hash AS passwordHash FROM companies WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

async function create({ name, plantName, sectorId, email, passwordHash }) {
  const [result] = await pool.query(
    'INSERT INTO companies (name, plant_name, sector_id, email, password_hash) VALUES (?, ?, ?, ?, ?)',
    [name, plantName, sectorId, email, passwordHash]
  );
  return result.insertId;
}

const COLUMNS = {
  name: 'name',
  plantName: 'plant_name',
  gasPriceDa: 'gas_price_da',
  elecPriceDa: 'elec_price_da',
  preheaterTemp: 'preheater_temp',
  coolerTemp: 'cooler_temp',
  moisturePct: 'moisture_pct',
  language: 'language',
};

async function updateSettings(id, fields) {
  const sets = [];
  const params = [];
  for (const [key, column] of Object.entries(COLUMNS)) {
    if (fields[key] !== undefined) {
      sets.push(`${column} = ?`);
      params.push(fields[key]);
    }
  }
  if (sets.length === 0) return;
  await pool.query(`UPDATE companies SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
}

module.exports = { findById, findCredentials, create, updateSettings };