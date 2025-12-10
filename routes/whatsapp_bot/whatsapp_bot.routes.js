var express = require('express');
var router = express.Router();
const vehicleController = require('../../controllers/kendaraan/kendaraan.controller');
const authentication = require('../../middleware/private.middleware')
// const middlewareVehicle = require('../../middleware/vehicle.middleware')
const plugins = require('../../plugins/uploader')
const KirimPesanWhatsAppController = require('../../controllers/whatsapp_bot/whatsapp_bot.controller');


router.get('/kirimpesanwhatsapp', KirimPesanWhatsAppController.KirimPesanWhatsApp);