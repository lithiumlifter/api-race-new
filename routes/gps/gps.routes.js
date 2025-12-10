const express = require('express');
const router = express.Router();
const gpsController = require('../../controllers/gps/gps.controller');

router.get('/device-info', gpsController.getDeviceInfo);
router.get('/device-history', gpsController.getDeviceHistoryData);
router.get('/latest-vehicle-position', gpsController.getLatestVehiclePosition);

module.exports = router;
