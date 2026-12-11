const router = require('express').Router();
const controller = require('../controllers/company.controller');
const validate = require('../middlewares/validate.middleware');
const rules = require('../validations/company.validation');
const { authenticate } = require('../middlewares/auth.middleware');

router.use(authenticate);
router.get('/', controller.get);
router.put('/', validate(rules.update), controller.update);

module.exports = router;