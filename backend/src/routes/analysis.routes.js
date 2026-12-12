const router = require('express').Router();
const controller = require('../controllers/analysis.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.use(authenticate);
router.get('/:id', controller.get);
router.post('/:id/optimize', controller.optimize);
router.post('/:id/simulate', controller.simulate);
router.get('/:id/report.pdf', controller.reportPdf);
router.get('/:id/export.csv', controller.exportCsv);

module.exports = router;