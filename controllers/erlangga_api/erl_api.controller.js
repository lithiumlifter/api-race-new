const core = require('../../config/core.config')
const models = core.models();
const customErrorMiddleware = require('../../middleware/middleware.result');
const { Op, Sequelize, where, DATE } = require('sequelize');
const { mode } = require('crypto-js');
const e = require('express');
const CryptoJS = core.CryptoJS
const axios = require('axios');
const { create, includes } = require('lodash');
const qs = require('qs');
const FormData = require('form-data');
const bodyParser = require('body-parser');
const { off } = require('process');
const { initializeApp } = require("firebase/app")
// const { getAnalytics } = require("irebase/analytics")
// import { initializeApp } from ";
// const { getAnalytics } = require("firebase/analytics");
const { doc, onSnapshot } = require('firebase/firestore');
const { getFirestore } = require("firebase/firestore");

// const querystring = require('querystring');

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDmtsnNTQZzAl0RXh6SubNbToImkthwF9M",
    authDomain: "raja-cepat.firebaseapp.com",
    databaseURL: "https://raja-cepat-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "raja-cepat",
    storageBucket: "raja-cepat.appspot.com",
    messagingSenderId: "246440045274",
    appId: "1:246440045274:web:4b1e3e7cb23b32222993e3",
    measurementId: "G-8T1FDDM55G"
};
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);

const firestore = getFirestore(app);
const firestoresss = firestore;


let dataDriverLongLat = "";
async function AmbilPosisiDriver(id) {
    if (!id) {
        console.log(`tidak ada datanya firebase iddriver`);
        return;
    }

    // const unsub = onSnapshot(doc(firestoresss, "location", JSON.stringify(data.DriverId)),
    const unsub = onSnapshot(doc(firestoresss, "location", JSON.stringify(id)),
        (doc) => {
            if (doc.exists()) {
                dataDriverLongLat = doc.data()
                console.log("Datanya Driver Dari FireBase: ", doc.data());
                // console.log("hahahaha: ", dataDriverLongLat);
                // setCoordinate(doc.data());
            } else {
                // notification.error({
                //     message: "Driver Belum Jalan "
                // })
                console.log("No such document!");
            }
        },
        (error) => {
            console.error("Error fetching document: ", error);
        }
    );
    return unsub;
}


exports.loginErl = async (req, res) => {

    const errorsFromMiddleware = await customErrorMiddleware(req)
    try {


        if (!errorsFromMiddleware) {
            const user = await models.users.findOne(
                {
                    where: {
                        username: req.body.username,
                        password: CryptoJS.MD5(req.body.password).toString()
                    }
                }
            )

            if (user) {
                let payload = {
                    id: user.id,
                    // username: user.no_telp,
                    fullname: user.nama_lengkap,
                };

                const token = core.jwt.sign(payload, core.env.TOKEN_KEY, { expiresIn: "3652d", })
                if (token) {
                    output = {
                        status: {
                            code: 200,
                            message: 'Success get Data'
                        },
                        token: 'Bearer ' + token,


                    }


                }

            }
            else {
                output = {
                    status: {
                        code: 400,
                        message: "Nomor atau Password tidak valid"
                    }
                }
            }
        }



    } catch (error) {
        output = {
            status: {
                code: 500,
                message: error.message
            }
        }
    }

    // const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}

// exports.getSmDetail = async (req, res) => {
//     try {


//         models.m_sm.belongsTo(models.m_pengadaan_detail, { foreignKey: 'id_mpd' });

//         models.m_pengadaan_detail.belongsTo(models.m_sm, { foreignKey: 'id_mpd', targetKey: 'id_mpd' });
//         // // models.m_sm.hasMany(models.kendaraanstatus, { targetKey: 'id_msm', foreignKey: 'id_msm' });
//         models.m_pengadaan_detail.belongsTo(models.m_pengadaan, { targetKey: 'id_mp', foreignKey: 'id_mp' });
//         models.m_pengadaan_detail.belongsTo(models.m_pengadaan_race, { targetKey: 'status_sp', foreignKey: 'id_mpd' });

//         // Di model m_pengadaan_race
//         // models.m_pengadaan_race.hasMany(models.m_pengadaan_detail, { targetKey: 'id_mpd', foreignKey: 'status_sp' });
//         // m_s.hasMany(m_pengadaan_detail, { foreignKey: 'id_mpd' });
//         // MpengadaanDetail.belongsTo(Msm, { foreignKey: 'id_mpd' });



//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )

//         if (getUser) {
//             const getSm = await models.m_sm.findAll(
//                 {
//                     attributes: ['*'],
//                     include: [
//                         {
//                             model: models.m_pengadaan_detail,
//                             required: false,
//                             include: [
//                                 {
//                                     model: models.m_pengadaan_race,
//                                 },
//                                 {
//                                     model: models.m_pengadaan,
//                                 },
//                                 {
//                                     model: models.m_sm,
//                                 },
//                             ],
//                         },
//                     ],
//                     where: {
//                         ...req.query.msm ? {
//                             [Op.or]: [
//                                 {
//                                     '$m_pengadaan_detail.m_pengadaan_race.referensi$': req.query.msm
//                                 },
//                             ]

//                         } : {}

//                     }
//                 }
//             )
//             if (getSm) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: 'Success Get Data'
//                     },
//                     // data: getSm.map((i => { i.m_pengadaan_detail.m_sm }))
//                     data: await Promise.all(getSm.map(async (item) => {
//                         const pengadaanDetail = item.m_pengadaan_detail;
//                         const pengadaanRace = pengadaanDetail.m_pengadaan_race;
//                         const pengadaan = pengadaanDetail.m_pengadaan;
//                         const mSm = pengadaanDetail.m_sm;


//                         const getPengadaanDetail = await models.m_pengadaan_detail.findOne(
//                             {
//                                 where: {
//                                     id_mpd: mSm.id_mpd
//                                 }
//                             }
//                         )
//                         const getPengadaan = await models.m_pengadaan.findOne(
//                             {
//                                 where: {
//                                     id_mp: getPengadaanDetail.id_mp,


//                                 }

//                             }
//                         )


//                         const getCustomer = await models.customer.findOne(
//                             {
//                                 where: {
//                                     id_customer: getPengadaan.id_customer
//                                 }
//                             }
//                         )
//                         const getMuat = await models.alamat.findOne(
//                             {
//                                 where: {
//                                     id: getPengadaanDetail.id_almuat
//                                 }
//                             }
//                         )

//                         const getBongkar = await models.alamat.findOne(
//                             {
//                                 where: {
//                                     id: getPengadaanDetail.id_albongkar
//                                 }
//                             }
//                         )
//                         const getKendaraan = await models.kendaraan.findOne(
//                             {
//                                 where: {
//                                     id: mSm.id_unit
//                                 }
//                             }
//                         )
//                         const getDriver = await models.m_driver.findOne(
//                             {
//                                 where: {
//                                     id: mSm.id_driver
//                                 }
//                             }
//                         )
//                         const getDataKendaraanStatus = await models.kendaraanstatus.findAll(
//                             {
//                                 order: [['tgl_create', 'desc']],
//                                 where: {
//                                     id_msm: mSm.id_msm
//                                 },

//                             }
//                         )


//                         const muat = pengadaan.alamat_invoice
//                         let config1 = {
//                             method: 'get',
//                             maxBodyLength: Infinity,
//                             url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${muat}`,
//                             headers: {}
//                         };
//                         const response = await axios.request(config1)
//                         const makeJsonData = JSON.stringify(response.data)
//                         const resutlData = JSON.parse(makeJsonData)
//                         const muatDataAlamat = resutlData.results



//                         // const bongkar = getBongkar == null ? "Jl. H. Baping Raya No. 100 Ciracas Jakarta 13740" : getBongkar.alamat
//                         // let config2 = {
//                         //     method: 'get',
//                         //     maxBodyLength: Infinity,
//                         //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
//                         //     headers: {}
//                         // };
//                         // const response2 = await axios.request(config2)
//                         // const makeJsonData2 = JSON.stringify(response2.data)
//                         // const resutlData2 = JSON.parse(makeJsonData2)
//                         // const bongkarDataAlamat = resutlData2.results

//                         // Your web app's Firebase configuration


//                         // Initialize Firebase

//                         await AmbilPosisiDriver(getDriver.id);

//                         return {
//                             // data: item,
//                             idMsm: mSm.id_msm,
//                             idMpd: pengadaanDetail.id_mpd,
//                             msm: mSm.msm,
//                             sp: getPengadaan.msp,
//                             sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
//                             invoiceErl: item.m_pengadaan_detail.m_pengadaan_race.referensi,
//                             salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
//                             cabang: item.m_pengadaan_detail.m_pengadaan.mp_ref,
//                             sekolahTujuan: getBongkar == null ? "-" : getBongkar.pic,
//                             kecamatan: getBongkar == null ? "-" : getBongkar.kecamatan,
//                             kota: getBongkar == null ? "-" : getBongkar.kota,
//                             jenisBarang: item.m_pengadaan_detail.m_pengadaan.jenis_barang,
//                             qty: item.qty,
//                             ikat: item.ikat,
//                             berat: item.berat,
//                             koli: item.koli,
//                             customer: getCustomer.nama_perusahaan,
//                             // muat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
//                             // bongkar: getBongkar == null ? "-" : getBongkar.alamat,
//                             jenisKendaraan: getKendaraan.jenis_kendaraan,
//                             nopol: getKendaraan.no_polisi,
//                             driverId: getDriver.id,
//                             driver: getDriver.nama,
//                             statusKendaraan: getDataKendaraanStatus.map((i) => {
//                                 return {
//                                     status: i.empty_load,
//                                     keterangan: i.keterangan,
//                                     date: core.moment(i.tgl_create).format('YYYY-MM-DD HH:mm:ss'),
//                                     foto: i.foto == null || i.foto == "" ? "https://api.eurekalogistics.co.id/images/no-pictures.png" : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" + i.foto,
//                                 }
//                             }),
//                             positionDriverNow: getDataKendaraanStatus.map((i) => i.empty_load)[0] == "on Procees" ?
//                                 {
//                                     lat: muatDataAlamat[0].geometry.location.lat,
//                                     lon: muatDataAlamat[0].geometry.location.lng
//                                 }
//                                 : getDataKendaraanStatus.map((i) => i.empty_load)[0] === "Doc Complete" ?
//                                     {
//                                         lat: getBongkar.lat,
//                                         lon: getBongkar.lon,
//                                     }
//                                     : dataDriverLongLat,
//                             alamatMuat:
//                             {
//                                 alamat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,

//                                 lat: muatDataAlamat[0].geometry.location.lat,

//                                 long: muatDataAlamat[0].geometry.location.lng,
//                             },

//                             alamatBongkar:
//                             {
//                                 alamat: getBongkar == null ? "-" : getBongkar.alamat,


//                                 lat: getBongkar == null ? "-" : getBongkar.lat,


//                                 long: getBongkar == null ? "-" : getBongkar.lon
//                             },




//                         }

//                     }))

//                 }
//             }

//         }

//     } catch (error) {
//         output = {
//             status: {
//                 code: 500,
//                 message: error.message
//             }
//         }
//     }

//     const errorsFromMiddleware = await customErrorMiddleware(req)

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output)
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
//     }
// }
// exports.getSmDetail = async (req, res) => {
//     try {

//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         if (getUser) {
//             models.m_sm.belongsTo(models.m_pengadaan_detail, { targetKey: 'id_mpd', foreignKey: 'id_mpd' });
//             // models.m_sm.hasMany(models.kendaraanstatus, { targetKey: 'id_msm', foreignKey: 'id_msm' });
//             models.m_pengadaan_detail.belongsTo(models.m_pengadaan, { targetKey: 'id_mp', foreignKey: 'id_mp' });
//             // models.m_pengadaan_detail.belongsTo(models.m_pengadaan_race, { targetKey: 'status_sp', foreignKey: 'id_mpd' });


//             const getSm = await models.m_sm.findAll(
//                 {
//                     include: [
//                         {
//                             model: models.m_pengadaan_detail,
//                             include: [
//                                 {
//                                     model: models.m_pengadaan,
//                                 },
//                             ]
//                         }
//                     ],
//                     where: {
//                         ...req.query.msm ? {
//                             [Op.or]: [
//                                 {
//                                     msm: {
//                                         [Op.like]: `%${req.query.msm}%`
//                                     },
//                                 },
//                                 {
//                                     // Include the condition for the related model here
//                                     '$m_pengadaan_detail.m_pengadaan.memo$': {
//                                         [Op.like]: `%${req.query.msm}%`
//                                     }
//                                 },

//                             ]
//                         } : {}
//                     }
//                 }
//             )
//             // const getKendraanStatus =
//             if (getSm) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: 'Success Get Data'
//                     },
//                     data: await Promise.all(getSm.map(async (item) => {
//                         const getPengadaanDetail = await models.m_pengadaan_detail.findOne(
//                             {
//                                 where: {
//                                     id_mpd: getSm.map((i) => i.id_mpd)
//                                 }
//                             }
//                         )
//                         const getPengadaan = await models.m_pengadaan.findOne(
//                             {
//                                 where: {
//                                     id_mp: getPengadaanDetail.id_mp,


//                                 }

//                             }
//                         )
//                         const getCustomer = await models.customer.findOne(
//                             {
//                                 where: {
//                                     id_customer: getPengadaan.id_customer
//                                 }
//                             }
//                         )
//                         const getMuat = await models.alamat.findOne(
//                             {
//                                 where: {
//                                     id: getPengadaanDetail.id_almuat
//                                 }
//                             }
//                         )

//                         const getBongkar = await models.alamat.findOne(
//                             {
//                                 where: {
//                                     id: getPengadaanDetail.id_albongkar
//                                 }
//                             }
//                         )
//                         const getKendaraan = await models.kendaraan.findOne(
//                             {
//                                 where: {
//                                     id: getSm.map((i) => i.id_unit)
//                                 }
//                             }
//                         )
//                         const getDriver = await models.m_driver.findOne(
//                             {
//                                 where: {
//                                     id: getSm.map((i) => i.id_driver)
//                                 }
//                             }
//                         )
//                         const getDataKendaraanStatus = await models.kendaraanstatus.findAll(
//                             {
//                                 order: [['tgl_create', 'desc']],
//                                 where: {
//                                     id_msm: item.id_msm
//                                 },

//                             }
//                         )


//                         const muat = item.m_pengadaan_detail.m_pengadaan.alamat_invoice
//                         let config1 = {
//                             method: 'get',
//                             maxBodyLength: Infinity,
//                             url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${muat}`,
//                             headers: {}
//                         };
//                         const response = await axios.request(config1)
//                         const makeJsonData = JSON.stringify(response.data)
//                         const resutlData = JSON.parse(makeJsonData)
//                         const muatDataAlamat = resutlData.results



//                         // const bongkar = getBongkar == null ? "Jl. H. Baping Raya No. 100 Ciracas Jakarta 13740" : getBongkar.alamat
//                         // let config2 = {
//                         //     method: 'get',
//                         //     maxBodyLength: Infinity,
//                         //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
//                         //     headers: {}
//                         // };
//                         // const response2 = await axios.request(config2)
//                         // const makeJsonData2 = JSON.stringify(response2.data)
//                         // const resutlData2 = JSON.parse(makeJsonData2)
//                         // const bongkarDataAlamat = resutlData2.results

//                         // Your web app's Firebase configuration


//                         // Initialize Firebase

//                         await AmbilPosisiDriver(getDriver.id);

//                         return {
//                             // data: item,
//                             idMsm: item.id_msm,
//                             idMpd: item.id_mpd,
//                             msm: item.msm,
//                             sp: getPengadaan.msp,
//                             sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
//                             invoiceErl: item.m_pengadaan_detail.m_pengadaan_race == null ? "-" : item.m_pengadaan_detail.m_pengadaan_race.refensi,
//                             salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
//                             cabang: item.m_pengadaan_detail.m_pengadaan.mp_ref,
//                             sekolahTujuan: getBongkar == null ? "-" : getBongkar.pic,
//                             kecamatan: getBongkar == null ? "-" : getBongkar.kecamatan,
//                             kota: getBongkar == null ? "-" : getBongkar.kota,
//                             jenisBarang: item.m_pengadaan_detail.m_pengadaan.jenis_barang,
//                             qty: item.qty,
//                             ikat: item.ikat,
//                             berat: item.berat,
//                             koli: item.koli,
//                             customer: getCustomer.nama_perusahaan,
//                             // muat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
//                             // bongkar: getBongkar == null ? "-" : getBongkar.alamat,
//                             jenisKendaraan: getKendaraan.jenis_kendaraan,
//                             nopol: getKendaraan.no_polisi,
//                             driverId: getDriver.id,
//                             driver: getDriver.nama,
//                             statusKendaraan: getDataKendaraanStatus.map((i) => {
//                                 return {
//                                     status: i.empty_load,
//                                     keterangan: i.keterangan,
//                                     date: core.moment(i.tgl_create).format('YYYY-MM-DD HH:mm:ss'),
//                                     foto: i.foto == null || i.foto == "" ? "https://api.eurekalogistics.co.id/images/no-pictures.png" : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" + i.foto,
//                                 }
//                             }),
//                             positionDriverNow: getDataKendaraanStatus.map((i) => i.empty_load)[0] == "on Procees" ?
//                                 {
//                                     lat: muatDataAlamat[0].geometry.location.lat,
//                                     lon: muatDataAlamat[0].geometry.location.lng
//                                 }
//                                 : getDataKendaraanStatus.map((i) => i.empty_load)[0] == "Success" ?
//                                     {
//                                         lat: getBongkar.lat,
//                                         lon: getBongkar.lon,
//                                     }
//                                     : dataDriverLongLat,
//                             alamatMuat:
//                             {
//                                 alamat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,

//                                 lat: muatDataAlamat[0].geometry.location.lat,

//                                 long: muatDataAlamat[0].geometry.location.lng,
//                             },

//                             alamatBongkar:
//                             {
//                                 alamat: getBongkar.alamat,


//                                 lat: getBongkar.lat,


//                                 long: getBongkar.lon
//                             },



//                         }

//                     }))

//                 }
//             }

//         }




//     } catch (error) {
//         output = {
//             status: {
//                 code: 500,
//                 message: error.message
//             }
//         }
//     }

//     const errorsFromMiddleware = await customErrorMiddleware(req)

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output)
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
//     }
// }

//=========================================yg lama ini====================> 
    const NodeCache = require('node-cache');
const smDetailCache = new NodeCache({ stdTTL: 120, checkperiod: 60 });
const driverPositionCache = new NodeCache({ stdTTL: 30, checkperiod: 60 });
const reverseGeocodeCache = new NodeCache({ stdTTL: 300, checkperiod: 120 });
exports.getSmDetail = async (req, res) => {
    try {
        const msmQuery = req.query.msm;
        const doQuery = req.query.do;
        const startsWithRC = /^RC/i.test(msmQuery);
        const cacheKey = msmQuery ? `smDetail_${msmQuery}` : (doQuery ? `smDetail_do_${doQuery}` : null);
        const cachedSmDetail = cacheKey ? smDetailCache.get(cacheKey) : null;

        if (!cachedSmDetail) {
        if (startsWithRC) {
            models.m_sm.belongsTo(models.m_pengadaan_detail, {
                targetKey: "id_mpd",
                foreignKey: "id_mpd",
            });
            models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
                targetKey: "id_mp",
                foreignKey: "id_mp",
            });
            models.m_sm.belongsTo(models.kendaraanstatus, {
                targetKey: "id_msm",
                foreignKey: "id_msm",
            });
            
            // Build where condition dynamically
            const whereCondition = {};
            if (msmQuery) {
                whereCondition.msm = msmQuery;
            }
            if (doQuery) {
                whereCondition.do = doQuery;
            }
            
            const getSm = await models.m_sm.findAll({
                // attribute:['msm'],
                where: whereCondition,
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        include: [
                            {
                                model: models.m_pengadaan,
                            },
                        ],
                    },
                ],
            });
            const getKendaraanStatus = await models.kendaraanstatus.findAll({
                // order: ['id', 'desc'],
                where: {
                    id_msm: getSm.map((i) => i.id_msm),
                },
            });
            // Batch fetch alamat and customer once, then reuse first result to preserve response
            const albongkarIdsRC = Array.from(new Set(getSm.map((i) => i.m_pengadaan_detail && i.m_pengadaan_detail.id_albongkar).filter(Boolean)));
            const almuatIdsRC = Array.from(new Set(getSm.map((i) => i.m_pengadaan_detail && i.m_pengadaan_detail.id_almuat).filter(Boolean)));
            const customerIdsRC = Array.from(new Set(getSm.map((i) => i.m_pengadaan_detail && i.m_pengadaan_detail.m_pengadaan && i.m_pengadaan_detail.m_pengadaan.id_customer).filter(Boolean)));
            const [alamatBongkarRowsRC, alamatMuatRowsRC, customerRowsRC] = await Promise.all([
                albongkarIdsRC.length ? models.alamat.findAll({ where: { id: albongkarIdsRC } }) : Promise.resolve([]),
                almuatIdsRC.length ? models.alamat.findAll({ where: { id: almuatIdsRC } }) : Promise.resolve([]),
                customerIdsRC.length ? models.customer.findAll({ where: { id_customer: customerIdsRC } }) : Promise.resolve([]),
            ]);
            const getalamatBongkar = alamatBongkarRowsRC[0] || {};
            const getalamatMuat = alamatMuatRowsRC[0] || {};
            const getCustomer = customerRowsRC[0] || {};
            if (getSm) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: getSm.map((i) => {
                        return {
                            idMsm: i.id_msm,
                            idMpd: i.id_mpd,
                            msm: i.msm,
                            sp: i.m_pengadaan_detail.m_pengadaan.msp,
                            customer: getCustomer.nama_perusahaan,
                            jenisBarang: i.m_pengadaan_detail.m_pengadaan.jenis_barang,
                            sekolahTujuan: getalamatBongkar.pic,
                            qty: i.qty == null ? 0 : i.qty,
                            ikat: i.ikat == null ? 0 : i.ikat,
                            berat: i.berat == null ? 0 : i.berat,
                            koli: i.koli == null ? 0 : i.koli,
                            kecamatan: getalamatBongkar.kecamatan,
                            kota: getalamatBongkar.kota,
                            jenisKendaraan: i.pickup_kendaraan,
                            nopol: i.pickup_nopol,
                            driverId: i.id_driver,
                            driver: i.pickup_supir,
                            telp: i.pickup_telp,
                            alamatMuat: {
                                alamat: getalamatMuat.alamat,
                                lat: getalamatMuat.lat,
                                lon: getalamatMuat.lon,
                            },
                            alamatBongkar: {
                                alamat: getalamatBongkar.alamat,
                                lat: getalamatBongkar.lat,
                                lon: getalamatBongkar.lon,
                            },
                            // sekolahTujuan: getalamatBongkar,
                            statusKendaraan: getKendaraanStatus.map((i) => {
                                return {
                                    status: i.empty_load,
                                    keterangan: i.keterangan,
                                    date: core
                                        .moment(i.tgl_create)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                    memo: i.memo,
                                };
                            }),
                            // positionDriverNow: {
                            //     "latitude": -7.5348695,
                            //     "longitude": 110.8225094,
                            //     "address": "MPJ9+8X9, Glinggang, Kendel, Kec. Kemusu, Kabupaten Boyolali, Jawa Tengah 57383, Indonesia",
                            //     "lastUpdate": "2024-08-30 10:12:44"
                            // },
                        };
                    }),
                    // kendaraanstatus: getKendaraanStatus
                };
            }
        } else {
            models.m_sm.belongsTo(models.m_pengadaan_detail, {
                targetKey: "id_mpd",
                foreignKey: "id_mpd",
            });
            // models.m_sm.hasMany(models.kendaraanstatus, { targetKey: 'id_msm', foreignKey: 'id_msm' });
            models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
                targetKey: "id_mp",
                foreignKey: "id_mp",
            });
            models.m_pengadaan_detail.belongsTo(models.m_pengadaan_race, {
                targetKey: "status_sp",
                foreignKey: "id_mpd",
            });

            const getSm = await models.m_sm.findAll({
                attributes: [
                    "id_msm",
                    "msm",
                    "id_mpd",
                    "qty",
                    "koli",
                    "berat",
                    "ikat",
                    "id_driver",
                    "id_unit",
                    "do",
                    "keterangan",
                ],
                required: true,
                // distinct: true,
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        attributes: ["id_mpd", "id_mp", "id_almuat", "id_albongkar"],
                        required: true,
                        include: [
                            {
                                model: models.m_pengadaan,
                                required: true,
                                // id_customer: 1
                            },
                            {
                                model: models.m_pengadaan_race,
                                required: false,
                                attributes: ["referensi", "referensi_1", "status_sp"],
                                where: {
                                    [Op.or]: [
                                        {
                                            referensi: req.query.msm,
                                        },
                                        {
                                            referensi_1: req.query.msm,
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                ],
                where: (() => {
                    const conditions = [];
                    
                    if (msmQuery) {
                        conditions.push(
                            { msm: msmQuery },
                            { "$`m_pengadaan_detail`.`m_pengadaan_race`.`referensi`$": msmQuery },
                            { "$`m_pengadaan_detail`.`m_pengadaan_race`.`referensi_1`$": msmQuery }
                        );
                    }
                    
                    if (doQuery) {
                        if (conditions.length > 0) {
                            // If msm exists, use AND condition
                            return {
                                [Op.and]: [
                                    { do: doQuery },
                                    { [Op.or]: conditions }
                                ]
                            };
                        } else {
                            // If only do exists
                            return { do: doQuery };
                        }
                    }
                    
                    // If only msm exists
                    return { [Op.or]: conditions };
                })(),
            });
            // const getKendraanStatus =
            if (getSm) {
                // Precompute and batch fetch to avoid N+1 queries
                const mpdIds = Array.from(new Set(getSm.map((i) => i.id_mpd).filter(Boolean)));
                const idMsmList = Array.from(new Set(getSm.map((i) => i.id_msm).filter(Boolean)));
                const almuatIds = Array.from(new Set(getSm.map((i) => i.m_pengadaan_detail && i.m_pengadaan_detail.id_almuat).filter(Boolean)));
                const albongkarIds = Array.from(new Set(getSm.map((i) => i.m_pengadaan_detail && i.m_pengadaan_detail.id_albongkar).filter(Boolean)));
                const kendaraanIds = Array.from(new Set(getSm.map((i) => i.id_unit).filter(Boolean)));
                const driverIds = Array.from(new Set(getSm.map((i) => i.id_driver).filter(Boolean)));
                const customerAlamatIds = Array.from(new Set(getSm.map((i) => i.m_pengadaan_detail && i.m_pengadaan_detail.m_pengadaan && i.m_pengadaan_detail.m_pengadaan.id_customer).filter(Boolean)));

                const [
                    pengadaanRaceAll,
                    customerAlamatRows,
                    alamatMuatRows,
                    alamatBongkarRows,
                    kendaraanRows,
                    driverRows,
                    kendaraanStatusAll,
                ] = await Promise.all([
                    mpdIds.length ? models.m_pengadaan_race.findAll({ where: { status_sp: mpdIds } }) : Promise.resolve([]),
                    customerAlamatIds.length ? models.alamat.findAll({ where: { id: customerAlamatIds } }) : Promise.resolve([]),
                    almuatIds.length ? models.alamat.findAll({ where: { id: almuatIds } }) : Promise.resolve([]),
                    albongkarIds.length ? models.alamat.findAll({ where: { id: albongkarIds } }) : Promise.resolve([]),
                    kendaraanIds.length ? models.kendaraan.findAll({ where: { id: kendaraanIds } }) : Promise.resolve([]),
                    driverIds.length ? models.m_driver.findAll({ where: { id: driverIds } }) : Promise.resolve([]),
                    idMsmList.length ? models.kendaraanstatus.findAll({ order: [["tgl_create", "desc"]], where: { id_msm: idMsmList } }) : Promise.resolve([]),
                ]);

                const pengadaanRaceByMpd = pengadaanRaceAll.reduce((acc, row) => {
                    (acc[row.status_sp] = acc[row.status_sp] || []).push(row);
                    return acc;
                }, {});
                const customerAlamatMap = Object.fromEntries(customerAlamatRows.map((r) => [r.id, r]));
                const alamatMuatMap = Object.fromEntries(alamatMuatRows.map((r) => [r.id, r]));
                const alamatBongkarMap = Object.fromEntries(alamatBongkarRows.map((r) => [r.id, r]));
                const kendaraanMap = Object.fromEntries(kendaraanRows.map((r) => [r.id, r]));
                const driverMap = Object.fromEntries(driverRows.map((r) => [r.id, r]));
                const kendaraanStatusByMsm = kendaraanStatusAll.reduce((acc, row) => {
                    (acc[row.id_msm] = acc[row.id_msm] || []).push(row);
                    return acc;
                }, {});

                // Resolve driver positions once per unique driver (cached)
                const driverPositionMap = {};
                for (const driverId of driverIds) {
                    const cacheKeyPos = `driverPos_${driverId}`;
                    const cachedPos = driverPositionCache.get(cacheKeyPos);
                    if (cachedPos) {
                        driverPositionMap[driverId] = cachedPos;
                        continue;
                    }
                    try {
                        await AmbilPosisiDriver(driverId);
                        const pos = { ...dataDriverLongLat };
                        driverPositionMap[driverId] = pos;
                        driverPositionCache.set(cacheKeyPos, pos);
                    } catch (e) {
                        driverPositionMap[driverId] = {};
                    }
                }

                // Geocoding dipindah ke on-demand per item agar tidak memanggil API ketika tidak diperlukan

                output = {
                    status: {
                        code: 200,
                        message: "Success Get Data",
                    },
                    data: await Promise.all(
                        getSm.map(async (item) => {
                            const getPengadaan = item.m_pengadaan_detail && item.m_pengadaan_detail.m_pengadaan ? item.m_pengadaan_detail.m_pengadaan : {};
                            const getPengadaanRace = pengadaanRaceByMpd[item.id_mpd] || [];
                            const getCustomer = customerAlamatMap[getPengadaan.id_customer] || null;
                            const getMuat = alamatMuatMap[item.m_pengadaan_detail && item.m_pengadaan_detail.id_almuat] || {};
                            const getBongkar = alamatBongkarMap[item.m_pengadaan_detail && item.m_pengadaan_detail.id_albongkar] || {};
                            const getKendaraan = kendaraanMap[item.id_unit] || {};
                            const getDriver = driverMap[item.id_driver] || {};
                            const getDataKendaraanStatus = kendaraanStatusByMsm[item.id_msm] || [];

                            const firebasePosition = driverPositionMap[getDriver.id] || {};
                            const time = firebasePosition.time_lastUpdate == null ? 0 : firebasePosition.time_lastUpdate.seconds;
                            const tanggalWaktu = new Date(time * 1000);

                            // Determine address with fast guard: avoid geocoding when status indicates fixed point
                            const firstStatus = (getDataKendaraanStatus.map((i) => i.empty_load)[0]) || "";
                            let address = {};
                            if (firstStatus === "on Process") {
                                address = getMuat && getMuat.alamat ? getMuat.alamat : {};
                            } else if (firstStatus === "Doc Complete") {
                                address = getBongkar && getBongkar.alamat ? getBongkar.alamat : {};
                            } else {
                                const latitude = parseFloat(firebasePosition.latitude);
                                const longitude = parseFloat(firebasePosition.longitude);
                                if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
                                    const latKey = latitude.toFixed(4);
                                    const lonKey = longitude.toFixed(4);
                                    const geoKey = `geo_${latKey}_${lonKey}`;
                                    const cachedAddr = reverseGeocodeCache.get(geoKey);
                                    if (cachedAddr) {
                                        address = cachedAddr;
                                    } else {
                                        try {
                                            const ApiKeyGoogle = "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M";
                                            const responseAlamat = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${ApiKeyGoogle}`);
                                            if (responseAlamat.data && responseAlamat.data.results && responseAlamat.data.results.length > 0 && responseAlamat.data.results[0].formatted_address) {
                                                address = responseAlamat.data.results[0].formatted_address;
                                                reverseGeocodeCache.set(geoKey, address);
                                            }
                                        } catch (_) {
                                            address = {};
                                        }
                                    }
                                }
                            }

                            return {
                                idMsm: item.id_msm,
                                idMpd: item.id_mpd,
                                msm: item.msm,
                                sp: getPengadaan.msp,
                                jenis_kiriman: item.do,
                                keterangan: item.keterangan == null ? "-" : item.keterangan,
                                sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
                                invErl: getPengadaanRace.map((i) => i.referensi).join(","),
                                receiveDate: getPengadaanRace.map((i) => i.receivedekspdate).join(","),
                                salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
                                cabang: item.m_pengadaan_detail.m_pengadaan.mp_ref,
                                sekolahTujuan: getBongkar == null ? "-" : getBongkar.pic,
                                kecamatan: getBongkar == null ? "-" : getBongkar.kecamatan,
                                kota: getBongkar == null ? "-" : getBongkar.kota,
                                jenisBarang: item.m_pengadaan_detail.m_pengadaan.jenis_barang,
                                qty: item.qty,
                                ikat: item.ikat,
                                berat: item.berat,
                                koli: item.koli,
                                customer: getCustomer == null ? "Erlangga Mahameru Pusat, PT" : getCustomer.pic,
                                // muat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                                // bongkar: getBongkar == null ? "-" : getBongkar.alamat,
                                jenisKendaraan: getKendaraan.jenis_kendaraan,
                                nopol: getKendaraan.no_polisi,
                                driverId: getDriver.id,
                                driver: getDriver.nama,
                                telp: getDriver == null ? "-" : getDriver.no_telp,
                                statusKendaraan: getDataKendaraanStatus.map((i) => {
                                    return {
                                        status: i.empty_load,
                                        keterangan: i.keterangan,
                                        date: core.moment(i.tgl_create).format("YYYY-MM-DD HH:mm:ss"),
                                        foto:
                                            i.foto == null || i.foto == ""
                                                ? "https://api.eurekalogistics.co.id/images/no-pictures.png"
                                                : "https://storage.googleapis.com/raja_cepat_bucket/public/assets/approvedOrder/" + i.foto,
                                        memo: i.memo,
                                    };
                                }),
                                // data: firebasePosition,
                                positionDriverNow:
                                    getDataKendaraanStatus.map((i) => i.empty_load)[0] == "on Process"
                                        ? {
                                              latitude: getMuat.lat,
                                              longitude: getMuat.lon,
                                              address: address,
                                              lastUpdate: core.moment(tanggalWaktu).format("YYYY-MM-DD HH:mm:ss"),
                                          }
                                        : getDataKendaraanStatus.map((i) => i.empty_load)[0] == "Doc Complete"
                                        ? {
                                              latitude: getBongkar.lat,
                                              longitude: getBongkar.lon,
                                              address: address,
                                              lastUpdate: core.moment(tanggalWaktu).format("YYYY-MM-DD HH:mm:ss"),
                                          }
                                        : {
                                              latitude: firebasePosition.latitude,
                                              longitude: firebasePosition.longitude,
                                              address: address,
                                              lastUpdate: core.moment(tanggalWaktu).format("YYYY-MM-DD HH:mm:ss"),
                                          },
                                alamatMuat: {
                                    // data: resutlData.data,
                                    alamat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                                    // lat: muatDataAlamat[0]?.geometry.location.lat,
                                    lat: -6.344089,
                                    // long: muatDataAlamat[0]?.geometry.location.lng,
                                    long: 106.871284
                                },
                                alamatBongkar: {
                                    alamat: getBongkar.alamat,
                                    lat: getBongkar.lat,
                                    long: getBongkar.lon,
                                },
                                detailFaktur: getPengadaanRace,
                            };
                        })
                    ),
                };
            }
        }
        // Cache success response
        if (cacheKey && output && output.status && output.status.code === 200) {
            smDetailCache.set(cacheKey, output);
        }
        } else {
            output = cachedSmDetail;
        }

        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {

        // }
    } catch (error) {
        output = {
            status: {
                code: 500,
                message: error.message,
            },
        };
    }

    const errorsFromMiddleware = await customErrorMiddleware(req);

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};





