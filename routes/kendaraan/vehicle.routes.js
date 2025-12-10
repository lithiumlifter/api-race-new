var express = require('express');
var router = express.Router();
const vehicleController = require('../../controllers/kendaraan/kendaraan.controller');
const authentication = require('../../middleware/private.middleware')
// const middlewareVehicle = require('../../middleware/vehicle.middleware')
// const plugins = require('../../plugins/uploader')
const plugins = require('../../plugins/uploader-gcs')




router.get('/get-select', authentication, vehicleController.getSelect);
router.get('/get-filter', authentication, vehicleController.filterVeh);

router.get('/get-vehicle', authentication, vehicleController.getvehicle);
router.get('/get-vehicle-detail', authentication, vehicleController.getvehicleDetail);

// router.get('/get-vehicle-mitra', authentication, vehicleController.getvehicleMitra);

router.post('/create-vehicle', authentication, plugins.addPhotoVehicle, vehicleController.createVehicle);
router.post('/edit-vehicle', authentication, vehicleController.editVehicle);
router.post('/upload-vehicle-photo', authentication, plugins.addPhotoVehicle, vehicleController.uploadPhoto);

router.post('/on-vehicle', authentication, vehicleController.readyVehicle);
router.post('/off-vehicle', authentication, vehicleController.delVehicle);

router.get('/get-type', authentication, vehicleController.getType);
// router.post('/create-type', authentication, middlewareVehicle.validate('create-type'), vehicleController.createType);
// router.post('/del-type', authentication, middlewareVehicle.validate('del-type'), vehicleController.delType);



module.exports = router;