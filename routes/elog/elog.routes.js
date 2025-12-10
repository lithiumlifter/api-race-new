const express = require('express');
const router = express.Router();
const elogController = require('../../controllers/elog/elog.controller');

router.get('/waybill', elogController.getWaybill);

module.exports = router;
