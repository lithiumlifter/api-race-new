const core = require('../../config/core.config')
const models = core.models();
const customErrorMiddleware = require('../../middleware/middleware.result');
const { Op, Sequelize, where } = require('sequelize');



exports.KirimPesanWhatsApp = async (req, res) => {
    res.json({
        message : "berhasil get"
    })
}