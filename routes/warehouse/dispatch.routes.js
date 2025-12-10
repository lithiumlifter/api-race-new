var express = require('express');
var router = express.Router();
const dispatchController = require('../../controllers/warehouse/dispatch.controller')
const authentication = require('../../middleware/private.middleware')
const plugins = require('../../plugins/uploader')

//get data erl new
router.get('/get-data-dispatch', authentication, dispatchController.getDispatch);
router.get('/get-data-dispatch-id', authentication, dispatchController.getDispatchID);
router.post('/create-data-dispatch', authentication, dispatchController.createDispatch);
router.put('/update-data-dispatch', authentication, dispatchController.updateDispatch);
router.delete('/delete-data-dispatch', authentication, dispatchController.deleteDispatch);

module.exports = router;
