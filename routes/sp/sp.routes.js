var express = require('express');
var router = express.Router();
const spController = require('../../controllers/sp/sp.controller')
const authentication = require('../../middleware/private.middleware')
// const plugins = require('../../plugins/uploader')
const plugins = require('../../plugins/uploader-gcs')

//get data erl new
router.post('/get-data-erl', spController.getDataErl);


//-------------------------/
// router.get('/get-data-erl', spController.getDataErl);
router.get('/get-alamat-invoice', authentication, spController.getInvoiceAddress);


router.get('/get-cabang', authentication, spController.getCabangErl);
router.get('/get-select-cabang', authentication, spController.getSelectCabang);
router.get('/get-cabang-rep', authentication, spController.getRep);
router.get('/get-data-pesanan', authentication, spController.getDataPesanan);
router.post('/create-sp', authentication, spController.createSp);
router.post('/create-sp-detail', authentication, spController.createSpDetail);
router.post('/approve-sp', authentication, spController.approveSP);

// reschedule tgl sj
router.post('/reschedule-sj', authentication, spController.rescheduleSJ);


router.get('/get-sp', authentication, spController.getSpListAll);
// router.get('/get-sp-detail', spController.getSpListDetail);
router.get('/get-select-sp', spController.getSelect);
router.get('/get-select-sp-admin-IT', spController.getSelectAdminIt);
router.get('/get-pengadaan-detail', authentication, spController.getListSpDetail);
router.get('/get-filter-mapping', authentication, spController.getFilterMapping);
router.post('/del-pengadaan-detail', authentication, spController.deleteListSpDetail);
router.get('/get-driver-approve', spController.getSelectApproveSP);
router.get('/get-driver-kendaraan', authentication, spController.getDriverKendaraan);
router.get('/get-sm', authentication, spController.ggetSmMapping2Optimized);
// router.get('/get-sm-optimized', authentication, spController.ggetSmMapping2Optimized);
// router.get('/get-sm', authentication, spController.ggetSmMappingNew);
router.get('/get-sm-detail', spController.getSmDetail);
router.get('/get-sm-detail-1', spController.getSmDetailList1);
router.get('/get-sm-detail-2', spController.getSmDetil2);
router.get('/get-sm-all', authentication, spController.getSm2);
router.get('/get-sm-pending-bongkar-muat', authentication, spController.getSmPendingBongkarMuat);
router.post('/receive-sj', authentication, spController.receiveSJ);
router.get('/find-receive-sj', authentication, spController.findSjReceive);
router.get('/get-sm-filter', spController.getFilterSm);
router.post('/delete-sm', spController.hapusSm);
router.get('/get-helper', authentication, spController.optionHelper);

// tracking
// router.get('/get-sm-data', spController.getSmData);
router.get('/get-sm-detail', spController.getSmDetail);
// router.get('/get-location-detail', spController.getLocationDetail);
// router.get('/get-location-map', spController.getMapLocationDetail);



router.get('/get-list-sekolah', spController.getListSekolah);

//mobile driver
router.get('/get-Sm-Driver', spController.getSmDriver);
router.post('/delete-sm-driver', spController.hapusSmDriver);
    
router.get('/get-Sm-Driver-mobile', spController.getSmDriverMobile);
router.get('/get-history-kendaraan', spController.getHistoryKendaraanStatus);
router.get('/get-option-status', spController.getOptionStatus);
// router.get('/get-option-status', spController.getOptionStatus);
router.get('/get-succes-SM', spController.getSmBerhasil);
router.post('/add-status-driver', spController.DriverPosition);
router.post('/add-memo-driver', spController.updateMemo);
router.post('/Approved-photo', plugins.addPhotoApproved, spController.updatePhoto);
router.post('/Approved-photo-mobile', plugins.addPhotoApproved, spController.DriverPositionMobile);
router.post('/Approved-photo-delete', authentication, spController.deletePhoto);
router.post('/update-longlat', authentication, spController.updatelongLat);



//alamat sekolah
router.get('/get-Sekolah', spController.getListAlamat);
router.get('/get-Sekolah-detail', spController.AlamatDetail);
router.get('/get-select-Sekolah', spController.getSelectAlamat);
router.post('/create-Sekolah', spController.createAlamat);
router.post('/update-Sekolah', authentication, spController.updateAlamat);

router.get('/history_update_alamat', authentication, spController.histotyPerubahanAlamat);


//monitoring
router.get('/get-monitoring', authentication, spController.MonitoringSJ);
router.get('/get-report-kiriman', authentication, spController.getReportKiriman);
router.get('/get-report-kiriman-driver', authentication, spController.reportKirimanDriver);
router.get('/get-report-kiriman-bulanan', authentication, spController.reportBulanan);



//uang jalan
router.get('/get-option-uangjalan', authentication, spController.optionUangJalan);
router.post('/save-uang-jalan', authentication, spController.saveUangJalan);
router.get('/get-uang-jalan', authentication, spController.getUangJalanAll);
router.get('/get-detail-uang-jalan', authentication, spController.getUangJalanDetail);
router.post('/send-uang-jalan', authentication, spController.sendUangJalan);


// cabang divisi erlangga
router.get('/get-cabang-2', authentication, spController.getCabangErl2);
router.get('/get-report-kiriman-diver-erlangga', authentication, spController.reportKirimanDriverCabang);



router.get('/get-sm-all-cabang', authentication, spController.getSm2cabang);
router.get('/get-sm-detail-cabang', spController.getSmDetailcabang);

router.get('/get-sp-cabang', authentication, spController.getSpListAllcabang);
router.get('/get-sp-detail', spController.getSpListDetailcabang);


router.get('/get-report', authentication, spController.excelReport);
router.get('/get-report-kiriman-diver', authentication, spController.reportKirimanDriver);

router.get('/get-alamat-lat-long', spController.getAlamatFromLatLong);


router.post('/update-positon-sm', authentication, spController.setPositionSm);

// Revision mapping routes
router.post('/submit-revision-mapping', authentication, spController.submitRevisionMapping);
router.get('/get-revision-mapping', authentication, spController.getRevisionMapping);
router.post('/approve-revision-mapping', authentication, spController.approveRevisionMapping);

// Filter cabang untuk revision mapping
router.get('/get-filters-cabang', authentication, spController.getSelectCabang);



//uang jalan

router.get('/detail-uj', authentication, spController.getDetailUj);


//dashboard 
router.get('/get-total-kiriman', authentication, spController.totalKirimanPerfaktur);
router.get('/get-total-kiriman-complete', authentication, spController.totalKirimanPerfakturComplete);
// router.get('/get-total-data', authentication, spController.getDataSjPerbulan);
router.get('/get-total-data', spController.getDataSjPerbulan);
router.get('/get-total-driver-kendaraan', authentication, spController.totalDataDriver);

router.get('/get-data-receive', authentication, spController.getDataReceive);




router.post('/get-tol', spController.uangTol);
router.post('/get-tol2', spController.uangtol2);
router.post('/get-tol3', spController.uangtol3);



//-------------------------------------------testing data===================/

router.get('/testingData', spController.getPengadaanData);
router.post('/sync-update', spController.getDataErlSyn);
router.get('/codesp', spController.getCodeSp);
router.post('/retur', authentication, spController.createRetur);
router.post('/retur-detail', authentication, spController.createReturDetail);
router.post('/update-retur', authentication, spController.updateRo);

router.post('/update-status-kpu', spController.updateStatusKpu);







router.get('/get-sm-2', authentication, spController.getSmMapping);

router.get('/getSelect-ro', authentication, spController.getSelectRo);
router.get('/get-ro-list', authentication, spController.getListRo);
router.get('/get-ro-detail', spController.getListRoDetail);


router.get('/report-do', authentication, spController.reportDoSraceElogs);


router.post('/update-data-sj', spController.updateDataErlangga);


module.exports = router;
