const router = require('express').Router();
const controller = require('../controllers/dashboard.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.get('/', authenticate, controller.get);

module.exports = router;