const router = require('express').Router();
const pool = require('../config/database');

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.get('/health/db', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

router.use('/sectors', require('./sector.routes'));
router.use('/auth', require('./auth.routes'));
router.use('/company', require('./company.routes'));
router.use('/imports', require('./import.routes'));
router.use('/analyses', require('./analysis.routes'));
router.use('/simulations', require('./simulation.routes'));
router.use('/dashboard', require('./dashboard.routes'));

module.exports = router;