const core = require("../../config/core.config");
const models = core.models();
const customErrorMiddleware = require("../../middleware/middleware.result");
const { Op, Sequelize, where, DATE, fn, literal } = require("sequelize");
const CryptoJS = core.CryptoJS;
const db = require("../../config/db.config");
const { QueryTypes } = require("sequelize");
const bodyParser = require("body-parser");
const ExcelJS = require("exceljs");
const { get } = require("lodash");

exports.getSmDetil2 = async (req, res) => {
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
    try {
        const getSm = await models.m_sm.findAll({
            // attribute:['msm'],
            where: {
                msm: req.query.msm,
            },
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
            order: [["tgl_create", "desc"]],
            where: {
                id_msm: getSm.map((i) => i.id_msm),
            },
        });
        const getalamatBongkar = await models.alamat.findOne({
            where: {
                id: getSm.map((i) => i.m_pengadaan_detail.id_albongkar),
            },
        });
        const getalamatMuat = await models.alamat.findOne({
            where: {
                id: getSm.map((i) => i.m_pengadaan_detail.id_almuat),
            },
        });
        const getCustomer = await models.customer.findOne({
            where: {
                id_customer: getSm.map(
                    (i) => i.m_pengadaan_detail.m_pengadaan.id_customer
                ),
            },
        });
        const getDriver = await models.m_driver.findOne({
            where: {},
        });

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

                        statusKendaraan: getKendaraanStatus,
                    };
                }),
                // kendaraanstatus: getKendaraanStatus
            };
        }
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

// const bodyParser = require("body-parser");
exports.streamExcel = async (req, res) => {
    console.log(`berhasil hit`);
    const data = req.body;

    if (!Array.isArray(data) || data.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid data format. Expected an array of objects.",
        });
    }

    try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Data");

        const columns = Object.keys(data[0]).map((key) => ({
            header: key,
            key,
            width: 30,
        }));
        worksheet.columns = columns;

        data.forEach((item) => {
            worksheet.addRow(item);
        });

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader("Content-Disposition", "attachment; filename=" + "data.xlsx");

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error data tidak berbentuk arrar / error saat membuat excel",
            error: error.message,
        });
    }
};

exports.filter = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const getBuBrench = await models.m_bu_brench.findAll({
                where: {
                    id_bu: 21,
                },
            });
            const getDriver = await models.m_driver.findAll({
                where: {
                    id_bu_brench: {
                        [Op.like]: `%${21}%`,
                    },
                    status: 1,
                },
            });
            output = {
                status: {
                    code: 200,
                    message: "Success Get Data",
                },

                cabang: getBuBrench.map((i) => {
                    return {
                        id_bu_brench: i.id_bu_brench,
                        cabang: i.name_bu_brench,
                    };
                }),
                driver: getDriver.map((i) => {
                    return {
                        id_driver: i.id,
                        cabang: i.nama,
                    };
                }),
            };
        }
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

// exports.getDataAbsenAll = async (req, res) => {
//     try {

//         models.m_driver_absen.belongsTo(models.m_driver, { targetKey: 'id', foreignKey: 'id_driver', });
//         models.m_driver_absen.belongsTo(models.m_bu_brench, { targetKey: 'id_bu_brench', foreignKey: 'id_bu_brench', });

//         // const getUser = await models.users.findOne(
//         //     {
//         //         where: {
//         //             id: req.user.id
//         //         }
//         //     }
//         // )
//         // if (getUser) {
//         const currentDate = new Date();

//         const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

//         const startDate = req.query.startDate;
//         const endDate = req.query.endDate;

//         const options = {
//             pagination: {
//                 limit: limit,
//                 offset: offset,
//             },
//             result: {
//                 // group: ['date_absensi'],
//                 include: [
//                     {
//                         model: models.m_driver
//                     },
//                     {
//                         model: models.m_bu_brench
//                     },
//                 ],
//                 where: {
//                     ...(startDate && endDate
//                         ? {
//                             [Op.and]: Sequelize.where(
//                                 Sequelize.fn('Date', Sequelize.col('date_absensi')),
//                                 {
//                                     [Op.between]: [startDate, endDate]
//                                 })
//                         }
//                         : {}),
//                     ...req.query.id_driver ? {
//                         id_driver: req.query.id_driver,
//                     } : {},
//                     ...req.query.id_bu_brench ? {
//                         id_bu_brench: req.query.id_bu_brench,
//                     } : {},

//                 }
//             }

//         }

//         const [total, getData] = await Promise.all([
//             models.m_driver_absen.findAll({ ...options.result }),
//             models.m_driver_absen.findAll({ ...options.pagination, ...options.result })
//         ])

//         if (getData) {
//             const currentPage = Number(req.query.page) || 1; // Halaman saat ini
//             const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
//             const startIndex = (currentPage - 1) * itemsPerPage + 1;

//             const result = await Promise.all(getData.map(async (item, index) => {

//                 const getDataIn = await models.m_driver_absen.findOne(
//                     {
//                         where: {
//                             id_driver: item.id_driver,
//                             absen: 'in',
//                             ...(startDate && endDate
//                                 ? {
//                                     [Op.and]: Sequelize.where(
//                                         Sequelize.fn('Date', Sequelize.col('date_absensi')),
//                                         {
//                                             [Op.between]: [startDate, endDate]
//                                         })
//                                 }
//                                 : {}),
//                         }
//                     }
//                 )
//                 const getDataOut = await models.m_driver_absen.findOne(
//                     {
//                         where: {
//                             id_driver: item.id_driver,
//                             absen: 'out',

//                             ...(startDate && endDate
//                                 ? {
//                                     [Op.and]: Sequelize.where(
//                                         Sequelize.fn('Date', Sequelize.col('date_absensi')),
//                                         {
//                                             [Op.between]: [startDate, endDate]
//                                         })
//                                 }
//                                 : {}),

//                         }
//                     }
//                 )
//                 return {
//                     no: startIndex + index,
//                     id_driver: item.m_driver.id,
//                     name: item.m_driver.nama,
//                     divisi: item.m_driver.divisi,
//                     no_telp: item.m_driver.no_telp,
//                     id_bu_brench: item.m_driver.id_bu_brench,
//                     cabang: item.m_bu_brench.name_bu_brench,
//                     dateIn: getDataIn != null ? getDataIn.date_absensi : "-",
//                     timeIn: getDataIn != null ? core.moment(getDataIn.date_added).format('HH:mm:ss') : "-",
//                     lonIn: getDataIn != null ? getDataIn.lon : "-",
//                     latIn: getDataIn != null ? getDataIn.lat : "-",
//                     dateOut: getDataOut != null ? getDataOut.date_absensi : "-",
//                     timeOut: getDataOut != null ? core.moment(getDataOut.date_added).format('HH:mm:ss') : "-",
//                     lonOut: getDataOut != null ? getDataOut.lon : "-",
//                     latOut: getDataOut != null ? getDataOut.lat : "-",

//                     // data: item

//                 }

//             }))
//             output = {
//                 status: {
//                     code: 200,
//                     message: 'Succes Get Data'
//                 },
//                 data: {

//                     totalData: total.length,
//                     totalPage: Math.ceil(total.length / req.query.limit),
//                     limit: Number(req.query.limit),
//                     currentPage: Number(req.query.page),
//                     canLoadMore: Math.ceil(total.length / req.query.limit) <= Number(req.query.page) ? false : true,
//                     order: result

//                 }
//             }
//         }

//         // }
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
// exports.getDataAbsenAll = async (req, res) => {
//     try {
//         models.m_driver_absen.belongsTo(models.m_driver, { targetKey: 'id', foreignKey: 'id_driver', });
//         models.m_driver_absen.belongsTo(models.m_bu_brench, { targetKey: 'id_bu_brench', foreignKey: 'id_bu_brench', });
//         // Tentukan parameter filter
//         const startDate = req.query.startDate;
//         const endDate = req.query.endDate;
//         // const idDriver = req.query.id_driver ;

//         // Query menggunakan Sequelize
//         const currentPage = Number(req.query.page) || 1; // Halaman saat ini
//         const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
//         const startIndex = (currentPage - 1) * itemsPerPage + 1;

//         const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

//         const options = {
//             pagination: {
//                 limit: limit,
//                 offset: offset,
//             },
//             result: {
//                 // group: ['date_absensi'],
//                 include: [
//                     {
//                         model: models.m_driver,
//                         attributes: ['id', 'nama', 'divisi', 'no_telp', 'id_bu_brench']
//                     },
//                     {
//                         model: models.m_bu_brench,
//                         attributes: ['name_bu_brench']
//                     }
//                 ],
//                 attributes: [
//                     'id_driver',
//                     'date_absensi',
//                     // 'date_absensi',
//                     // 'date_absensi',
//                     [Sequelize.fn('MAX', Sequelize.literal("CASE WHEN absen = 'in' THEN date_added ELSE NULL END")), 'date_in'],
//                     [Sequelize.fn('MAX', Sequelize.literal("CASE WHEN absen = 'out' THEN date_added ELSE NULL END")), 'date_out'],
//                     [Sequelize.fn('MAX', Sequelize.literal("CASE WHEN `m_driver_absen`.`absen` = 'in' THEN `m_driver_absen`.`lat` ELSE NULL END")), 'lat_in'],
//                     [Sequelize.fn('MAX', Sequelize.literal("CASE WHEN `m_driver_absen`.`absen` = 'out' THEN `m_driver_absen`.`lat` ELSE NULL END")), 'lat_out'],
//                     [Sequelize.fn('MAX', Sequelize.literal("CASE WHEN `m_driver_absen`.`absen` = 'in' THEN `m_driver_absen`.`lon` ELSE NULL END")), 'lon_in'],
//                     [Sequelize.fn('MAX', Sequelize.literal("CASE WHEN `m_driver_absen`.`absen` = 'out' THEN `m_driver_absen`.`lon` ELSE NULL END")), 'lon_out']
//                 ],
//                 where: {
//                     date_absensi: {
//                         [Op.between]: [startDate, endDate]
//                     },
//                     ...req.query.id_driver ? {
//                         id_driver: req.query.id_driver,
//                     } : {},
//                     ...req.query.id_bu_brench ? {
//                         id_bu_brench: req.query.id_bu_brench,
//                     } : {},
//                 },
//                 group: ['id_driver', 'date_absensi'],
//                 order: [
//                     ['date_absensi', 'ASC']
//                 ]
//             }

//         }

//         const [total, driverAbsenData] = await Promise.all([
//             models.m_driver_absen.findAll({ ...options.result }),
//             models.m_driver_absen.findAll({ ...options.pagination, ...options.result })
//         ])

//         res.status(200).json({
//             status: {
//                 code: 200,
//                 message: 'Success Get Data'
//             },
//             data: {

//                 totalData: total.length,
//                 totalPage: Math.ceil(total.length / req.query.limit),
//                 limit: Number(req.query.limit),
//                 currentPage: Number(req.query.page),
//                 canLoadMore: Math.ceil(total.length / req.query.limit) <= Number(req.query.page) ? false : true,
//                 order: driverAbsenData.map((item, index) => {
//                     return {
//                         no: index + 1,
//                         id_driver: item.m_driver.id,
//                         name: item.m_driver.nama,
//                         divisi: item.m_driver.divisi,
//                         no_telp: item.m_driver.no_telp,
//                         id_bu_brench: item.m_driver.id_bu_brench,
//                         cabang: item.m_bu_brench.name_bu_brench,
//                         dateIn: item.dataValues.date_in ? item.dataValues.date_in.toISOString().split('T')[0] : "-",
//                         timeIn: item.dataValues.date_in ? new Date(item.dataValues.date_in).toTimeString().split(' ')[0] : "-",
//                         dateOut: item.dataValues.date_out ? item.dataValues.date_out.toISOString().split('T')[0] : "-",
//                         timeOut: item.dataValues.date_out ? new Date(item.dataValues.date_out).toTimeString().split(' ')[0] : "-",
//                         latIn: item.dataValues.lat_in || "-",
//                         lonIn: item.dataValues.lon_in || "-",
//                         latOut: item.dataValues.lat_out || "-",
//                         lonOut: item.dataValues.lon_out || "-",

//                         // lonIn: getDataIn != null ? getDataIn.lon : "-",
//                         // latIn: getDataIn != null ? getDataIn.lat : "-",

//                         // dateIn: getDataIn != null ? getDataIn.date_absensi : "-",
//                         // timeIn: getDataIn != null ? core.moment(getDataIn.date_added).format('HH:mm:ss') : "-",
//                         // lonIn: getDataIn != null ? getDataIn.lon : "-",
//                         // latIn: getDataIn != null ? getDataIn.lat : "-",
//                         // dateOut: getDataOut != null ? getDataOut.date_absensi : "-",
//                         // timeOut: getDataOut != null ? core.moment(getDataOut.date_added).format('HH:mm:ss') : "-",
//                         // lonOut: getDataOut != null ? getDataOut.lon : "-",
//                         // latOut: getDataOut != null ? getDataOut.lat : "-",

//                     }
//                 })
//             }

//         });
//     } catch (error) {
//         res.status(500).json({
//             status: {
//                 code: 500,
//                 message: error.message
//             }
//         });
//     }
// };
exports.findDriverAbsenGaji = async (req, res) => {
    try {
        models.m_driver_absen.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });
        models.m_driver_absen.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });

        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        const currentDate = new Date();

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const startDate = req.query.startDate;
        const endDate = req.query.endDate;

        const options = {
            pagination: {
                limit: limit,
                offset: offset,
            },
            result: {
                // group: ['date_absensi'],
                include: [
                    {
                        model: models.m_driver,
                        attributes: [
                            "id",
                            "nama",
                            "divisi",
                            "no_telp",
                            "id_bu_brench",
                            "divisi",
                        ],
                    },
                    {
                        model: models.m_bu_brench,
                        attributes: ["name_bu_brench"],
                    },
                ],
                attributes: [
                    "id_driver",
                    "date_absensi",
                    // 'date_absensi',
                    // 'date_absensi',
                    [
                        Sequelize.fn(
                            "MAX",
                            Sequelize.literal(
                                "CASE WHEN absen = 'in' THEN date_added ELSE NULL END"
                            )
                        ),
                        "date_in",
                    ],
                    [
                        Sequelize.fn(
                            "MAX",
                            Sequelize.literal(
                                "CASE WHEN absen = 'out' THEN date_added ELSE NULL END"
                            )
                        ),
                        "date_out",
                    ],
                    [
                        Sequelize.fn(
                            "MAX",
                            Sequelize.literal(
                                "CASE WHEN `m_driver_absen`.`absen` = 'in' THEN `m_driver_absen`.`lat` ELSE NULL END"
                            )
                        ),
                        "lat_in",
                    ],
                    [
                        Sequelize.fn(
                            "MAX",
                            Sequelize.literal(
                                "CASE WHEN `m_driver_absen`.`absen` = 'out' THEN `m_driver_absen`.`lat` ELSE NULL END"
                            )
                        ),
                        "lat_out",
                    ],
                    [
                        Sequelize.fn(
                            "MAX",
                            Sequelize.literal(
                                "CASE WHEN `m_driver_absen`.`absen` = 'in' THEN `m_driver_absen`.`lon` ELSE NULL END"
                            )
                        ),
                        "lon_in",
                    ],
                    [
                        Sequelize.fn(
                            "MAX",
                            Sequelize.literal(
                                "CASE WHEN `m_driver_absen`.`absen` = 'out' THEN `m_driver_absen`.`lon` ELSE NULL END"
                            )
                        ),
                        "lon_out",
                    ],
                ],
                where: {
                    date_absensi: {
                        [Op.between]: [startDate, endDate],
                    },
                    ...(req.query.id_driver
                        ? {
                              id_driver: req.query.id_driver,
                          }
                        : {}),
                    ...(req.query.id_bu_brench
                        ? {
                              id_bu_brench: req.query.id_bu_brench,
                          }
                        : {}),
                },
                group: ["id_driver", "date_absensi"],
                order: [["date_absensi", "ASC"]],
            },
        };

        const [total, driverAbsenData] = await Promise.all([
            models.m_driver_absen.findAll({ ...options.result }),
            models.m_driver_absen.findAll({ ...options.pagination, ...options.result }),
        ]);

        if (driverAbsenData) {
            const currentPage = Number(req.query.page) || 1; // Halaman saat ini
            const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
            const startIndex = (currentPage - 1) * itemsPerPage + 1;

            const result = await Promise.all(
                driverAbsenData.map(async (item, index) => {
                    const getDataGaji = await models.master_gaji_race.findOne({
                        where: {
                            Jabatan: item.m_driver.divisi,
                            id_bu_brench: item.m_driver.id_bu_brench,
                        },
                    });
                    const getTotalHari = await models.m_driver_absen.findAll({
                        where: {
                            id_driver: item.id_driver,
                            absen: "in",
                            ...(startDate && endDate
                                ? {
                                      [Op.and]: Sequelize.where(
                                          Sequelize.fn(
                                              "Date",
                                              Sequelize.col("date_absensi")
                                          ),
                                          {
                                              [Op.between]: [startDate, endDate],
                                          }
                                      ),
                                  }
                                : {}),
                        },
                    });

                    return {
                        no: startIndex + index,
                        id_bu_brench: item.m_driver.id_bu_brench,
                        id_driver: item.m_driver.id,
                        cabang: item.m_bu_brench.name_bu_brench,
                        nik: item.m_driver.nik,
                        name: item.m_driver.nama,
                        divisi: item.m_driver.divisi,
                        no_telp: item.m_driver.no_telp,
                        totalHari: getTotalHari.length,
                        gajiHarian: getDataGaji == null ? 0 : getDataGaji.gaji,
                        totalGaji: Number(
                            getDataGaji == null
                                ? 0 * getTotalHari.length
                                : getDataGaji.gaji * getTotalHari.length
                        ),
                        namaBank:
                            item.m_driver.rekening_bank == null
                                ? "-"
                                : item.m_driver.rekening_bank,
                        nomorRekening:
                            item.m_driver.rekening_norek == null
                                ? "-"
                                : item.m_driver.rekening_norek,

                        // dateIn: getDataIn != null ? getDataIn.date_absensi : "-",
                        // timeIn: getDataIn != null ? core.moment(getDataIn.date_added).format('HH:mm:ss') : "-",
                        // lonIn: getDataIn != null ? getDataIn.lon : "-",
                        // latIn: getDataIn != null ? getDataIn.lat : "-",
                        // dateOut: getDataOut != null ? getDataOut.date_absensi : "-",
                        // timeOut: getDataOut != null ? core.moment(getDataOut.date_added).format('HH:mm:ss') : "-",
                        // lonOut: getDataOut != null ? getDataOut.lon : "-",
                        // latOut: getDataOut != null ? getDataOut.lat : "-",
                        // data: getDataGaji

                        // data: item
                    };
                })
            );
            output = {
                status: {
                    code: 200,
                    message: "Succes Get Data",
                },
                data: {
                    totalData: total.length,
                    totalPage: Math.ceil(total.length / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    canLoadMore:
                        Math.ceil(total.length / req.query.limit) <=
                        Number(req.query.page)
                            ? false
                            : true,
                    order: result,
                },
            };
        }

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

exports.DriverGajiAndSale = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getDriver = await models.m_driver_absen_harian.findAndCountAll({
                where: {
                    date_absensi: {
                        [Op.between]: [req.query.startDate, req.query.endDate],
                    },
                },
            });
            if (getDriver.rows) {
                const result = await Promise.all(
                    getDriver.rows.map(async (i) => {
                        const getDetail = await models.m_driver_absen.findAll({
                            where: {
                                id_driver: i.id_driver,
                                date_absensi: {
                                    [Op.between]: [
                                        req.query.startDate,
                                        req.query.endDate,
                                    ],
                                },
                                absen: "in",
                            },
                        });
                        return {
                            driver: i.driver,
                            detail: getDetail,
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "succes get data",
                    },
                    data: result,
                };
            }
        }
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

exports.getDataAbsenAll = async (req, res) => {
    try {
        models.m_driver_absen_harian.hasMany(models.m_driver_absen, {
            targetKey: "id_absen_harian",
            foreignKey: "id_absen_harian",
        });
        models.m_driver_absen.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });
        models.m_driver_absen_harian.belongsTo(models.users, {
            targetKey: "id",
            foreignKey: "approver_user",
        });
        models.m_driver_absen_harian.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });
        models.m_driver.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });

        // Tentukan parameter filter
        const startDate = req.query.startDate;
        const endDate = req.query.endDate;

        const currentPage = Number(req.query.page) || 1; // Halaman saat ini
        const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        // Query untuk menghitung total data tanpa pengelompokan
        const total = await models.m_driver_absen_harian.count({
            where: {
                date_absensi: {
                    [Op.between]: [startDate, endDate],
                },
                ...(req.query.id_driver
                    ? {
                          id_driver: req.query.id_driver,
                      }
                    : {}),
                // ...req.query.id_bu_brench ? {
                //     '$m_driver_absens.id_bu_brench$': req.query.id_bu_brench,
                // } : {},
            },
            include: [
                {
                    model: models.m_driver_absen,
                    required: false,
                },
                {
                    model: models.m_driver,
                    required: true,
                    attributes: [
                        "id",
                        "nama",
                        "divisi",
                        "no_telp",
                        "id_bu_brench",
                        "nik",
                    ],
                    include: [
                        {
                            model: models.m_bu_brench,
                            attributes: ["name_bu_brench"],
                            // required: true,
                            where: {
                                ...(req.query.id_bu_brench
                                    ? {
                                          id_bu_brench: req.query.id_bu_brench,
                                      }
                                    : {}),
                            },
                        },
                    ],
                },
            ],
        });

        // Query untuk mengambil data dengan pagination
        const driverAbsenData = await models.m_driver_absen_harian.findAll({
            limit: limit,
            offset: offset,
            include: [
                {
                    model: models.m_driver_absen,
                    required: false,
                    include: [
                        {
                            model: models.m_bu_brench,
                            attributes: ["name_bu_brench"],
                            required: false,
                        },
                    ],
                },
                {
                    model: models.m_driver,
                    required: true,
                    attributes: [
                        "id",
                        "nama",
                        "divisi",
                        "no_telp",
                        "id_bu_brench",
                        "nik",
                    ],
                    include: [
                        {
                            model: models.m_bu_brench,
                            attributes: ["name_bu_brench"],
                            // required: true,
                            where: {
                                ...(req.query.id_bu_brench
                                    ? {
                                          id_bu_brench: req.query.id_bu_brench,
                                      }
                                    : {}),
                            },
                        },
                    ],
                },
                {
                    model: models.users,
                    attributes: ["id", "username"],
                },
            ],
            where: {
                date_absensi: {
                    [Op.between]: [startDate, endDate],
                },
                ...(req.query.id_driver
                    ? {
                          id_driver: req.query.id_driver,
                      }
                    : {}),
            },
            // group: ['m_driver.id', 'date_absensi'],
            // order: [['date_absensi', 'ASC']]
        });

        res.status(200).json({
            status: {
                code: 200,
                message: "Success Get Data",
            },
            data: {
                totalData: total, // Sesuaikan dengan jumlah total sebenarnya
                totalPage: Math.ceil(total / itemsPerPage),
                limit: itemsPerPage,
                currentPage: currentPage,
                canLoadMore: Math.ceil(total / itemsPerPage) > currentPage,
                order: await Promise.all(
                    driverAbsenData.map(async (item, index) => {
                        const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                        const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                        const startIndex = (currentPage - 1) * itemsPerPage + 1;
                        const getDo = await models.m_sm.findAll({
                            where: {
                                id_driver: item.id_driver,
                                [Op.and]: Sequelize.where(
                                    Sequelize.fn("DATE", Sequelize.col("tgl_muat")),
                                    item.date_absensi
                                ),
                                msm: {
                                    [Op.like]: `%${"21-SJ-"}%`,
                                },
                            },
                        });

                        const absenIn = item.m_driver_absens
                            ? item.m_driver_absens.filter((absen) => absen.absen === "in")
                            : [];
                        const absenOut = item.m_driver_absens
                            ? item.m_driver_absens.filter(
                                  (absen) => absen.absen === "out"
                              )
                            : [];

                        const approvedDate =
                            new Date(item.approved_date).toISOString().split("T")[0] +
                            " " +
                            new Date(item.approved_date).toTimeString().split(" ")[0];
                        return {
                            no: index + startIndex,
                            id: item.id_absen_harian,
                            id_detail_absen: item.m_driver_absens?.[0]?.id_absen || null,
                            id_driver: item.m_driver.id,
                            nik: item.m_driver.nik,
                            name: item.m_driver.nama,
                            penjualan: item.sale,
                            divisi: item.m_driver_absens?.[0]?.divisi || null,
                            no_telp: item.m_driver.no_telp,
                            id_bu_brench: item.m_driver.id_bu_brench,
                            cabang: item.m_driver.m_bu_brench?.name_bu_brench || null,

                            isLembur: item.is_lembur,
                            jenis_absen: absenIn?.[0]?.jenis_absen || "-",
                            dateIn: absenIn?.[0]?.date_absensi || null,
                            timeIn: absenIn?.[0]?.date_added
                                ? core.moment(absenIn[0].date_added).format("HH:mm:ss")
                                : null,
                            dateOut: absenOut?.[0]?.date_absensi || "-",
                            timeOut: absenOut?.[0]?.date_added
                                ? core.moment(absenOut[0].date_added).format("HH:mm:ss")
                                : "-",
                            latIn: absenIn?.[0]?.lat || null,
                            lonIn: absenIn?.[0]?.lon || null,
                            latOut: absenOut?.[0]?.lat || "-",
                            lonOut: absenOut?.[0]?.lon || "-",
                            approvedAbsenAdmin: item.user?.username || "-",
                            aprovedAbsenDate:
                                approvedDate === "1970-01-01 07:00:00" ||
                                approvedDate === "0000-00-00 00:00:00"
                                    ? "-"
                                    : approvedDate,
                            count_sm: getDo.length,
                        };
                    })
                ),
            },
        });
    } catch (error) {
        res.status(500).json({
            status: {
                code: 500,
                message: error.message,
            },
        });
    }
};

exports.offLembur = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const addPenjualan = await models.m_driver_absen_harian.update(
                {
                    is_lembur: 0,
                },
                {
                    where: {
                        id_absen_harian: req.body.id,
                    },
                }
            );
            if (addPenjualan) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Set lembur",
                    },
                };
            }
        }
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
exports.addLembur = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const addPenjualan = await models.m_driver_absen_harian.update(
                {
                    is_lembur: 1,
                },
                {
                    where: {
                        id_absen_harian: req.body.id,
                    },
                }
            );
            if (addPenjualan) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Set lembur",
                    },
                };
            }
        }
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
exports.addPenjualanDriver = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const addPenjualan = await models.m_driver_absen_harian.update(
                {
                    sale: req.body.sale,
                },
                {
                    where: {
                        id_absen_harian: req.body.id,
                    },
                }
            );
            if (addPenjualan) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Set Penjualan",
                    },
                };
            }
        }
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

exports.approveAbsenDriver = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const approveAbsen = await models.m_driver_absen_harian.update(
                {
                    approver_user: req.user.id,
                    approved_date: Date.now(),
                },
                {
                    where: {
                        id_absen_harian: req.body.id,
                    },
                }
            );
            if (approveAbsen) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Approve Absen",
                    },
                };
            }
        }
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

// exports.getDataAbsenPivoteX = async (req, res) => {
//     try {

//         models.m_driver.hasMany(models.m_driver_absen_harian, { targetKey: 'id_driver', foreignKey: 'id', });
//         models.m_driver_absen_harian.hasMany(models.m_driver_absen, { targetKey: 'id_absen_harian', foreignKey: 'id_absen_harian', });
//         // models.m_driver_absen.belongsTo(models.m_bu_brench, { targetKey: 'id_bu_brench', foreignKey: 'id_bu_brench', });
//         // models.m_driver_absen.belongsTo(models.m_bu_brench, { targetKey: 'id_bu_brench', foreignKey: 'id_bu_brench', });
//         // models.m_driver_absen_harian.belongsTo(models.m_sm, { targetKey: 'id_driver', foreignKey: 'id_driver', });

//         // Ambil parameter dari query
//         const { startDate, endDate, idBuBrench } = req.query;

//         // Validasi parameter yang diperlukan
//         if (!startDate || !endDate || !idBuBrench) {
//             return res.status(400).json({ message: "Parameter yang diperlukan tidak lengkap." });
//         }

//         // Buat rentang tanggal
//         const dateRange = [];
//         let currentDate = new Date(startDate);
//         const lastDate = new Date(endDate);

//         while (currentDate <= lastDate) {
//             dateRange.push(currentDate.toISOString().split('T')[0]);
//             currentDate.setDate(currentDate.getDate() + 1);
//         }

//         // Buat atribut dinamis untuk query berdasarkan tanggal
//         const dateAttributes = dateRange.reduce((acc, date) => {
//             acc[date] = Sequelize.literal(`MAX(CASE WHEN m_driver_absen_harian.date_absensi = '${date}' THEN 1 ELSE 0 END)`);
//             // acc[`m_sm_${date}`] = Sequelize.literal(`COALESCE(SUM(CASE WHEN m_sm.msm = '${date}' THEN 1 ELSE 0 END), 0)`);
//             return acc;
//         }, {});

//         // Lakukan query dengan Sequelize
//         const driverData = await models.m_driver.findAll({
//             attributes: [
//                 'nama',  // Ambil nama driver
//                 ...Object.keys(dateAttributes).map(date => [dateAttributes[date], date]),
//                 [Sequelize.fn('COUNT', Sequelize.col('m_driver_absen_harian.date_absensi')), 'JML_HADIR'],
//                 // ...Object.keys(dateAttributes).map(date => [dateAttributes[`m_sm_${date}`], `JML_SM_${date}`]),
//             ],
//             include: [
//                 {
//                     model: models.m_driver_absen_harian,
//                     attributes: [],
//                     where: {
//                         date_absensi: {
//                             [Op.between]: [startDate, endDate]
//                         }
//                     },
//                     include: [
//                         // {
//                         //     model: models.m_sm,
//                         //     attributes: [],
//                         //     where: {
//                         //         tgl_muat: {
//                         //             [Op.between]: [startDate, endDate]
//                         //         }
//                         //     }
//                         // },
//                         {
//                             model: models.m_driver_absen,
//                             attributes: [],
//                             where: {
//                                 id_bu_brench: idBuBrench
//                             }
//                         }
//                     ]
//                 }
//             ],
//             group: ['m_driver.id', 'm_driver.nama'],  // Group by id dan nama driver
//             order: [['nama', 'ASC']]  // Urutkan berdasarkan nama driver
//         });

//         // Kirim hasil ke klien
//         res.status(200).json(driverData);
//     } catch (error) {
//         console.error("Terjadi kesalahan:", error); // Log kesalahan yang rinci
//         res.status(500).json({ message: 'Kesalahan server', error: error.message || error.toString() });
//     }
// };

exports.getDataAbsenPivoteX = async (req, res) => {
    try {
        // Define associations
        models.m_driver.belongsTo(models.m_driver_absen_harian, {
            targetKey: "id_driver",
            foreignKey: "id",
        });
        models.m_driver.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });

        models.m_driver_absen_harian.belongsTo(models.m_driver_absen, {
            targetKey: "id_absen_harian",
            foreignKey: "id_absen_harian",
        });
        models.m_driver_absen.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });
        models.m_driver_absen_harian.belongsTo(models.users, {
            targetKey: "id",
            foreignKey: "approver_user",
        });
        models.m_driver_absen_harian.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });

        // Extract parameters from the query
        const { startDate, endDate, idBuBrench } = req.query;

        // Validate required parameters
        if (!startDate || !endDate || !idBuBrench) {
            return res.status(400).json({ message: "Missing required parameters." });
        }

        // Create a date range array
        const dateRange = [];
        let currentDate = new Date(startDate);
        const lastDate = new Date(endDate);

        while (currentDate <= lastDate) {
            dateRange.push(currentDate.toISOString().split("T")[0]);
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Fetch data from the database using Sequelize
        const driverData = await models.m_driver.findAll({
            attributes: [
                "nama",
                "id",
                "divisi",
                "nik",
                ...dateRange.map((date) => [
                    Sequelize.literal(
                        `MAX(CASE WHEN m_driver_absen_harian.date_absensi = '${date}' THEN 1 ELSE NULL END)`
                    ),
                    date,
                ]),
            ],
            include: [
                {
                    model: models.m_bu_brench,
                    attributes: ["name_bu_brench", "code_bu_brench"],
                },
                {
                    model: models.m_driver_absen_harian,
                    attributes: [],
                    where: {
                        date_absensi: {
                            [Op.between]: [startDate, endDate],
                        },
                    },
                    include: [
                        {
                            model: models.m_driver_absen,
                            attributes: [],
                            where: {
                                id_bu_brench: idBuBrench,
                            },
                        },
                    ],
                },
            ],
            group: [
                "m_driver.id",
                "m_driver.nama",
                "m_bu_brench.name_bu_brench",
                "m_bu_brench.code_bu_brench",
            ],
            order: [["nama", "ASC"]],
        });

        // Fetch count of m_sm entries per day
        const driverIds = driverData.map((driver) => driver.id);

        // Fetch count of m_sm entries per driver and per day
        const smCounts = await models.m_sm.findAll({
            attributes: [
                "id_driver",
                [Sequelize.fn("DATE", Sequelize.col("tgl_muat")), "date"],
                [Sequelize.fn("COUNT", Sequelize.col("msm")), "count"],
            ],
            where: {
                id_driver: {
                    [Op.in]: driverIds,
                },
                tgl_muat: {
                    [Op.between]: [startDate, endDate],
                },
                msm: {
                    [Op.like]: `%${"21-SJ-24-"}%`,
                },
            },
            group: ["id_driver", "date"],
            raw: true,
        });

        // Create a nested dictionary for quick lookup: { driverId: { date: count } }
        const smCountByDriver = smCounts.reduce((acc, { id_driver, date, count }) => {
            if (!acc[id_driver]) {
                acc[id_driver] = {};
            }
            acc[id_driver][date] = parseInt(count, 10);
            return acc;
        }, {});

        // Process the result and add numbering
        const result = driverData.map((item, index) => {
            const smData = dateRange.reduce((acc, date) => {
                // Check for attendance data first
                const attendance = item.dataValues[date];
                if (attendance === null) {
                    acc[date] = null; // No attendance
                } else {
                    acc[date] = smCountByDriver[item.id]?.[date] || 0; // Attendance but no m_sm data or with m_sm count
                }
                return acc;
            }, {});

            // Calculate JML_HADIR (number of days with attendance) and JML_SM (total sm count)
            const JML_HADIR = Object.values(smData).filter((val) => val !== null).length;
            const JML_SM = Object.values(smData).reduce(
                (sum, count) => sum + (count || 0),
                0
            );

            return {
                nomor: index + 1,
                idDriver: item.id,
                nama: item.nama,
                divisi: item.divisi,
                nik: item.nik,
                cabang: item.m_bu_brench.name_bu_brench, // Display branch name
                codecabang: item.m_bu_brench.code_bu_brench, // Display branch code
                JML_HADIR, // Total days of attendance
                JML_SM, // Total sm count
                ...smData, // Include count of m_sm per day or null if no attendance
            };
        });

        // Respond with the results
        res.status(200).json({
            dateRange: dateRange,
            result: result,
        });
    } catch (error) {
        console.error("Error occurred:", error); // Log the detailed error
        res.status(500).json({
            message: "Server error",
            error: error.message || error.toString(),
        });
    }
};

exports.getDataAbsenPivot = async (req, res) => {
    try {
        // Set up associations
        models.m_driver_absen_harian.hasMany(models.m_driver_absen, {
            targetKey: "id_absen_harian",
            foreignKey: "id_absen_harian",
        });
        models.m_driver_absen.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });
        models.m_driver_absen_harian.belongsTo(models.users, {
            targetKey: "id",
            foreignKey: "approver_user",
        });
        models.m_driver_absen_harian.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });

        // Filter parameters
        const startDate = req.query.startDate;
        const endDate = req.query.endDate;

        // Pagination
        const currentPage = Number(req.query.page) || 1;
        const itemsPerPage = Number(req.query.limit) || 10;
        const { limit, offset } = core.getPagination(itemsPerPage, currentPage);

        // Options for Sequelize query
        const options = {
            include: [
                {
                    model: models.m_driver_absen,
                    required: false,
                    include: [
                        {
                            model: models.m_bu_brench,
                            attributes: ["name_bu_brench"],
                            where: req.query.id_bu_brench
                                ? {
                                      id_bu_brench: req.query.id_bu_brench,
                                  }
                                : {},
                        },
                    ],
                },
                {
                    model: models.m_driver,
                    attributes: ["id", "nama", "divisi", "no_telp", "id_bu_brench"],
                },
                {
                    model: models.users,
                    attributes: ["id", "username"],
                },
            ],
            where: {
                date_absensi: {
                    [Op.between]: [startDate, endDate],
                },
            },
            group: ["id_driver", "date_absensi"],
            order: [["date_absensi", "ASC"]],
            limit: limit,
            offset: offset,
        };

        // Generate date range array
        const generateDateRange = (start, end) => {
            const startDate = new Date(start);
            const endDate = new Date(end);
            const dates = [];

            while (startDate <= endDate) {
                dates.push(startDate.toISOString().split("T")[0]);
                startDate.setDate(startDate.getDate() + 1);
            }

            return dates;
        };

        const dateRange = generateDateRange(startDate, endDate);

        // Fetch data
        const driverAbsenData = await models.m_driver_absen_harian.findAll(options);

        // Build output
        if (driverAbsenData.length > 0) {
            const output = {
                status: {
                    code: 200,
                    message: "Success get data",
                },
                data: driverAbsenData.map((item) => {
                    const tanggal = dateRange.reduce((acc, date) => {
                        acc[date] = 0;
                        return acc;
                    }, {});

                    // Ensure date format is consistent
                    const date = item.date_absensi.split("T")[0];
                    if (tanggal[date] !== undefined) {
                        tanggal[date] = 1;
                    }

                    return {
                        nama: item ? item.driver : "Unknown",
                        tanggal: tanggal,
                        dataterbaca: date,
                        date: driverAbsenData.map((i) => i.date_absensi),
                    };
                }),
            };

            res.status(200).send(output);
        } else {
            res.status(404).json({
                status: {
                    code: 404,
                    message: "No data found",
                },
            });
        }
    } catch (error) {
        res.status(500).json({
            status: {
                code: 500,
                message: error.message,
            },
        });
    }
};

//mobile
exports.absenOut = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getAbsenHarian = await models.m_driver_absen_harian.findOne({
                where: {
                    id_driver: req.user.id,
                    date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                },
            });

            const absenIn = await models.m_driver_absen.create({
                id_absen_harian: getAbsenHarian.id_absen_harian,
                id_driver: req.user.id,
                no_hp: req.body.no_hp,
                absen: "out",
                lon: req.body.lon,
                lat: req.body.lat,
                id_bu_brench: req.user.id_bu_brench,
                divisi: req.body.divisi,
                jenis_absen: req.body.jenis_absen,
                date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
            });
            if (absenIn) {
                output = {
                    status: {
                        code: 200,
                        message: "Sukses Absen Out",
                    },
                };
            }
        }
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
// exports.absenIn = async (req, res) => {
//     try {
//         const getUser = await models.m_driver.findOne({
//             where: {
//                 id: req.user.id,
//             },
//         });
//         if (getUser) {
//             const setAbsen = await models.m_driver_absen_harian.create({
//                 id_driver: req.user.id,
//                 driver: getUser.nama,
//                 sale: 0,
//                 approver_user: 0,
//                 approved_date: 0,
//                 is_lembur: 0,
//                 date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
//             });
//             if (setAbsen) {
//                 const absenIn = await models.m_driver_absen.create({
//                     id_driver: req.user.id,
//                     id_absen_harian: setAbsen.id_absen_harian,
//                     no_hp: req.body.no_hp,
//                     absen: "in",
//                     lon: req.body.lon,
//                     lat: req.body.lat,
//                     id_bu_brench: req.user.id_bu_brench,
//                     divisi: req.body.divisi,
//                     jenis_absen: req.body.jenis_absen,
//                     date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
//                 });
//                 if (absenIn) {
//                     output = {
//                         status: {
//                             code: 200,
//                             message: "Sukses Absen In",
//                         },
//                     };
//                 }
//             }
//         }
//     } catch (error) {
//         output = {
//             status: {
//                 code: 500,
//                 message: error.message,
//             },
//         };
//     }

//     const errorsFromMiddleware = await customErrorMiddleware(req);

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output);
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
//     }
// };

exports.absenIn = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const setAbsen = await models.m_driver_absen_harian.create({
                id_driver: req.user.id,
                driver: getUser.nama,
                sale: 0,
                approver_user: 0,
                approved_date: 0,
                is_lembur: 0,
                date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
            });

            if (setAbsen) {
                const absenIn = await models.m_driver_absen.create({
                    id_driver: req.user.id,
                    id_absen_harian: setAbsen.id_absen_harian,
                    no_hp: req.body.no_hp,
                    absen: "in",
                    lon: req.body.lon,
                    lat: req.body.lat,
                    id_bu_brench: req.user.id_bu_brench,
                    divisi: req.body.divisi,
                    jenis_absen: req.body.jenis_absen,
                    date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                    memo: req.body.memo || null,
                });

                if (absenIn) {
                    output = {
                        status: {
                            code: 200,
                            message: "Sukses Absen In",
                        },
                    };
                }
            }
        }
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


exports.checkDataAbasen = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });
        const getDate = core.moment(Date.now()).format("YYYY-MM-DD");
        if (getUser) {
            const getDataIn = await models.m_driver_absen.findOne({
                where: {
                    id_driver: req.user.id,
                    absen: "in",
                    date_absensi: getDate,
                },
            });
            const getDataOut = await models.m_driver_absen.findOne({
                where: {
                    id_driver: req.user.id,
                    absen: "out",
                    date_absensi: getDate,
                },
            });

            const result = {
                driver: getUser.nama,
                dateIn: getDataIn != null ? getDataIn.date_absensi : "-",
                timeIn:
                    getDataIn != null
                        ? core.moment(getDataIn.date_added).format("HH:mm:ss")
                        : "-",
                lonIn: getDataIn != null ? getDataIn.lon : "-",
                latIn: getDataIn != null ? getDataIn.lat : "-",
                dateOut: getDataOut != null ? getDataOut.date_absensi : "-",
                timeOut:
                    getDataOut != null
                        ? core.moment(getDataOut.date_added).format("HH:mm:ss")
                        : "-",
                lonOut: getDataOut != null ? getDataOut.lon : "-",
                latOut: getDataOut != null ? getDataOut.lat : "-",
            };
            if (result) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    result,
                };
            }
        }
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
exports.getSelectAbsen = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const jabatan = [
                {
                    divisi: "Driver",
                },
                {
                    divisi: "Helper",
                },
                {
                    divisi: "Admin",
                },
                {
                    divisi: "Motoris",
                },
            ];

            const jenisAbsen = [
                {
                    jenis: "kantor",
                },
                {
                    jenis: "lapangan",
                },
            ];
            output = {
                status: {
                    code: 200,
                    message: "Succces Get Data",
                },
                jabatan: jabatan,
                jenisabsen: jenisAbsen,
            };
        }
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
exports.getPointAbsen = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getPoint = await models.m_driver_absen_location.findAll({
                where: {
                    is_deleted: 0,
                },
            });
            if (getPoint) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: getPoint.map((i) => {
                        return {
                            id: i.id_location,
                            lon: parseFloat(i.longitude),
                            lat: parseFloat(i.latitude),
                        };
                    }),
                };
            }
        }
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

exports.filterDriverAbsen = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getDriver = await models.m_driver.findAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getDriver) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    driver: getDriver.map((i) => {
                        return {
                            id: i.id,
                            driver: i.nama,
                            id_bu_brench: i.id_bu_brench,
                            no_hp: i.no_telp,
                        };
                    }),
                    jabatan: [
                        {
                            divisi: "Driver",
                        },
                        {
                            divisi: "Helper",
                        },
                        {
                            divisi: "Admin",
                        },
                        {
                            divisi: "Motoris",
                        },
                    ],
                    jenisAbsen: [
                        {
                            jenis: "kantor",
                        },
                        {
                            jenis: "lapangan",
                        },
                    ],
                };
            }
        }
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

//admin

// exports.getSelectAbsenAdmin = async (req, res) => {
//     try {
//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         if (getUser) {
//             const getDriver = await models.m_driver.findAll(
//                 {
//                     id_bu_brench: req.user.buBrenchid
//                 }
//             )
//             if (getDriver) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: 'Succes Get Data'
//                     },
//                     Driver: getDriver.map((i) => {
//                         return {
//                             id: i.id,
//                             driver: i.nama
//                         }
//                     })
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
// exports.absenInAdmin = async (req, res) => {
//     try {
//         const getUser = await models.users.findOne({
//             where: {
//                 id: req.user.id,
//             },
//         });
//         if (getUser) {
//             if (!req.file) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: "Foto Tidak Boleh Kosong",
//                     },
//                 };
//             } else {
//                 if (req.body.absen == "in") {
//                     const setAbsen = await models.m_driver_absen_harian.create({
//                         id_driver: req.body.id,
//                         driver: req.body.driver,
//                         sale: 0,
//                         approver_user: 0,
//                         approved_date: 0,
//                         is_lembur: 0,
//                         date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
//                     });
//                     if (setAbsen) {
//                         const absenIn = await models.m_driver_absen.create({
//                             foto: req.file.filename,
//                             id_driver: req.body.id,
//                             id_absen_harian: setAbsen.id_absen_harian,
//                             no_hp: req.body.no_hp,
//                             absen: req.body.absen,
//                             id_bu_brench: req.user.buBrenchid,
//                             divisi: req.body.divisi,
//                             jenis_absen: "lapangan",
//                             date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
//                             date_added: req.body.date,
//                         });
//                         if (absenIn) {
//                             output = {
//                                 status: {
//                                     code: 200,
//                                     message: "Sukses Absen",
//                                 },
//                             };
//                         }
//                     }
//                 } else {
//                     const getAbsenHarian = await models.m_driver_absen_harian.findOne({
//                         where: {
//                             id_driver: req.body.id,
//                             date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
//                         },
//                     });

//                     const absenIn = await models.m_driver_absen.create({
//                         foto: req.file.filename,
//                         id_driver: req.body.id,
//                         id_absen_harian: getAbsenHarian.id_absen_harian,
//                         no_hp: req.body.no_hp,
//                         absen: req.body.absen,
//                         id_bu_brench: req.user.buBrenchid,
//                         divisi: req.body.divisi,
//                         jenis_absen: "lapangan",
//                         date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
//                         date_added: req.body.date,
//                     });
//                     if (absenIn) {
//                         output = {
//                             status: {
//                                 code: 200,
//                                 message: "Sukses Absen",
//                             },
//                         };
//                     }
//                 }
//             }
//         }
//     } catch (error) {
//         output = {
//             status: {
//                 code: 500,
//                 message: error.message,
//             },
//         };
//     }

//     const errorsFromMiddleware = await customErrorMiddleware(req);

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output);
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
//     }
// };

exports.absenInAdmin = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            if (!req.file) {
                output = {
                    status: {
                        code: 200,
                        message: "Foto Tidak Boleh Kosong",
                    },
                };
            } else {
                if (req.body.absen == "in") {
                    const setAbsen = await models.m_driver_absen_harian.create({
                        id_driver: req.body.id,
                        driver: req.body.driver,
                        sale: 0,
                        approver_user: 0,
                        approved_date: 0,
                        is_lembur: 0,
                        date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                    });
                    if (setAbsen) {
                        const absenIn = await models.m_driver_absen.create({
                            foto: req.file.gcsUrl,
                            id_driver: req.body.id,
                            id_absen_harian: setAbsen.id_absen_harian,
                            no_hp: req.body.no_hp,
                            absen: req.body.absen,
                            id_bu_brench: req.user.buBrenchid,
                            divisi: req.body.divisi,
                            jenis_absen: "lapangan",
                            date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                            date_added: req.body.date,
                        });
                        if (absenIn) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "Sukses Absen",
                                },
                            };
                        }
                    }
                } else {
                    const getAbsenHarian = await models.m_driver_absen_harian.findOne({
                        where: {
                            id_driver: req.body.id,
                            date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                        },
                    });

                    const absenIn = await models.m_driver_absen.create({
                        foto: req.file.gcsUrl,
                        id_driver: req.body.id,
                        id_absen_harian: getAbsenHarian.id_absen_harian,
                        no_hp: req.body.no_hp,
                        absen: req.body.absen,
                        id_bu_brench: req.user.buBrenchid,
                        divisi: req.body.divisi,
                        jenis_absen: "lapangan",
                        date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                        date_added: req.body.date,
                    });
                    if (absenIn) {
                        output = {
                            status: {
                                code: 200,
                                message: "Sukses Absen",
                            },
                        };
                    }
                }
            }
        }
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
exports.absenOutAdmin = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getAbsenHarian = await models.m_driver_absen_harian.findOne({
                where: {
                    id_driver: req.body.id,
                    date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
                },
            });

            const absenIn = await models.m_driver_absen.create({
                id_absen_harian: getAbsenHarian.id_absen_harian,
                id_driver: req.body.id,
                no_hp: req.body.no_hp,
                absen: "out",
                id_bu_brench: req.user.buBrenchid,
                divisi: req.body.divisi,
                jenis_absen: req.body.jenis_absen,
                date_absensi: core.moment(Date.now()).format("YYYY-MM-DD"),
            });
            if (absenIn) {
                output = {
                    status: {
                        code: 200,
                        message: "Sukses Absen Out",
                    },
                };
            }
        }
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
exports.uodateAbsenAdmin = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const absenIn = await models.m_driver_absen.update(
                {
                    divisi: req.body.divisi,
                },
                {
                    where: {
                        id_absen: req.body.id_absen,
                    },
                }
            );
            if (absenIn) {
                output = {
                    status: {
                        code: 200,
                        message: "Sukses Update Data",
                    },
                };
            }
        }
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
exports.getDataDriveQR = async (req, res) => {
    try {
        const startDate = new Date();
        startDate.setHours(0, 0, 0, 0); // Set to start of the day (midnight)

        const endDate = new Date();
        endDate.setHours(23, 59, 59, 999);
        models.m_driver.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });

        const buBrenchDriver = req.query.id_bu_brench;
        const getDriver = await models.m_driver.findOne({
            where: {
                id: req.query.id,
            },
            include: [
                {
                    model: models.m_bu_brench,
                },
            ],
        });
        const getSmdata = await models.m_sm.findAll({
            where: {
                id_driver: req.query.id,
                msm: {
                    [Op.like]: `${"21-SJ-24-"}%`,
                },
                tgl_muat: {
                    [Op.gte]: startDate,
                    [Op.lt]: endDate,
                },
            },
        });
        if (getDriver) {
            output = {
                status: {
                    code: 200,
                    message: "Succes Get Data",
                },
                verified:
                    buBrenchDriver == getDriver.id_bu_brench && getSmdata.length == 0
                        ? "warning"
                        : buBrenchDriver == getDriver.id_bu_brench
                        ? "true"
                        : "false",
                driver: getDriver.nama,
                divisi: getDriver.divisi,
                nik: getDriver.nik,
                cabang: getDriver.m_bu_brench.name_bu_brench,
                do_hari_ini: getSmdata.length,
                // tanggal: core.moment(Date.now()).format('YYYY-MM-DD')
            };
        }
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
