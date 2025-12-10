var express = require('express');
var router = express.Router();
const scrappingController = require('../../controllers/scrapping_bbm/scrapping_bbm.controller')
const authentication = require('../../middleware/private.middleware')
const plugins = require('../../plugins/uploader')



// router.get('/get-bbm', scrappingController.getDataScrap);
// router.get('/get-bbm-list', scrappingController.getBBm);
// router.get('/get-bbm-list-race', authentication, scrappingController.getListBbmRace);
// router.get('/get-city', priceController.getCity);
// router.get('/get-sub-district', priceController.getSubsDistrict);
// router.post('/get-cost', priceController.getCost);
// router.get('/get-data-pesanan', spController.getDataPesanan);
// router.post('/create-sp', authentication, spController.createSp);
// router.post('/create-sp-detail', authentication, spController.createSpDetail);
// router.post('/approve-sp', authentication, spController.approveSP);


// router.get('/get-select-sp', spController.getSelect);
// router.get('/get-pengadaan-detail', spController.getListSpDetail);
// router.get('/get-driver-approve', spController.getSelectApproveSP);
// router.get('/get-driver-kendaraan', spController.getDriverKendaraan);
// router.get('/get-sm', spController.getSmMapping);

// //mobile driver
// router.get('/get-Sm-Driver', spController.getSmDriver);
// router.get('/get-option-status', spController.getOptionStatus);
// router.get('/get-succes-SM', spController.getSmBerhasil);
// router.post('/add-status-driver', spController.DriverPosition);
// router.post('/add-memo-driver', spController.updateMemo);
// router.post('/Approved-photo', plugins.addPhotoApproved, spController.updatePhoto);

module.exports = router;
