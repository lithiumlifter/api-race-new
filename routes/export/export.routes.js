const express = require('express');
const router = express.Router();
const exportController = require('../../controllers/export/export.controller');
const authentication = require('../../middleware/private.middleware');

router.get('/export-excel', exportController.exportExcel);

module.exports = router;
