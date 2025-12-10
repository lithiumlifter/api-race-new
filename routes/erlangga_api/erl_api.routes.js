var express = require('express');
var router = express.Router();
const erlApi = require('../../controllers/erlangga_api/erl_api.controller')
const authentication = require('../../middleware/private.middleware')
const plugins = require('../../plugins/uploader')

//get data erl new
// router.post('/get-data-erl', spController.getDataErl);


//-------------------------/
router.post('/login-erl', erlApi.loginErl);
router.get('/get-tracking', authentication, erlApi.getSmDetail);
// router.get('/get-data-pesanan', spController.getDataPesanan);
// router.post('/create-sp', authentication, spController.createSp);
// router.post('/create-sp-detail', authentication, spController.createSpDetail);
// router.post('/approve-sp', authentication, spController.approveSP);


// router.get('/get-sp', spController.getSpListAll);
// router.get('/get-select-sp', spController.getSelect);
// router.get('/get-pengadaan-detail', spController.getListSpDetail);
// router.get('/get-driver-approve', spController.getSelectApproveSP);
// router.get('/get-driver-kendaraan', spController.getDriverKendaraan);
// router.get('/get-sm', spController.getSmMapping);
// router.get('/get-sm-detail', spController.getSmDetail);
// router.get('/get-sm-all', spController.getSm);
// router.post('/delete-sm', spController.hapusSm);


// // router.get('/get-select-edit-sm', spController.getSelectEdit);
// // router.post('/edit-sm', spController.updateSm);

// //mobile driver
// router.get('/get-Sm-Driver', spController.getSmDriver);
// router.post('/delete-sm-driver', spController.hapusSmDriver);

// router.get('/get-Sm-Driver-mobile', spController.getSmDriverMobile);
// router.get('/get-history-kendaraan', spController.getHistoryKendaraanStatus);
// router.get('/get-option-status', spController.getOptionStatus);
// // router.get('/get-option-status', spController.getOptionStatus);
// router.get('/get-succes-SM', spController.getSmBerhasil);
// router.post('/add-status-driver', spController.DriverPosition);
// router.post('/add-memo-driver', spController.updateMemo);
// router.post('/Approved-photo', plugins.addPhotoApproved, spController.updatePhoto);


// //alamat sekolah
// router.get('/get-Sekolah', spController.getListAlamat);
// router.get('/get-Sekolah-detail', spController.AlamatDetail);
// router.get('/get-select-Sekolah', spController.getSelectAlamat);
// router.post('/create-Sekolah', spController.createAlamat);
// router.post('/update-Sekolah', spController.updateAlamat);


module.exports = router;
