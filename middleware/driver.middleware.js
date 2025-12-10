const core = require('../config/core.config')
const models = core.models()
const { check } = require('express-validator')
const db = require('../config/db.config')

const CryptoJS = core.CryptoJS


exports.validate = (method) => {

    switch (method) {

        case 'create': {
            return [
                check('nama')
                    .not().isEmpty()
                    .withMessage(`Nama Tidak Boleh Kosong`),
                check('nik')
                    .not().isEmpty()
                    .withMessage(`nik Tidak Boleh Kosong`),
                check('divisi')
                    .not().isEmpty()
                    .withMessage(`divisi Tidak Boleh Kosong`),
                check('no_ktp')
                    .not().isEmpty()
                    .withMessage(`no_ktp Tidak Boleh Kosong`),
                check('no_sim')
                    .not().isEmpty()
                    .withMessage(`no_sim Tidak Boleh Kosong`),
                check('jenis_sim')
                    .not().isEmpty()
                    .withMessage(`jenis sim Tidak Boleh Kosong`),
                check('tgl_lahir')
                    .not().isEmpty()
                    .withMessage(`tanggal lahir Tidak Boleh Kosong`),
                check('agama')
                    .not().isEmpty()
                    .withMessage(`agama Tidak Boleh Kosong`),
                check('tgl_masuk')
                    .not().isEmpty()
                    .withMessage(`tanggal masuk Tidak Boleh Kosong`),
                // check('no_telp')
                //     .isLength({
                //         min: 8,
                //         // max: 15
                //     }).withMessage('Nomor Telephone Minimal 8 Karakter'),

                check('email', 'Email Tidak Valid')
                    .normalizeEmail()
                    .isEmail()
                    .custom(async email => {
                        const value = await models.m_driver.findOne({
                            where: {
                                email: email,
                            }
                        })
                        if (value) {
                            throw new SyntaxError('Email Yang Anda Masukkan Telah Di Gunakan');
                        }
                    }),

            ]
        }
    }
}

