const router = require('express').Router();
const multer = require('multer');
const controller = require('../controllers/import.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const AppError = require('../utils/AppError');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }).single('file');
const uploadCsv = (req, res, next) =>
  upload(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') return next(new AppError('File too large (max 2 MB)', 413));
    next(new AppError(`Upload failed: ${err.message}`, 400));
  });

router.use(authenticate);
router.get('/', controller.list);
router.post('/', uploadCsv, controller.upload);
router.post('/demo', controller.demo);
router.post('/:id/analyze', controller.analyze);

module.exports = router;