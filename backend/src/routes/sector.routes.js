const router = require('express').Router();
const controller = require('../controllers/company.controller');

router.get('/', controller.listSectors); // public: needed by the "create account" form

module.exports = router;