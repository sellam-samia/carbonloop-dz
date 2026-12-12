const mysql = require('mysql2/promise');
const { db } = require('./environment');

const pool = mysql.createPool({
  host: db.host,
  port: db.port,
  user: db.user,
  password: db.password,
  database: db.name,
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;