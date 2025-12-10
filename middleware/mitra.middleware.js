const core = require('../config/core.config')
const models = core.models()
const { check } = require('express-validator')
const db = require('../config/db.config')

exports.validate = (method) => {

    switch (method) {

        case 'create': {
            return [
                check('kode_mitra')
                    .not().isEmpty()
                    .withMessage(`kode mitra Tidak Boleh Kosong`),
                check('kode')
                    .not().isEmpty()
                    .withMessage(`kode Tidak Boleh Kosong`),
                check('nama_mitra')
                    .not().isEmpty()
                    .withMessage(`nama mitra Tidak Boleh Kosong`),
                check('jenis')
                    .not().isEmpty()
                    .withMessage(`jenis Tidak Boleh Kosong`),
                check('jenis_usaha')
                    .not().isEmpty()
                    .withMessage(`jenis_usaha Tidak Boleh Kosong`),
                check('kepemilikan')
                    .not().isEmpty()
                    .withMessage(`kepemilikan Tidak Boleh Kosong`),
                check('jumlah_sdm_operasional')
                    .not().isEmpty()
                    .withMessage(`jumlah sdm operasional Tidak Boleh Kosong`),
                check('cabang')
                    .not().isEmpty()
                    .withMessage(`cabang Tidak Boleh Kosong`),
                check('jenis_kiriman')
                    .not().isEmpty()
                    .withMessage(`jenis kiriman Tidak Boleh Kosong`),
                check('wilayah')
                    .not().isEmpty()
                    .withMessage(`wilayah mitra Tidak Boleh Kosong`),
                check('tujuan')
                    .not().isEmpty()
                    .withMessage(`tujuan Tidak Boleh Kosong`),
                check('tahun_awal_kontrak')
                    .not().isEmpty()
                    .withMessage(`tahun awal kontrak mitra Tidak Boleh Kosong`),
                check('awal_kontrak')
                    .not().isEmpty()
                    .withMessage(`awal kontrak Tidak Boleh Kosong`),
                check('akhir_kontrak')
                    .not().isEmpty()
                    .withMessage(`akhir kontrak Tidak Boleh Kosong`),
                check('kontrak')
                    .not().isEmpty()
                    .withMessage(`kontrak Tidak Boleh Kosong`),
                check('tahun_berdiri')
                    .not().isEmpty()
                    .withMessage(`tahun berdiri Tidak Boleh Kosong`),
                check('npwp_id')
                    .not().isEmpty()
                    .withMessage(`npwp id Tidak Boleh Kosong`),
                check('npwp_name')
                    .not().isEmpty()
                    .withMessage(`npwp name Tidak Boleh Kosong`),
                check('npwp_address')
                    .not().isEmpty()
                    .withMessage(`npwp address Tidak Boleh Kosong`),
                check('npwp_jalan')
                    .not().isEmpty()
                    .withMessage(`npwp jalan Tidak Boleh Kosong`),
                check('npwp_blok')
                    .not().isEmpty()
                    .withMessage(`npwp blok Tidak Boleh Kosong`),
                check('npwp_nomor')
                    .not().isEmpty()
                    .withMessage(`npwp nomor Tidak Boleh Kosong`),
                check('npwp_rt')
                    .not().isEmpty()
                    .withMessage(`npwp rt Tidak Boleh Kosong`),
                check('npwp_rw')
                    .not().isEmpty()
                    .withMessage(`npwp rw Tidak Boleh Kosong`),
                check('npwp_kelurahan')
                    .not().isEmpty()
                    .withMessage(`npwp kelurahan Tidak Boleh Kosong`),
                check('npwp_kecamatan')
                    .not().isEmpty()
                    .withMessage(`npwp kecamatan Tidak Boleh Kosong`),
                check('npwp_kota')
                    .not().isEmpty()
                    .withMessage(`npwp kota Tidak Boleh Kosong`),
                check('is_taxable ')
                    .not().isEmpty()
                    .withMessage(`is_taxable Tidak Boleh Kosong`),
                check('telepon')
                    .not().isEmpty()
                    .withMessage(`telepon Tidak Boleh Kosong`),
                check('contact_person')
                    .not().isEmpty()
                    .withMessage(`contact person Tidak Boleh Kosong`),
                check('telp')
                    .not().isEmpty()
                    .withMessage(`telp Tidak Boleh Kosong`),
                check('fax')
                    .not().isEmpty()
                    .withMessage(`fax Tidak Boleh Kosong`),
                check('email')
                    .not().isEmpty()
                    .withMessage(`email Tidak Boleh Kosong`),
                check('alamat')
                    .not().isEmpty()
                    .withMessage(`alamat Tidak Boleh Kosong`),
                check('homepage')
                    .not().isEmpty()
                    .withMessage(`homepage Tidak Boleh Kosong`),
                check('npwp_name')
                    .not().isEmpty()
                    .withMessage(`npwp name Tidak Boleh Kosong`),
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