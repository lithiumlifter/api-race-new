var express = require('express');
var router = express.Router();
const receviceController = require('../../controllers/warehouse/receive.controller')
const authentication = require('../../middleware/private.middleware')
const plugins = require('../../plugins/uploader')

//get data erl new
router.get('/get-data-receive', authentication, receviceController.getReceive);
router.get('/get-data-receive-id', authentication, receviceController.getReceiveID);
router.post('/create-data-receive', authentication, receviceController.createReceive);
router.put('/update-data-receive', authentication, receviceController.updateReceive);
router.delete('/delete-data-receive', authentication, receviceController.deleteReceive);

module.exports = router;
