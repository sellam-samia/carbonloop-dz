const mysql = require('mysql2/promise');
const { db } = require('./environment');
const pool = require('./database');
const { TABLES, SEEDS } = require('./schema');

// Reads the table name from "CREATE TABLE IF NOT EXISTS name ("
function tableName(sql) {
  return sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/)[1];
}

async function createDatabaseIfMissing() {
  if (!/^[A-Za-z0-9_]+$/.test(db.name)) {
    throw new Error('DB_NAME can only contain letters, numbers and underscores');
  }

  const connection = await mysql.createConnection({
    host: db.host,
    port: db.port,
    user: db.user,
    password: db.password,
    allowPublicKeyRetrieval: true,
  });

  try {
    const [rows] = await connection.query(
      'SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?',
      [db.name]
    );

    if (rows.length > 0) {
      console.log(`[database] "${db.name}" already exists - nothing to do`);
      return;
    }

    await connection.query(
      `CREATE DATABASE \`${db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`[database] "${db.name}" created`);
  } finally {
    await connection.end();
  }
}

async function createTablesIfMissing() {
  const [rows] = await pool.query(
    'SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?',
    [db.name]
  );
  const existing = new Set(rows.map((row) => row.name.toLowerCase()));

  for (const sql of TABLES) {
    const name = tableName(sql);

    if (existing.has(name)) {
      console.log(`[table] ${name} already exists - nothing to do`);
      continue;
    }

    await pool.query(sql);
    console.log(`[table] ${name} created`);

    if (SEEDS[name]) {
      await pool.query(SEEDS[name]);
      console.log(`[seed]  ${name} filled with reference data`);
    }
  }
}

async function initDb() {
  await createDatabaseIfMissing();
  await createTablesIfMissing();
}

module.exports = { initDb };

// Allows: npm run db:init
if (require.main === module) {
  initDb()
    .then(() => pool.end())
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}