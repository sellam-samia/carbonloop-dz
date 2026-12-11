require('dotenv').config();

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing in .env');
}

module.exports = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  pythonApiUrl: (process.env.PYTHON_API_URL || 'http://localhost:8000').replace(/\/$/, ''),
  pythonTimeoutMs: Number(process.env.PYTHON_TIMEOUT_MS) || 120000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'carbonloop',
  },
};