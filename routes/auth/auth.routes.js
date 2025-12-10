var express = require('express');
var router = express.Router();
const authController = require('../../controllers/auth/auth.controller')
const authMidleware = require('../../middleware/auth.middleware')
const authentication = require('../../middleware/private.middleware')

router.post('/login', authController.login);
router.post('/login-driver', authController.loginDriver);
router.post('/login-customer', authMidleware.validate('loginCustomer'), authController.loginCustomer);
router.get('/get-profile', authentication, authController.getProfile);

router.post('/check-version', authController.checkVersion);


module.exports = router;
