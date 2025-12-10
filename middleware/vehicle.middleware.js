const core = require('../config/core.config')
const models = core.models()
const { check } = require('express-validator')
const db = require('../config/db.config')

const CryptoJS = core.CryptoJS


exports.validate = (method) => {

    switch (method) {

        case 'create': {
            return [
                check('kode_kendaraan')
                    .not().isEmpty()
                    .withMessage(`kode kendaraan Tidak Boleh Kosong`),
                check('id_driver')
                    .not().isEmpty()
                    .withMessage(`kode kendaraan Tidak Boleh Kosong`),
                check('no_polisi')
                    .not().isEmpty()
                    .withMessage(`nomor polisi Tidak Boleh Kosong`),
                check('vendor')
                    .not().isEmpty()
                    .withMessage(`vendor Tidak Boleh Kosong`),
                check('jenis_kendaraan')
                    .not().isEmpty()
                    .withMessage(`jenis kendaraan Tidak Boleh Kosong`),
                check('merk_mobil')
                    .not().isEmpty()
                    .withMessage(`merk mobil Tidak Boleh Kosong`),
                check('tahun_mobil')
                    .not().isEmpty()
                    .withMessage(`tahun mobil Tidak Boleh Kosong`),
                check('warna_plat')
                    .not().isEmpty()
                    .withMessage(`warna plat Tidak Boleh Kosong`),
                check('tgl_beli')
                    .not().isEmpty()
                    .withMessage(`tanggal beli Tidak Boleh Kosong`),
                check('panjang')
                    .not().isEmpty()
                    .withMessage(`panjang kendaraan Tidak Boleh Kosong`),
                check('lebar')
                    .not().isEmpty()
                    .withMessage(`lebar kenaraan Tidak Boleh Kosong`),
                check('tinggi')
                    .not().isEmpty()
                    .withMessage(`tinggi kendaraan Tidak Boleh Kosong`),
                check('no_bpkb')
                    .not().isEmpty()
                    .withMessage(`nomor bpkb kendaraan Tidak Boleh Kosong`),
                check('stnk')
                    .not().isEmpty()
                    .withMessage(`stnk kendaraan Tidak Boleh Kosong`),
                check('tgl_stnk')
                    .not().isEmpty()
                    .withMessage(`tanggal stnk kendaraan Tidak Boleh Kosong`),
                check('kapasitas')
                    .not().isEmpty()
                    .withMessage(`kapasitas kendaraan Tidak Boleh Kosong`),
                check('kapasitas_maks')
                    .not().isEmpty()
                    .withMessage(`kapasitas maks kendaraan Tidak Boleh Kosong`),
                check('kubikasi')
                    .not().isEmpty()
                    .withMessage(`kubikasi kendaraan masuk Tidak Boleh Kosong`),
                check('location')
                    .not().isEmpty()
                    .withMessage(`location kendaraan masuk Tidak Boleh Kosong`),
            ]
        }
    }
}