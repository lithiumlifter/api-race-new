const express = require('express');
const router = express.Router();
const updateStatusController = require('../../controllers/update_status/update_status.controller');
const authentication = require('../../middleware/private.middleware');

router.get('/get-update-status-rc', updateStatusController.getDataStatusRc);
router.post('/add-update-status-rc', updateStatusController.addDataStatus);

module.exports = router;
