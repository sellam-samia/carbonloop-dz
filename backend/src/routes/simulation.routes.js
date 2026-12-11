const router = require('express').Router();
const controller = require('../controllers/analysis.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.patch('/:id', authenticate, controller.setInReport);

module.exports = router;