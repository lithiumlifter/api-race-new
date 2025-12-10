var express = require('express');
var router = express.Router();
const absenController = require('../../controllers/absen/absen.controller')
const authentication = require('../../middleware/private.middleware')
// const middlewareDriver = require('../../middleware/driver.middleware')
// const plugins = require('../../plugins/uploader')
const plugins = require('../../plugins/uploader-gcs')




router.post('/in', authentication, absenController.absenIn);
router.post('/out', authentication, absenController.absenOut);
router.get('/get-data-absen', authentication, absenController.checkDataAbasen);
router.get('/get-data-absen-all', absenController.getDataAbsenAll);
router.get('/get-data-gaji-all', absenController.findDriverAbsenGaji);
router.post('/approve-absen', authentication, absenController.approveAbsenDriver);
router.post('/add-penjualan', authentication, absenController.addPenjualanDriver);
router.post('/add-lembur', authentication, absenController.addLembur);
router.post('/off-lembur', authentication, absenController.offLembur);


router.get('/get-filter', authentication, absenController.filter);


router.get('/get-data-absensi', authentication, absenController.DriverGajiAndSale);

router.post('/off-lembur', authentication, absenController.offLembur);
router.get('/get-location-point', authentication, absenController.getPointAbsen);
router.get('/getselect-absen', authentication, absenController.getSelectAbsen);
router.get('/getselect-absen-admin', authentication, absenController.filterDriverAbsen);
router.post('/in-admin', authentication, plugins.addPhotoAbsen, absenController.absenInAdmin);
router.post('/out-admin', authentication, absenController.absenOutAdmin);
router.post('/update-absen-admin', authentication, absenController.uodateAbsenAdmin);




router.get('/get-absen-pivot-ex', absenController.getDataAbsenPivoteX);
router.get('/get-absen-pivot', absenController.getDataAbsenPivot);


router.post('/stream-excel', absenController.streamExcel);


router.get('/get-data-qr', absenController.getDataDriveQR);

router.get('/get-sm-detail-2', absenController.getSmDetil2);

// router.get('/get-select-absen-admin', absenController.getSelectAbsenAdmin);



// router.get('/get-driver-detail', authentication, driverController.getDetailDriver);

// router.post('/create-driver', authentication, plugins.addPhotoDriver, driverController.createDriver);
// router.post('/update-driver', authentication, driverController.editDriver);
// router.post('/upload-driver-photo', authentication, plugins.addPhotoDriver, driverController.uploadPhotoDriver);

// router.post('/ready-driver', authentication, driverController.statusOnDriver);
// router.post('/off-driver', authentication, driverController.statusOffDriver);

// ==================== //





module.exports = router;        