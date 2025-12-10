var express = require('express');
var router = express.Router();
const whController = require('../../controllers/warehouse/warehouse.controller')
const authentication = require('../../middleware/private.middleware')
const plugins = require('../../plugins/uploader')

//get data erl new
router.get('/get-data-wh', authentication, whController.getWarehouse);
router.get('/get-data-wh-id', authentication, whController.getWarehouseID);
router.post('/create-data-wh', authentication, whController.createWarehouse);
router.put('/update-data-wh', authentication, whController.updateWarehouse);
router.delete('/delete-data-wh', authentication, whController.deleteWarehouse);

router.get('/get-select-wh', authentication, whController.getSelectWarehouse);

module.exports = router;
