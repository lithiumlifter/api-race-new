var express = require('express');
var router = express.Router();
const storageController = require('../../controllers/warehouse/storage.controller')
const authentication = require('../../middleware/private.middleware')
const plugins = require('../../plugins/uploader')

//get data erl new
router.get('/get-data-storage', authentication, storageController.getStorage);
router.get('/get-data-storage-id', authentication, storageController.getStorageID);
router.post('/create-data-storage', authentication, storageController.createStorage);
router.put('/update-data-storage', authentication, storageController.updateStorage);
router.delete('/delete-data-storage', authentication, storageController.deleteStorage);

router.get('/get-select-storage', authentication, storageController.getSelectStorage);

module.exports = router;
