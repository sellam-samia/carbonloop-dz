const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const rules = require('../validations/auth.validation');
const { authenticate } = require('../middlewares/auth.middleware');

router.post('/register', validate(rules.register), controller.register);
router.post('/login', validate(rules.login), controller.login);
router.get('/me', authenticate, controller.me);
router.post('/logout', authenticate, controller.logout);

module.exports = router;