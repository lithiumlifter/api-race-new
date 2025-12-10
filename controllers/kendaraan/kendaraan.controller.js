const core = require('../../config/core.config')
const models = core.models();
const customErrorMiddleware = require('../../middleware/middleware.result');
const { Op, Sequelize, where } = require('sequelize');



exports.getSelect = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const getMitra = await models.mitra.findAll(
                {
                    order: [['nama_mitra', 'asc']],
                    where: {
                        ...req.query.keyword ? {
                            [Op.or]: [
                                {
                                    nama_mitra: {
                                        [Op.like]: `%${req.query.keyword}%`
                                    },
                                },
                            ]
                        } : {}
                    }
                }
            )

            const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

            const getCodeVehicle = await models.kendaraan.findAll(
                {
                    order: [['id', 'desc']],
                    limit: 1,
                    where: {
                        code_kendaraan: {
                            [Op.like]: `%V${getIDBu}%`
                        },
                    }
                }
            )

            var vehicleCode
            // console.log("anjayy", getCodeVehicle.length)
            if (getCodeVehicle.length === 0) {
                var vehicleCode = `V${getIDBu}00001`
            } else {
                const getCodeAR = Number(getCodeVehicle[0].code_kendaraan.substring(2, 8))
                const codeAR = getCodeAR + 1
                console.log("ahhaha", getCodeAR)
                const getcharacterNumber = codeAR.toString()

                if (codeAR > 99999) {
                    output = {
                        status: {
                            code: 400,
                            message: 'Gagal menginput data kode sudah maks di 99999'
                        }
                    }
                } else {
                    var zeroCode

                    if (getcharacterNumber.length == 1) {
                        var zeroCode = "0000"
                    } else if (getcharacterNumber.length == 2) {
                        var zeroCode = "000"
                    } else if (getcharacterNumber.length == 3) {
                        var zeroCode = "00"
                    } else if (getcharacterNumber.length == 4) {
                        var zeroCode = "0"
                    } else if (getcharacterNumber.length == 5) {
                        var zeroCode = ""
                    }
                    var vehicleCode = "V" + getIDBu + zeroCode + codeAR
                }
            }

            const getType = await models.kendaraan_jenis.findAll(
                {
                    order: [['id_kendaraan_jenis', 'desc']],

                    where: {
                        status: "1"
                    }
                }
            )

            const getData = await models.m_driver.findAll(
                {
                    order: [['id', 'desc']],
                    ...req.query.vehicleType ? {
                        where: {
                            status: "1",
                            vehicle_type: req.query.vehicleType,
                            id_bu_brench: req.user.buBrenchid
                        }
                    } : {}
                }
            )
            const getBuBrench = await models.m_bu_brench.findAll(
                {
                    where: {
                        id_bu: 21
                    }
                }
            )
            const response = {
                code: vehicleCode,
                mitra: getMitra.map((i) => {
                    return {
                        id: i.id_mitra,
                        mitra: i.nama_mitra,
                        type: i.type,
                    }
                }),

                driverType: getType.map((i) => {
                    return {
                        id: i.id_kendaraan_jenis,
                        tipe: i.nama_kendaraan_jenis
                    }
                }),
                driverName: req.query.vehicleType ? getData.map((i) => {
                    return {
                        driverId: i.id,
                        driverName: i.nama
                    }
                }).filter(i => i.driverName != "") : {},
                jenisSim: [
                    {
                        "Jenis": "SIM A"
                    },
                    {
                        "Jenis": "SIM A Umum"
                    },
                    {
                        "Jenis": "SIM B1"
                    },
                    {
                        "Jenis": "SIM B1 Umum"
                    },
                    {
                        "Jenis": "SIM B2"
                    },
                    {
                        "Jenis": "SIM B2 Umum"
                    },
                    {
                        "Jenis": " SIM C"
                    },
                    {
                        "Jenis": "SIM D"
                    },
                ],
                jenisKepemilikan: [
                    // {
                    //     "jenis": "eureka"
                    // },
                    // {
                    //     "jenis": "eur_sewa"
                    // },
                    // {
                    //     "jenis": "eur_oncall"
                    // },
                    {
                        "jenis": "race"
                    },
                    {
                        "jenis": "rcn_sewa"
                    },
                    {
                        "jenis": "rcn_oncall"
                    },
                ],
                warnaPlat: [
                    {
                        "warna": "Hitam"
                    },
                    {
                        "warna": "Kuning"
                    },
                    {
                        "warna": "Putih"
                    },
                    {
                        "warna": "Merah"
                    },
                    {
                        "warna": "Hijau"
                    },
                ],
                cabang: getBuBrench.map((i) => {
                    return {
                        idbuBrench: i.id_bu_brench,
                        cabang: i.name_bu_brench
                    }
                })
            }

            if (response) {
                output = {
                    status: {
                        code: 200,
                        message: 'Success get Data'
                    },
                    data: response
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}
exports.filterVeh = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const getBuBrench = await models.m_bu_brench.findAll(
                {
                    where: {
                        id_bu: 21
                    }
                }
            )
            output = {
                status: {
                    code: 200,

                },
                filterStatus: [
                    {
                        "value": 1,
                        "status": "aktif"
                    },
                    {
                        "value": 0,
                        "status": "tidak aktif"
                    },
                ],
                filterKepemilikan: [

                    {
                        jenis: "race"
                    },
                    {
                        jenis: "rcn_sewa"
                    },
                    {
                        jenis: "rcn_oncall"
                    },
                ],
                cabang: getBuBrench.map((i) => {
                    return {
                        id_bu_brench: i.id_bu_brench,
                        cabang: i.name_bu_brench
                    }
                })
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}



exports.getvehicle = async (req, res) => {
    try {

        models.kendaraan.belongsTo(models.m_driver, { targetKey: 'id', foreignKey: 'id_driver' });
        models.kendaraan.belongsTo(models.m_bu_brench, { targetKey: 'id_bu_brench', foreignKey: 'id_bu_brench' });


        const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )
        // switch (req.user.buBrench) {
        //     case "Race Jakarta":
        //         caabangRace = ['JKT', 'DKID', 'JKT2', 'DKIR', 'BKS', 'JKT5', 'BNT', 'BGR'];
        //         break;
        //     case "Race Yogyakarta":
        //         caabangRace = "YGY";
        //         break;
        //     case "Race Surabaya":
        //         caabangRace = ['SBY', 'SBY1', 'SBY2'];
        //         break;
        //     case "Race Semarang":
        //         caabangRace = ['SMG', 'SMG2'];
        //         break;
        //     case "Race Pekanbaru":
        //         caabangRace = 'PKB';
        //         break;
        //     case "Race Medan":
        //         caabangRace = ['MDN', 'MDN1', 'MDN2'];
        //         break;

        //     case "Race Makassar":
        //         caabangRace = 'Sulawesi';
        //         break;
        //     case "Race Madiun":
        //         caabangRace = 'MDU';
        //         break;
        //     case "Race Bandung":
        //         caabangRace = ['BDG', 'BDG1', 'BDG2']
        //         break;
        //     case "Race Bali":
        //         caabangRace = 'BLI';
        //         break;
        //     case "Race Padang":
        //         caabangRace = 'PDG';
        //         break;
        //     case "Race Aceh":
        //         caabangRace = 'NAD';
        //         break;
        //     case "Race Lampung":
        //         caabangRace = 'LMP';
        //         break;
        //     case "Race Samarinda":
        //         caabangRace = 'KLM';
        //         break;
        //     case "Race Cirebon":
        //         caabangRace = "";
        //         break;
        //     case "Race Palembang":
        //         caabangRace = "SBS";
        //         break;
        //     case "Race Pontianak":
        //         caabangRace = "PTK";
        //         break;

        //     default:
        //         caabangRace = ''; // Set a default value or handle it according to your requirements
        // }
        if (getUser) {
            const getVeh = await models.kendaraan.findAndCountAll(
                {
                    order: [['id', 'desc']],
                    where: {
                        ...req.query.status ? {
                            status: req.query.status
                        } : {},
                        ...req.query.jenisKepemilikan ? {
                            jenis_kepemilikan: req.query.jenisKepemilikan
                        } : { jenis_kepemilikan: ['race', 'rcn_oncall', 'rcn_sewa'] },
                        ...req.query.id_bu_brench ? {
                            id_bu_brench: req.query.id_bu_brench
                        } : {},
                        id_bu_brench: req.user.buBrenchid,
                        ...req.query.keyword ? {
                            [Op.or]: [
                                {
                                    no_polisi: {
                                        [Op.like]: `%${req.query.keyword}%`
                                    },
                                },
                                {
                                    kode_kendaraan: {
                                        [Op.like]: `%${req.query.keyword}%`
                                    }
                                },
                            ]
                        } : {}
                    },
                    limit: limit,
                    offset: offset,
                    include: [
                        {
                            model: models.m_driver,
                        },
                        {
                            model: models.m_bu_brench,
                        },
                    ]
                }
            )

            if (getVeh.rows) {
                let no = (getVeh.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0

                const result = getVeh.rows.map((item) => {
                    return {
                        no: no++,
                        vehicleId: item.id,
                        vehicleCode: item.code_kendaraan,
                        gps_device_id: item.gps_device_id,
                        jenisKepemilikan: item.jenis_kepemilikan,
                        driverId: item.m_driver == null || item.m_driver.id == 0 ? "-" : item.m_driver.id,
                        // vehicleCode: item.kode_kendaraan,
                        policeNumber: item.no_polisi,
                        platColor: item.warna_plat,
                        stnk: item.stnk,
                        stnkDate: item.tgl_stnk,
                        kirDate: core.moment(item.tgl_kir).format('YYYY-MM-DD'),
                        bpkbNumber: item.no_bpkb == null || item.no_bpkb == "" ? "-" : item.no_bpkb,
                        vendor: item.vendor,
                        vehicleType: item.jenis_kendaraan,
                        cabang: item.m_bu_brench.name_bu_brench,
                        vehicleMerk: item.merk_mobil,
                        vehilceYear: item.tahun_mobil,
                        buyDate: item.tgl_beli,
                        vehicleLentgth: item.panjang,
                        vehicleWidth: item.lebar,
                        vehicleHeight: item.tinggi,
                        // size: 'panjang ' + item.panjang + ' m' + ',' + 'lebar ' + item.lebar + ' m' + ',' + 'tinggi ' + item.tinggi + ' m',
                        cubication: item.kubikasi,
                        capacity: item.kapasitas,
                        maxCapacity: item.kapasitas_maks,
                        driverName: item.m_driver == null || item.m_driver.nama == "" ? "-" : item.m_driver.nama,
                        vehicleImage: item.foto == null || item.foto == "" ? "https://api.eurekalogistics.co.id/images/no-pictures.png" : "https://apirace.eurekalogistics.co.id/assets/vehicle/" + item.foto,
                        status: item.status
                    }
                })

                output = {
                    status: {
                        code: 200,
                        message: 'Success get Data'
                    },
                    data: {
                        totalData: getVeh.count,
                        totalPage: Math.ceil(getVeh.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        order: result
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}
exports.getvehicleDetail = async (req, res) => {
    try {
        models.kendaraan.belongsTo(models.m_driver, { targetKey: 'id', foreignKey: 'id_driver' });
        models.kendaraan.belongsTo(models.m_bu_brench, { targetKey: 'id_bu_brench', foreignKey: 'id_bu_brench' });

        const getVeh = await models.kendaraan.findAll(
            {
                where: {
                    id: req.query.id,
                },
                include: [
                    {
                        model: models.m_driver,
                    },
                    {
                        model: models.m_bu_brench,
                    },
                ]
            }
        )
        if (getVeh) {
            output = {
                status: {
                    code: 200,
                    message: 'Success get Data'
                },
                data: getVeh.map((item) => {
                    return {
                        vehicleId: item.id,
                        vehicleCode: item.code_kendaraan,
                        jenisKepemilikan: item.jenis_kepemilikan,
                        driverId: item.m_driver == null || item.m_driver.id == 0 ? "-" : item.m_driver.id,
                        id_driver: item.id_driver,
                        policeNumber: item.no_polisi,
                        platColor: item.warna_plat,
                        stnk: item.stnk,
                        stnkDate: item.tgl_stnk,
                        kirDate: core.moment(item.tgl_kir).format('YYYY-MM-DD'),
                        bpkbNumber: item.no_bpkb == null || item.no_bpkb == "" ? "-" : item.no_bpkb,
                        id_vendor: item.id_vendor,
                        vendor: item.vendor,
                        id_jenis_kendaraan: item.id_kendaraan_jenis,
                        vehicleType: item.jenis_kendaraan,
                        vehicleMerk: item.merk_mobil,
                        vehicleYear: item.tahun_mobil,
                        expiredPlat: core.moment(item.tgl_plat_nomor).format('YYYY-MM-DD'),
                        buyDate: item.tgl_beli,
                        vehicleLentgth: item.panjang,
                        vehicleWidth: item.lebar,
                        vehicleHeight: item.tinggi,
                        cubication: item.kubikasi,
                        capacity: item.kapasitas,
                        maxCapacity: item.kapasitas_maks,
                        id_bu_brench: item.m_bu_brench == null ? "-" : item.m_bu_brench.id_bu_brench,
                        cabang: item.m_bu_brench == null ? "-" : item.m_bu_brench.name_bu_brench,
                        driverName: item.m_driver == null || item.m_driver.nama == "" ? "-" : item.m_driver.nama,
                        vehicleImage: item.foto == null || item.foto == "" ? "https://api.eurekalogistics.co.id/images/no-pictures.png" : "https://apirace.eurekalogistics.co.id/assets/vehicle/" + item.foto,
                        status: item.status
                    }
                })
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }

}



exports.getvehicleMitra = async (req, res) => {
    try {
        models.kendaraan.belongsTo(models.m_driver, { targetKey: 'id', foreignKey: 'id_driver' });

        const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

        const getVeh = await models.kendaraan.findAndCountAll(
            {
                order: [['vendor', 'asc']],
                // group: ['vendor'],
                where: {
                    status: '1',
                    vendor: { [Op.ne]: "eureka" },
                },
                limit: limit,
                offset: offset,
                include: [
                    {
                        model: models.m_driver,
                    }
                ]
            }
        )

        if (getVeh.rows) {
            let no = (getVeh.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0
            const result = getVeh.rows.map((item) => {
                return {
                    no: no++,
                    vehicleId: item.id,
                    vehicleCode: item.code_kendaraan,
                    mitraId: item.id_vendor,
                    driverId: item.m_driver == null || item.m_driver.id == 0 ? "-" : item.m_driver.id,
                    vehicleCode: item.kode_kendaraan,
                    policeNumber: item.no_polisi,
                    platColor: item.warna_plat,
                    stnk: item.stnk,
                    stnkDate: item.tgl_stnk,
                    kirDate: core.moment(item.tgl_kir).format('YYYY-MM-DD'),
                    bpkbNumber: item.no_bpkb == null || item.no_bpkb == "" ? "-" : item.no_bpkb,
                    vendor: item.vendor,
                    vehicleType: item.jenis_kendaraan,
                    vehicleMerk: item.merk_mobil,
                    vehilceYear: item.tahun_mobil,
                    buyDate: item.tgl_beli,
                    vehicleLentgth: item.panjang,
                    vehicleWidth: item.lebar,
                    vehicleHeight: item.tinggi,
                    // size: 'panjang ' + item.panjang + ' m' + ',' + 'lebar ' + item.lebar + ' m' + ',' + 'tinggi ' + item.tinggi + ' m',
                    cubication: item.kubikasi,
                    capacity: item.kapasitas,
                    maxCapacity: item.kapasitas_maks,
                    driverName: item.m_driver == null || item.m_driver.nama == "" ? "-" : item.m_driver.nama,
                    vehicleImage: item.foto == null || item.foto == "" ? "https://sandbox.eurekalogistics.co.id/jsonx/public/assets/no-pictures.png" : "https://sandbox.eurekalogistics.co.id/jsonx/public/assets/vehicle/" + item.foto,
                }
            })
            output = {
                status: {
                    code: 200,
                    message: 'Success get Data'
                },
                data: {
                    totalData: getVeh.count,
                    totalPage: Math.ceil(getVeh.count / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    order: result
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}


                                    

// exports.createVehicle = async (req, res) => {

//     try {
//         const errorsFromMiddleware = await customErrorMiddleware(req)

//         if (!errorsFromMiddleware) {
//             const getUser = await models.users.findOne(
//                 {
//                     where: {
//                         id: req.user.id
//                     }
//                 }
//             )

//             if (getUser) {
//                 const findVehicle = await models.kendaraan.findOne(
//                     {
//                         where: {
//                             no_polisi: req.body.no_polisi,
//                             jenis_kendaraan: req.body.jenis_kendaraan,
//                             merk_mobil: req.body.merk_mobil,
//                             tahun_mobil: req.body.tahun_mobil
//                         }
//                     }
//                 )

//                 if (!findVehicle) {
//                     if (!req.file) {
//                         const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

//                         const getCodeVehicle = await models.kendaraan.findAll(
//                             {
//                                 order: [['id', 'desc']],
//                                 limit: 1,
//                                 where: {
//                                     code_kendaraan: {
//                                         [Op.like]: `%V${getIDBu}%`
//                                     },
//                                 }
//                             }
//                         )

//                         if (getCodeVehicle.length === 0) {
//                             const setData = await models.kendaraan.create(
//                                 {
//                                     'kode_kendaraan': req.body.kode_kendaraan,
//                                     'code_kendaraan': "V" + getIDBu + "00001",
//                                     'id_driver': req.body.id_driver,
//                                     'no_polisi': req.body.no_polisi,
//                                     'id_vendor': req.body.id_vendor,
//                                     'vendor': req.body.vendor,
//                                     'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
//                                     'jenis_kendaraan': req.body.jenis_kendaraan,
//                                     'jenis_kepemilikan': req.body.jenis_kepemilikan,
//                                     'merk_mobil': req.body.merk_mobil,
//                                     'tahun_mobil': req.body.tahun_mobil,
//                                     'warna_plat': req.body.warna_plat,
//                                     'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
//                                     'panjang': req.body.panjang,
//                                     'lebar': req.body.lebar,
//                                     'tinggi': req.body.tinggi,
//                                     'no_bpkb': req.body.no_bpkb,
//                                     'stnk': req.body.stnk,
//                                     'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
//                                     'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
//                                     'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
//                                     'kapasitas': req.body.kapasitas,
//                                     'kapasitas_maks': req.body.kapasitas_maks,
//                                     'kubikasi': req.body.kubikasi,
//                                     'id_bu_brench': req.body.id_bu_brench,
//                                     'foto': "",
//                                     'tgl_update': Date.now(),
//                                     'status': "1",
//                                     'lat': "-6.3120400",
//                                     'lon': "-6.106.8695370",
//                                     'location': req.body.location,
//                                     'engine': "OFF",
//                                     'gpstime': Date.now(),
//                                 }
//                             )

//                             if (setData) {
//                                 output = {
//                                     status: {
//                                         code: 200,
//                                         message: 'Berhasil menambahkan mobil baru'
//                                     },
//                                 }

//                             }
//                         } else {
//                             const getCodeAR = Number(getCodeVehicle[0].code_kendaraan.substring(2, 8))
//                             const codeAR = getCodeAR + 1

//                             const getcharacterNumber = codeAR.toString()

//                             if (codeAR > 99999) {
//                                 output = {
//                                     status: {
//                                         code: 400,
//                                         message: 'Gagal menginput data kode sudah maks di 99999'
//                                     }
//                                 }
//                             } else {
//                                 var zeroCode

//                                 if (getcharacterNumber.length == 1) {
//                                     var zeroCode = "0000"
//                                 } else if (getcharacterNumber.length == 2) {
//                                     var zeroCode = "000"
//                                 } else if (getcharacterNumber.length == 3) {
//                                     var zeroCode = "00"
//                                 } else if (getcharacterNumber.length == 4) {
//                                     var zeroCode = "0"
//                                 } else if (getcharacterNumber.length == 5) {
//                                     var zeroCode = ""
//                                 }

//                                 const setData = await models.kendaraan.create(
//                                     {
//                                         'kode_kendaraan': req.body.kode_kendaraan,
//                                         'code_kendaraan': "V" + getIDBu + zeroCode + codeAR,
//                                         'id_driver': req.body.id_driver,
//                                         'no_polisi': req.body.no_polisi,
//                                         'id_vendor': req.body.id_vendor,
//                                         'vendor': req.body.vendor,
//                                         'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
//                                         'jenis_kendaraan': req.body.jenis_kendaraan,
//                                         'jenis_kepemilikan': req.body.jenis_kepemilikan,
//                                         'merk_mobil': req.body.merk_mobil,
//                                         'tahun_mobil': req.body.tahun_mobil,
//                                         'warna_plat': req.body.warna_plat,
//                                         'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
//                                         'panjang': req.body.panjang,
//                                         'lebar': req.body.lebar,
//                                         'tinggi': req.body.tinggi,
//                                         'no_bpkb': req.body.no_bpkb,
//                                         'stnk': req.body.stnk,
//                                         'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
//                                         'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
//                                         'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
//                                         'kapasitas': req.body.kapasitas,
//                                         'kapasitas_maks': req.body.kapasitas_maks,
//                                         'kubikasi': req.body.kubikasi,
//                                         'foto': "",
//                                         'id_bu_brench': req.body.id_bu_brench,
//                                         'tgl_update': Date.now(),
//                                         'status': "1",
//                                         'lat': "-6.3120400",
//                                         'lon': "-6.106.8695370",
//                                         'location': req.body.location,
//                                         'engine': "OFF",
//                                         'gpstime': Date.now(),
//                                     }
//                                 )

//                                 if (setData) {
//                                     output = {
//                                         status: {
//                                             code: 200,
//                                             message: 'Berhasil menambahkan mobil baru'
//                                         },
//                                     }
//                                 }
//                             }
//                         }
//                     } else {
//                         const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

//                         const getCodeVehicle = await models.kendaraan.findAll(
//                             {
//                                 order: [['id', 'desc']],
//                                 limit: 1,
//                                 where: {
//                                     code_kendaraan: {
//                                         [Op.like]: `%V1%`
//                                     },
//                                 }
//                             }
//                         )

//                         if (getCodeVehicle.length === 0) {
//                             const setData = await models.kendaraan.create(
//                                 {
//                                     'kode_kendaraan': req.body.kode_kendaraan,
//                                     'code_kendaraan': "V" + getIDBu + "00001",
//                                     'id_driver': req.body.id_driver,
//                                     'no_polisi': req.body.no_polisi,
//                                     'id_vendor': req.body.id_vendor,
//                                     'vendor': req.body.vendor,
//                                     'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
//                                     'jenis_kendaraan': req.body.jenis_kendaraan,
//                                     'jenis_kepemilikan': req.body.jenis_kepemilikan,
//                                     'merk_mobil': req.body.merk_mobil,
//                                     'tahun_mobil': req.body.tahun_mobil,
//                                     'warna_plat': req.body.warna_plat,
//                                     'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
//                                     'panjang': req.body.panjang,
//                                     'lebar': req.body.lebar,
//                                     'tinggi': req.body.tinggi,
//                                     'no_bpkb': req.body.no_bpkb,
//                                     'stnk': req.body.stnk,
//                                     'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
//                                     'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
//                                     'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
//                                     'kapasitas': req.body.kapasitas,
//                                     'kapasitas_maks': req.body.kapasitas_maks,
//                                     'kubikasi': req.body.kubikasi,
//                                     'foto': req.file.filename,
//                                     'id_bu_brench': req.body.id_bu_brench,
//                                     // 'foto': req.file.foto,
//                                     'tgl_update': Date.now(),
//                                     'status': "1",
//                                     'lat': "-6.3120400",
//                                     'lon': "-6.106.8695370",
//                                     'location': req.body.location,
//                                     'engine': "OFF",
//                                     'gpstime': Date.now(),


//                                 }
//                             )
//                             if (setData) {
//                                 output = {
//                                     status: {
//                                         code: 200,
//                                         message: 'Berhasil menambahkan mobil baru'
//                                     },
//                                 }

//                             }
//                         } else {
//                             const getCodeAR = Number(getCodeVehicle[0].code_kendaraan.substring(2, 8))
//                             const codeAR = getCodeAR + 1

//                             const getcharacterNumber = codeAR.toString()

//                             if (codeAR > 99999) {
//                                 output = {
//                                     status: {
//                                         code: 400,
//                                         message: 'Gagal menginput data kode sudah maks di 99999'
//                                     }
//                                 }
//                             } else {
//                                 const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

//                                 var zeroCode

//                                 if (getcharacterNumber.length == 1) {
//                                     var zeroCode = "0000"
//                                 } else if (getcharacterNumber.length == 2) {
//                                     var zeroCode = "000"
//                                 } else if (getcharacterNumber.length == 3) {
//                                     var zeroCode = "00"
//                                 } else if (getcharacterNumber.length == 4) {
//                                     var zeroCode = "0"
//                                 } else if (getcharacterNumber.length == 5) {
//                                     var zeroCode = ""
//                                 }

//                                 const setData = await models.kendaraan.create(
//                                     {
//                                         'kode_kendaraan': req.body.kode_kendaraan,
//                                         'code_kendaraan': "V" + getIDBu + zeroCode + codeAR,
//                                         'id_driver': req.body.id_driver,
//                                         'no_polisi': req.body.no_polisi,
//                                         'id_vendor': req.body.id_vendor,
//                                         'vendor': req.body.vendor,
//                                         'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
//                                         'jenis_kendaraan': req.body.jenis_kendaraan,
//                                         'jenis_kepemilikan': req.body.jenis_kepemilikan,
//                                         'merk_mobil': req.body.merk_mobil,
//                                         'tahun_mobil': req.body.tahun_mobil,
//                                         'warna_plat': req.body.warna_plat,
//                                         'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
//                                         'panjang': req.body.panjang,
//                                         'lebar': req.body.lebar,
//                                         'tinggi': req.body.tinggi,
//                                         'no_bpkb': req.body.no_bpkb,
//                                         'stnk': req.body.stnk,
//                                         'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
//                                         'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
//                                         'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
//                                         'kapasitas': req.body.kapasitas,
//                                         'kapasitas_maks': req.body.kapasitas_maks,
//                                         'kubikasi': req.body.kubikasi,
//                                         'foto': req.file.filename,
//                                         'id_bu_brench': req.body.id_bu_brench,
//                                         // 'foto': req.file.foto,
//                                         'tgl_update': Date.now(),
//                                         'status': "1",
//                                         'lat': "-6.3120400",
//                                         'lon': "-6.106.8695370",
//                                         'location': req.body.location,
//                                         'engine': "OFF",
//                                         'gpstime': Date.now(),


//                                     }
//                                 )
//                                 if (setData) {
//                                     output = {
//                                         status: {
//                                             code: 200,
//                                             message: 'Berhasil menambahkan mobil baru'
//                                         },
//                                     }

//                                 }
//                             }
//                         }
//                     }
//                 } else {
//                     output = {
//                         status: {
//                             code: 400,
//                             message: "Mobil sudah terdaftar"
//                         }
//                     }
//                 }
//             } else {
//                 output = {
//                     status: {
//                         code: 400,
//                         message: "Belum login akun"
//                     }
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

exports.createVehicle = async (req, res) => {

    try {
        const errorsFromMiddleware = await customErrorMiddleware(req)

        if (!errorsFromMiddleware) {
            const getUser = await models.users.findOne(
                {
                    where: {
                        id: req.user.id
                    }
                }
            )

            if (getUser) {
                const findVehicle = await models.kendaraan.findOne(
                    {
                        where: {
                            no_polisi: req.body.no_polisi,
                            jenis_kendaraan: req.body.jenis_kendaraan,
                            merk_mobil: req.body.merk_mobil,
                            tahun_mobil: req.body.tahun_mobil
                        }
                    }
                )

                if (!findVehicle) {
                    if (!req.file) {
                        const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

                        const getCodeVehicle = await models.kendaraan.findAll(
                            {
                                order: [['id', 'desc']],
                                limit: 1,
                                where: {
                                    code_kendaraan: {
                                        [Op.like]: `%V${getIDBu}%`
                                    },
                                }
                            }
                        )

                        if (getCodeVehicle.length === 0) {
                            const setData = await models.kendaraan.create(
                                {
                                    'kode_kendaraan': req.body.kode_kendaraan,
                                    'code_kendaraan': "V" + getIDBu + "00001",
                                    'id_driver': req.body.id_driver,
                                    'no_polisi': req.body.no_polisi,
                                    'id_vendor': req.body.id_vendor,
                                    'vendor': req.body.vendor,
                                    'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
                                    'jenis_kendaraan': req.body.jenis_kendaraan,
                                    'jenis_kepemilikan': req.body.jenis_kepemilikan,
                                    'merk_mobil': req.body.merk_mobil,
                                    'tahun_mobil': req.body.tahun_mobil,
                                    'warna_plat': req.body.warna_plat,
                                    'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
                                    'panjang': req.body.panjang,
                                    'lebar': req.body.lebar,
                                    'tinggi': req.body.tinggi,
                                    'no_bpkb': req.body.no_bpkb,
                                    'stnk': req.body.stnk,
                                    'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
                                    'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
                                    'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
                                    'kapasitas': req.body.kapasitas,
                                    'kapasitas_maks': req.body.kapasitas_maks,
                                    'kubikasi': req.body.kubikasi,
                                    'id_bu_brench': req.body.id_bu_brench,
                                    'foto': "",
                                    'tgl_update': Date.now(),
                                    'status': "1",
                                    'lat': "-6.3120400",
                                    'lon': "-6.106.8695370",
                                    'location': req.body.location,
                                    'engine': "OFF",
                                    'gpstime': Date.now(),
                                }
                            )

                            if (setData) {
                                output = {
                                    status: {
                                        code: 200,
                                        message: 'Berhasil menambahkan mobil baru'
                                    },
                                }

                            }
                        } else {
                            const getCodeAR = Number(getCodeVehicle[0].code_kendaraan.substring(2, 8))
                            const codeAR = getCodeAR + 1

                            const getcharacterNumber = codeAR.toString()

                            if (codeAR > 99999) {
                                output = {
                                    status: {
                                        code: 400,
                                        message: 'Gagal menginput data kode sudah maks di 99999'
                                    }
                                }
                            } else {
                                var zeroCode

                                if (getcharacterNumber.length == 1) {
                                    var zeroCode = "0000"
                                } else if (getcharacterNumber.length == 2) {
                                    var zeroCode = "000"
                                } else if (getcharacterNumber.length == 3) {
                                    var zeroCode = "00"
                                } else if (getcharacterNumber.length == 4) {
                                    var zeroCode = "0"
                                } else if (getcharacterNumber.length == 5) {
                                    var zeroCode = ""
                                }

                                const setData = await models.kendaraan.create(
                                    {
                                        'kode_kendaraan': req.body.kode_kendaraan,
                                        'code_kendaraan': "V" + getIDBu + zeroCode + codeAR,
                                        'id_driver': req.body.id_driver,
                                        'no_polisi': req.body.no_polisi,
                                        'id_vendor': req.body.id_vendor,
                                        'vendor': req.body.vendor,
                                        'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
                                        'jenis_kendaraan': req.body.jenis_kendaraan,
                                        'jenis_kepemilikan': req.body.jenis_kepemilikan,
                                        'merk_mobil': req.body.merk_mobil,
                                        'tahun_mobil': req.body.tahun_mobil,
                                        'warna_plat': req.body.warna_plat,
                                        'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
                                        'panjang': req.body.panjang,
                                        'lebar': req.body.lebar,
                                        'tinggi': req.body.tinggi,
                                        'no_bpkb': req.body.no_bpkb,
                                        'stnk': req.body.stnk,
                                        'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
                                        'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
                                        'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
                                        'kapasitas': req.body.kapasitas,
                                        'kapasitas_maks': req.body.kapasitas_maks,
                                        'kubikasi': req.body.kubikasi,
                                        'foto': "",
                                        'id_bu_brench': req.body.id_bu_brench,
                                        'tgl_update': Date.now(),
                                        'status': "1",
                                        'lat': "-6.3120400",
                                        'lon': "-6.106.8695370",
                                        'location': req.body.location,
                                        'engine': "OFF",
                                        'gpstime': Date.now(),
                                    }
                                )

                                if (setData) {
                                    output = {
                                        status: {
                                            code: 200,
                                            message: 'Berhasil menambahkan mobil baru'
                                        },
                                    }
                                }
                            }
                        }
                    } else {
                        const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

                        const getCodeVehicle = await models.kendaraan.findAll(
                            {
                                order: [['id', 'desc']],
                                limit: 1,
                                where: {
                                    code_kendaraan: {
                                        [Op.like]: `%V1%`
                                    },
                                }
                            }
                        )

                        if (getCodeVehicle.length === 0) {
                            const setData = await models.kendaraan.create(
                                {
                                    'kode_kendaraan': req.body.kode_kendaraan,
                                    'code_kendaraan': "V" + getIDBu + "00001",
                                    'id_driver': req.body.id_driver,
                                    'no_polisi': req.body.no_polisi,
                                    'id_vendor': req.body.id_vendor,
                                    'vendor': req.body.vendor,
                                    'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
                                    'jenis_kendaraan': req.body.jenis_kendaraan,
                                    'jenis_kepemilikan': req.body.jenis_kepemilikan,
                                    'merk_mobil': req.body.merk_mobil,
                                    'tahun_mobil': req.body.tahun_mobil,
                                    'warna_plat': req.body.warna_plat,
                                    'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
                                    'panjang': req.body.panjang,
                                    'lebar': req.body.lebar,
                                    'tinggi': req.body.tinggi,
                                    'no_bpkb': req.body.no_bpkb,
                                    'stnk': req.body.stnk,
                                    'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
                                    'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
                                    'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
                                    'kapasitas': req.body.kapasitas,
                                    'kapasitas_maks': req.body.kapasitas_maks,
                                    'kubikasi': req.body.kubikasi,
                                    'foto': req.file.filename,
                                    'foto': req.file.gcsUrl,
                                    'id_bu_brench': req.body.id_bu_brench,
                                    // 'foto': req.file.foto,
                                    'tgl_update': Date.now(),
                                    'status': "1",
                                    'lat': "-6.3120400",
                                    'lon': "-6.106.8695370",
                                    'location': req.body.location,
                                    'engine': "OFF",
                                    'gpstime': Date.now(),


                                }
                            )
                            if (setData) {
                                output = {
                                    status: {
                                        code: 200,
                                        message: 'Berhasil menambahkan mobil baru'
                                    },
                                }

                            }
                        } else {
                            const getCodeAR = Number(getCodeVehicle[0].code_kendaraan.substring(2, 8))
                            const codeAR = getCodeAR + 1

                            const getcharacterNumber = codeAR.toString()

                            if (codeAR > 99999) {
                                output = {
                                    status: {
                                        code: 400,
                                        message: 'Gagal menginput data kode sudah maks di 99999'
                                    }
                                }
                            } else {
                                const getIDBu = getUser.id_bu === 11 ? 1 : getUser.id_bu === 21 ? 1 : 2;

                                var zeroCode

                                if (getcharacterNumber.length == 1) {
                                    var zeroCode = "0000"
                                } else if (getcharacterNumber.length == 2) {
                                    var zeroCode = "000"
                                } else if (getcharacterNumber.length == 3) {
                                    var zeroCode = "00"
                                } else if (getcharacterNumber.length == 4) {
                                    var zeroCode = "0"
                                } else if (getcharacterNumber.length == 5) {
                                    var zeroCode = ""
                                }

                                const setData = await models.kendaraan.create(
                                    {
                                        'kode_kendaraan': req.body.kode_kendaraan,
                                        'code_kendaraan': "V" + getIDBu + zeroCode + codeAR,
                                        'id_driver': req.body.id_driver,
                                        'no_polisi': req.body.no_polisi,
                                        'id_vendor': req.body.id_vendor,
                                        'vendor': req.body.vendor,
                                        'id_kendaraan_jenis': req.body.id_kendaraan_jenis,
                                        'jenis_kendaraan': req.body.jenis_kendaraan,
                                        'jenis_kepemilikan': req.body.jenis_kepemilikan,
                                        'merk_mobil': req.body.merk_mobil,
                                        'tahun_mobil': req.body.tahun_mobil,
                                        'warna_plat': req.body.warna_plat,
                                        'tgl_beli': core.moment(req.body.tgl_beli).format('YYYY-MM-DD'),
                                        'panjang': req.body.panjang,
                                        'lebar': req.body.lebar,
                                        'tinggi': req.body.tinggi,
                                        'no_bpkb': req.body.no_bpkb,
                                        'stnk': req.body.stnk,
                                        'tgl_stnk': core.moment(req.body.tgl_stnk).format('YYYY-MM-DD'),
                                        'tgl_kir': core.moment(req.body.tgl_kir).format('YYYY-MM-DD'),
                                        'tgl_plat_nomor': core.moment(req.body.tgl_plat_nomor).format('YYYY-MM-DD'),
                                        'kapasitas': req.body.kapasitas,
                                        'kapasitas_maks': req.body.kapasitas_maks,
                                        'kubikasi': req.body.kubikasi,
                                        // 'foto': req.file.filename,
                                        'foto': req.file.gcsUrl,
                                        'id_bu_brench': req.body.id_bu_brench,
                                        // 'foto': req.file.foto,
                                        'tgl_update': Date.now(),
                                        'status': "1",
                                        'lat': "-6.3120400",
                                        'lon': "-6.106.8695370",
                                        'location': req.body.location,
                                        'engine': "OFF",
                                        'gpstime': Date.now(),


                                    }
                                )
                                if (setData) {
                                    output = {
                                        status: {
                                            code: 200,
                                            message: 'Berhasil menambahkan mobil baru'
                                        },
                                    }

                                }
                            }
                        }
                    }
                } else {
                    output = {
                        status: {
                            code: 400,
                            message: "Mobil sudah terdaftar"
                        }
                    }
                }
            } else {
                output = {
                    status: {
                        code: 400,
                        message: "Belum login akun"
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)

    }
}
exports.editVehicle = async (req, res) => {
    try {
        const errorsFromMiddleware = await customErrorMiddleware(req)
        if (!errorsFromMiddleware) {

            const getUser = await models.users.findOne(
                {
                    where: {
                        id: req.user.id
                    }
                }
            )

            if (getUser) {
                const updData = await models.kendaraan.update(
                    {
                        kode_kendaraan: req.body.kode_kendaraan,
                        id_driver: req.body.id_driver,
                        no_polisi: req.body.no_polisi,
                        vendor: req.body.vendor,
                        id_vendor: req.body.id_vendor,
                        jenis_kendaraan: req.body.jenis_kendaraan,
                        id_kendaraan_jenis: req.body.id_kendaraan_jenis,
                        jenis_kepemilikan: req.body.jenis_kepemilikan,
                        merk_mobil: req.body.merk_mobil,
                        tahun_mobil: req.body.tahun_mobil,
                        warna_plat: req.body.warna_plat,
                        tgl_beli: req.body.tgl_beli,
                        panjang: req.body.panjang,
                        lebar: req.body.lebar,
                        tinggi: req.body.tinggi,
                        no_bpkb: req.body.no_bpkb,
                        stnk: req.body.stnk,
                        tgl_stnk: req.body.tgl_stnk,
                        tgl_kir: req.body.tgl_kir,
                        tgl_plat_nomor: req.body.tgl_plat_nomor,
                        kapasitas: req.body.kapasitas,
                        kapasitas_maks: req.body.kapasitas_maks,
                        kubikasi: req.body.kubikasi,
                        id_bu_brench: req.body.id_bu_brench,

                    },
                    {
                        where: {
                            id: req.body.id
                        }
                    }
                )
                if (updData) {
                    output = {
                        status: {
                            code: 200,
                            message: 'Berhasil mengubah data mobil'
                        },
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)

    }
} 
// exports.uploadPhoto = async (req, res) => {
//     try {
//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )

//         if (getUser) {
//             const uplPhoto = await models.kendaraan.update(
//                 {
//                     foto: req.file.filename
//                 },
//                 {
//                     where: {
//                         id: req.body.id
//                     }
//                 }
//             )

//             if (uplPhoto) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: 'Berhasil upload photo'
//                     },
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
exports.uploadPhoto = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const uplPhoto = await models.kendaraan.update(
                {
                    foto: req.file.gcsUrl,
                },
                {
                    where: {
                        id: req.body.id
                    }
                }
            )

            if (uplPhoto) {
                output = {
                    status: {
                        code: 200,
                        message: 'Berhasil upload photo'
                    },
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}
exports.readyVehicle = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const UpdVeh = await models.kendaraan.update(
                {
                    status: "1"
                },
                {
                    where: {
                        id: req.body.id_vehicle,
                    }
                }
            )

            if (UpdVeh) {
                output = {
                    status: {
                        code: 200,
                        message: 'Berhasil set ready vehicle'
                    },
                }
            } else {
                output = {
                    status: {
                        code: 502,
                        message: 'Vehicle tidak berhasil di ubah'
                    },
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}
exports.delVehicle = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id,
                }
            }
        )

        if (getUser) {
            const statusUpdate = await models.kendaraan.update(
                {
                    status: "0"
                },
                {
                    where: {
                        id: req.body.id_vehicle,

                    }
                }
            )

            if (statusUpdate) {
                output = {
                    status: {
                        code: 200,
                        message: 'Berhasil set off vehicle'
                    },
                }
            } else {
                output = {
                    status: {
                        code: 502,
                        message: 'Vehicle tidak berhasil di ubah'
                    },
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }



}



exports.getType = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                // limit: limit,
                // offset: offset,
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const get = await models.kendaraan_jenis.findAndCountAll(
                {
                    order: [['id_kendaraan_jenis', 'desc']],
                    where: {
                        status: "1",
                        ...req.query.keyword ? {
                            [Op.or]: [
                                {
                                    nama_kendaraan_jenis: {
                                        [Op.like]: `%${req.query.keyword}%`
                                    },

                                },
                            ]
                        } : {}
                    }
                }
            )

            if (get.rows) {
                const result = get.rows.map((i) => {
                    return {
                        id: i.id_kendaraan_jenis,
                        type: i.nama_kendaraan_jenis,
                    }
                })

                output = {
                    status: {
                        code: 200,
                        message: 'Success get Data'
                    },
                    data: {
                        order: result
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}
exports.createType = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const getType = await models.kendaraan_jenis.findOne(
                {
                    where: {
                        nama_kendaraan_jenis: req.body.jenis,
                        status: '1'

                    }
                }
            )

            if (!getType) {
                const updStatus = await models.kendaraan_jenis.create(
                    {
                        'nama_kendaraan_jenis': req.body.jenis,
                        'status': '1'
                    }
                )

                if (updStatus) {
                    output = {
                        status: {
                            code: 200,
                            message: 'Berhasil menambahkan tipe kendaraan'
                        },
                    }
                }
            } else {
                output = {
                    status: {
                        code: 402,
                        message: 'tipe kendaraan sudah ada'
                    },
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}
exports.delType = async (req, res) => {
    try {
        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )

        if (getUser) {
            const updStatus = await models.kendaraan_jenis.update(
                {
                    status: "0"
                },
                {
                    where: {
                        id_kendaraan_jenis: req.body.id
                    }
                }
            )

            if (updStatus) {
                output = {
                    status: {
                        code: 200,
                        message: 'Berhasil delete data type'
                    },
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

    const errorsFromMiddleware = await customErrorMiddleware(req)

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output)
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware)
    }
}

