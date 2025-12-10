var express = require('express');
var router = express.Router();
const bannerController = require('../../controllers/banner/banner.controller')
const authentication = require('../../middleware/private.middleware')
// const plugins = require('../../plugins/uploader')
const plugins = require('../../plugins/uploader-gcs')



router.get('/get-banner-web', bannerController.getBannerWeb);
router.get('/get-banner-admin', authentication, bannerController.getBannerAdmin);
router.post('/banner-photo', authentication, plugins.addPhotoBanner, bannerController.uploadBanner);
router.post('/banner-aktif', authentication, bannerController.AktifBanner);
router.post('/banner-nonaktif', authentication, bannerController.NonAktifBanner);
router.post('/banner-sorting', authentication, bannerController.setSortingBanner);
router.post('/banner-sorting2', authentication, bannerController.setSortingBanner2);



module.exports = router;

