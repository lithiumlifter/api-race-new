var express = require('express');
var router = express.Router();
var bodyParser = require('body-parser');
const cors = require('cors');

// router.use(cors())

router.use(cors({
  origin: '*',
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
  allowedHeaders: 'Content-Type, Authorization, Origin, X-Requested-With, Accept'
}))
// router.use(cors());
router.options('*', cors());
var allowCrossDomain = function (req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type', 'Origin');
  next();
}
router.use(allowCrossDomain);

router.use(bodyParser.urlencoded({
  extended: false
}));
router.use(bodyParser.json());

/* GET home page. */
router.get('/', function (req, res, next) {
  res.render('index', { title: 'race - erlangga API' });
});

router.use('/product', require('./product/product.routes'))
router.use('/sp', require('./sp/sp.routes'))
router.use('/driver', require('./Driver/driver.routes'))
router.use('/kendaraan', require('./kendaraan/vehicle.routes'))
// router.use('/whatsapp', require('./whatsapp_bot/whatsapp_bot.routes'))
router.use('/erlApi', require('./erlangga_api/erl_api.routes'))
router.use('/price', require('./price/price.routes'))
router.use('/auth', require('./auth/auth.routes'))
router.use('/banner', require('./banner/banner.routes'))
router.use('/absen', require('./absen/absen.routes'))
router.use('/warehouse', require('./warehouse/warehouse.routes'))
router.use('/warehouse', require('./warehouse/dispatch.routes'))
router.use('/warehouse', require('./warehouse/receive.routes'))
router.use('/warehouse', require('./warehouse/storage.routes'))



router.use('/bbm', require('./scrapping_bbm/scrapping_bbm.routes'))
router.use('/export', require('./export/export.routes'));
router.use('/fcm-token', require('./fcm_token/fcm_token.routes'))
router.use('/darurat', require('./darurat/darurat.routes'))
router.use('/gps', require('./gps/gps.routes'));
router.use('/elog', require('./elog/elog.routes'));
router.use('/update-status', require('./update_status/update_status.routes'));

module.exports = router;
