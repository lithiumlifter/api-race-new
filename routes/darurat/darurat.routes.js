const express = require('express');
const router = express.Router();
const  daruratController = require('../../controllers/darurat/darurat.controller');
const authentication = require('../../middleware/private.middleware');
const uploader = require('../../plugins/uploader');
const uploaderGCS = require('../../plugins/uploader-gcs');

router.post('/post-darurat', daruratController.createDarurat);
router.get('/get-all-darurat', daruratController.getAllDarurat);
router.post('/post-update-tanggapan-darurat', daruratController.updateTanggapanDarurat);
// router.post('/upload', uploader.addPhotoDarurat, daruratController.createDarurat);
router.post('/upload', uploaderGCS.addPhotoDarurat, daruratController.createDarurat);

module.exports = router;
