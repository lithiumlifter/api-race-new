var express = require('express');
var router = express.Router();
const driverController = require('../../controllers/Driver/driver.controller')
const authentication = require('../../middleware/private.middleware')
// const middlewareDriver = require('../../middleware/driver.middleware')
// const plugins = require('../../plugins/uploader')
const plugins = require('../../plugins/uploader-gcs')



router.get('/get-filter', authentication, driverController.filterDriv);
router.get('/get-select', authentication, driverController.getSelect);

router.get('/get-driver', authentication, driverController.getDriver);
router.get('/get-driver-detail', authentication, driverController.getDetailDriver);

router.post('/create-driver', authentication, plugins.addPhotoDriver, driverController.createDriver);
router.post('/update-driver', authentication, driverController.editDriver);
router.post('/upload-driver-photo', authentication, plugins.addPhotoDriver, driverController.uploadPhotoDriver);

router.post('/ready-driver', authentication, driverController.statusOnDriver);
router.post('/off-driver', authentication, driverController.statusOffDriver);

// ==================== //





module.exports = router;        