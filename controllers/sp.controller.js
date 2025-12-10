const core = require("../../config/core.config");
const models = core.models();
const customErrorMiddleware = require("../../middleware/middleware.result");
const { Op, Sequelize, where, DATE, NUMBER } = require("sequelize");
const { mode } = require("crypto-js");
const e = require("express");
const CryptoJS = core.CryptoJS;
const axios = require("axios");
const { create, includes, orderBy } = require("lodash");
const qs = require("qs");
const FormData = require("form-data");
const bodyParser = require("body-parser");
const { off } = require("process");
const { initializeApp } = require("firebase/app");
// const { getAnalytics } = require("irebase/analytics")
// import { initializeApp } from ";
// const { getAnalytics } = require("firebase/analytics");
const { doc, onSnapshot } = require("firebase/firestore");
const { getFirestore } = require("firebase/firestore");
const db = require("../../config/db.config");
const { group } = require("console");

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
    measurementId: "G-8T1FDDM55G",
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
    const unsub = onSnapshot(
        doc(firestoresss, "location", JSON.stringify(id)),
        (doc) => {
            if (doc.exists()) {
                dataDriverLongLat = doc.data();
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

exports.updateDataErlangga = async (req, res) => {
    const STATIC_AUTH_TOKEN = "447c14df1232e87fcc9b5ecde445c265"; // Ganti dengan token statis yang ingin digunakan

    // Memeriksa token autentikasi di header
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== `Bearer ${STATIC_AUTH_TOKEN}`) {
        return res.status(401).send({
            status: {
                code: 401,
                message: "Unauthorized access - invalid token",
            },
        });
    }

    try {
        const updateData = await models.m_pengadaan_race.update(
            {
                iscancel: req.body.iscancel,
                updatedby: req.body.updatedby,
                updatedtime: req.body.updatedtime,
                referensi_1: req.body.sjid,
            },
            {
                where: {
                    referensi: req.body.invoiceid,
                },
            }
        );
        if (updateData) {
            output = {
                status: {
                    code: 200,
                    message: "Succes Update Data",
                },
            };
        } else {
            output = {
                status: {
                    code: 401,
                    message: "gagal update data",
                },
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

exports.getCodeSp = async (req, res) => {
    try {
        const getCode = await models.m_pengadaan.findOne({
            order: [["msp", "desc"]],
            where: {
                msp: {
                    [Op.like]: `%${21}-SO-%`,
                },
            },
        });

        if (getCode) {
            const getCodeSp = Number(getCode.msp.substring(9, 16));
            const spCode = getCodeSp + 1;

            const getcharacterNumberSp = spCode.toString();

            const getDateSp = getCode.msp.substring(6, 8);
            const dateNow = core.moment(Date.now()).format("YY");

            if (dateNow === getDateSp) {
                var zeroCodeSp;

                if (getcharacterNumberSp.length == 1) {
                    var zeroCodeSp = "00000";
                } else if (getcharacterNumberSp.length == 2) {
                    var zeroCodeSp = "0000";
                } else if (getcharacterNumberSp.length == 3) {
                    var zeroCodeSp = "000";
                } else if (getcharacterNumberSp.length == 4) {
                    var zeroCodeSp = "00";
                } else if (getcharacterNumberSp.length == 5) {
                    var zeroCodeSp = "0";
                } else if (getcharacterNumberSp.length == 6) {
                    var zeroCodeSp = "";
                }
            }
            output = {
                status: {
                    code: 200,
                    message: "berhasil dapatkan kode",
                },
                sp: 21 + "-SO-" + dateNow + "-" + zeroCodeSp + spCode,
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

exports.getInvoiceAddress = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getAlamat = await models.erl_brench_rep.findAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getAlamat) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: getAlamat.map((i) => {
                        return {
                            rep: i.nama_rep_erl,
                            lat: i.lat,
                            lon: i.lon,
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

// get data erl new
// exports.getDataErl = async (req, res) => {
//     try {
//         let data = new FormData();
//         data.append("username", "eureka");
//         data.append("password", "EurErlExApi001");

//         let config1 = {
//             method: "post",
//             maxBodyLength: Infinity,
//             url: `https://pub.erlangga.id/erl/login/`,
//             headers: {
//                 ...data.getHeaders(),
//             },
//             data: data,
//         };

//         const response = await axios.request(config1);
//         const makeJsonData = JSON.stringify(response.data);
//         const resutlData = JSON.parse(makeJsonData);
//         const token = resutlData.token;

//         if (token) {
//             let data2 = new FormData();
//             // data2.append('whid', '521');
//             // data2.append('from', '2023-10-01');
//             // data2.append('to', '2023-10-07');
//             // encodeURIComponent(dateForm)}
//             data2.append("whid", encodeURIComponent(req.query.whid));
//             data2.append("from", encodeURIComponent(req.query.from));
//             data2.append("to", encodeURIComponent(req.query.to));

//             let config2 = {
//                 method: "post",
//                 maxBodyLength: Infinity,
//                 url: "https://pub.erlangga.id/erl/eureka/surat_jalan",
//                 headers: {
//                     Authorization: "Bearer " + token,
//                     ...data2.getHeaders(),
//                 },
//                 data: data2,
//             };

//             // console.log(data2)
//             const response2 = await axios.request(config2);
//             const makeJsonData2 = JSON.stringify(response2.data);
//             const resutlData2 = JSON.parse(makeJsonData2);
//             const dataErl = resutlData2.data;
//             // output = {
//             //     status: {
//             //         code: 200,
//             //         message: "Succes Get Data"
//             //     },
//             //     data: resutlData2.data
//             // }
//             if (resutlData2) {
//                 for (const item of dataErl) {
//                     const existingData = await models.m_pengadaan_race.findOne({
//                         where: {
//                             referensi: item.referensi,
//                         },
//                     });

//                     if (!existingData) {
//                         const insertDataToDb = await models.m_pengadaan_race.create({
//                             kode_penerima: item.kode_penerima,
//                             customer: item.customer,
//                             invenlocation: item.INVENTLOCATION,
//                             cabangid: item.CABANGID,
//                             pic_nik: item.pic_nik,
//                             pic_divisi: item.pic_divisi,
//                             phone_divisi: item.phone_divisi,
//                             tgl_sj: item.tgl_sj,
//                             jam_pickup: item.jam_pickup,
//                             item: item.item,
//                             berat: item.berat,
//                             koli: item.koli,
//                             ikat: item.ikat,
//                             qty: item.qty,
//                             cod_amount: item.cod_amount,
//                             referensi: item.referensi,
//                             referensi_1: item.referensi_1,
//                             penerima: item.penerima,
//                             pic_penerima: item.pic_penerima,
//                             phone_penerima: item.phone_penerima,
//                             alamat: item.alamat,
//                             provinsi: item.provinsi,
//                             kota: item.kota,
//                             kecamatan: item.kecamatan,
//                             kodepos: item.kodepos,
//                             receivedrep: item.RECEIVEDREP,
//                             receivedrepate: item.RECEIVEDREPATE,
//                             receivedrepuser: item.RECEIVEDREPUSER,
//                             receivedeksp: item.RECEIVEDEKSP,
//                             receivedekspdate: item.RECEIVEDEKSPDATE,
//                             receivedekpsuser: item.RECIEVEDEKPSUSER,
//                             modified_date_time: item.modifiedDateTime,
//                             iscancel: "",
//                             updatedby: "",
//                         });
//                         if (insertDataToDb) {
//                             output = {
//                                 status: {
//                                     code: 200,
//                                     message: "berhasil melakukan sinkronasi data",
//                                 },
//                             };
//                         }
//                     } else {
//                         if (existingData.refensi_1 !== item.referensi_1) {
//                             const insertDataToDb = await models.m_pengadaan_race.update(
//                                 {
//                                     kode_penerima: item.kode_penerima,
//                                     customer: item.customer,
//                                     invenlocation: item.INVENTLOCATION,
//                                     cabangid: item.CABANGID,
//                                     pic_nik: item.pic_nik,
//                                     pic_divisi: item.pic_divisi,
//                                     phone_divisi: item.phone_divisi,
//                                     tgl_sj: item.tgl_sj,
//                                     jam_pickup: item.jam_pickup,
//                                     item: item.item,
//                                     berat: item.berat,
//                                     koli: item.koli,
//                                     ikat: item.ikat,
//                                     qty: item.qty,
//                                     cod_amount: item.cod_amount,
//                                     referensi: item.referensi,
//                                     referensi_1: item.referensi_1,
//                                     penerima: item.penerima,
//                                     pic_penerima: item.pic_penerima,
//                                     phone_penerima: item.phone_penerima,
//                                     alamat: item.alamat,
//                                     provinsi: item.provinsi,
//                                     kota: item.kota,
//                                     kecamatan: item.kecamatan,
//                                     kodepos: item.kodepos,
//                                     receivedrep: item.RECEIVEDREP,
//                                     receivedrepate: item.RECEIVEDREPATE,
//                                     receivedrepuser: item.RECEIVEDREPUSER,
//                                     receivedeksp: item.RECEIVEDEKSP,
//                                     receivedekspdate: item.RECEIVEDEKSPDATE,
//                                     receivedekpsuser: item.RECIEVEDEKPSUSER,
//                                     modified_date_time: item.modifiedDateTime,
//                                 },
//                                 {
//                                     where: {
//                                         referensi: existingData.referensi,
//                                     },
//                                 }
//                             );
//                             if (insertDataToDb) {
//                                 output = {
//                                     status: {
//                                         code: 200,
//                                         message: "berhasil melakukan sinkronasi data",
//                                     },
//                                 };
//                             }
//                         } else {
//                             if (existingData.referensi !== item.referensi) {
//                                 const insertDataToDb = await models.m_pengadaan_race.create(
//                                     {
//                                         kode_penerima: item.kode_penerima,
//                                         customer: item.customer,
//                                         invenlocation: item.INVENTLOCATION,
//                                         cabangid: item.CABANGID,
//                                         pic_nik: item.pic_nik,
//                                         pic_divisi: item.pic_divisi,
//                                         phone_divisi: item.phone_divisi,
//                                         tgl_sj: item.tgl_sj,
//                                         jam_pickup: item.jam_pickup,
//                                         item: item.item,
//                                         berat: item.berat,
//                                         koli: item.koli,
//                                         ikat: item.ikat,
//                                         qty: item.qty,
//                                         cod_amount: item.cod_amount,
//                                         referensi: item.referensi,
//                                         referensi_1: item.referensi_1,
//                                         penerima: item.penerima,
//                                         pic_penerima: item.pic_penerima,
//                                         phone_penerima: item.phone_penerima,
//                                         alamat: item.alamat,
//                                         provinsi: item.provinsi,
//                                         kota: item.kota,
//                                         kecamatan: item.kecamatan,
//                                         kodepos: item.kodepos,
//                                         receivedrep: item.RECEIVEDREP,
//                                         receivedrepate: item.RECEIVEDREPATE,
//                                         receivedrepuser: item.RECEIVEDREPUSER,
//                                         receivedeksp: item.RECEIVEDEKSP,
//                                         receivedekspdate: item.RECEIVEDEKSPDATE,
//                                         receivedekpsuser: item.RECIEVEDEKPSUSER,
//                                         modified_date_time: item.modifiedDateTime,
//                                     }
//                                 );
//                                 if (insertDataToDb) {
//                                     output = {
//                                         status: {
//                                             code: 200,
//                                             message: "berhasil melakukan sinkronasi data",
//                                         },
//                                     };
//                                 }
//                             } else {
//                                 output = {
//                                     status: {
//                                         code: 402,
//                                         message: "data sudah up to date",
//                                     },
//                                 };
//                             }
//                         }
//                         // const getTanggalRace = core.moment(existingData.tgl_sinkron).format('YYYY-MM-DD HH:mm:ss')
//                         // const getTanggalErl = item.modifiedDateTime.toISOString().slice(0, 19).replace("T", " ");

//                         // if (getTanggalRace > getTanggalErl) {
//                         //     const updateData = await models.m_pengadaan_race.update(
//                         //         {
//                         //             receivedrep: item.RECEIVEDREP,
//                         //             receivedrepate: item.RECEIVEDREPATE,
//                         //             receivedrepuser: item.RECEIVEDREPUSER,
//                         //             receivedeksp: item.RECEIVEDEKSP,
//                         //             receivedekspdate: item.RECEIVEDEKSPDATE,
//                         //             receivedekpsuser: item.RECIEVEDEKPSUSER
//                         //         },
//                         //         {
//                         //             where: {
//                         //                 id_mpr: existingData.id_mpr
//                         //             }
//                         //         }
//                         //     )
//                         //     if (updateData) {
//                         //         output = {
//                         //             status: {
//                         //                 code: 200,
//                         //                 message: "berhasil melakukan update dan sync data"
//                         //             }
//                         //         }

//                         //     }

//                         // }
//                     }
//                 }
//             } else {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: "tidak ada hasil dari erlangga",
//                     },
//                 };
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

exports.getDataErl = async (req, res) => {
    try {
        let data = new FormData();
        data.append("username", "eureka");
        data.append("password", "EurErlExApi001");

        let config1 = {
            method: "post",
            maxBodyLength: Infinity,
            url: `https://pub.erlangga.id/erl/login/`,
            headers: {
                ...data.getHeaders(),
            },
            data: data,
        };

        const response = await axios.request(config1);
        const makeJsonData = JSON.stringify(response.data);
        const resutlData = JSON.parse(makeJsonData);
        const token = resutlData.token;

        if (token) {
            let data2 = new FormData();
            // data2.append('whid', '521');
            // data2.append('from', '2023-10-01');
            // data2.append('to', '2023-10-07');
            // encodeURIComponent(dateForm)}
            data2.append("whid", encodeURIComponent(req.query.whid));
            data2.append("from", encodeURIComponent(req.query.from));
            data2.append("to", encodeURIComponent(req.query.to));

            let config2 = {
                method: "post",
                maxBodyLength: Infinity,
                url: "https://pub.erlangga.id/erl/eureka/surat_jalan",
                headers: {
                    Authorization: "Bearer " + token,
                    ...data2.getHeaders(),
                },
                data: data2,
            };

            // console.log(data2)
            const response2 = await axios.request(config2);
            const makeJsonData2 = JSON.stringify(response2.data);
            const resutlData2 = JSON.parse(makeJsonData2);
            const dataErl = resutlData2.data;
            // output = {
            //     status: {
            //         code: 200,
            //         message: "Succes Get Data"
            //     },
            //     data: resutlData2.data
            // }
            
            if (resutlData2) {
                for (const item of dataErl) {
                    const existingData = await models.m_pengadaan_race.findOne({
                        where: {
                            referensi: item.referensi,
                            referensi_1: item.referensi_1
                        },
                    });

                    // Prepare the data object for create/update operations
                    const dataObject = {
                        kode_penerima: item.kode_penerima,
                        customer: item.customer,
                        invenlocation: item.INVENTLOCATION,
                        cabangid: item.CABANGID,
                        pic_nik: item.pic_nik,
                        pic_divisi: item.pic_divisi,
                        phone_divisi: item.phone_divisi,
                        tgl_sj: item.tgl_sj,
                        jam_pickup: item.jam_pickup,
                        item: item.item,
                        berat: item.berat,
                        koli: item.koli,
                        ikat: item.ikat,
                        qty: item.qty,
                        cod_amount: item.cod_amount,
                        referensi: item.referensi,
                        referensi_1: item.referensi_1,
                        penerima: item.penerima,
                        pic_penerima: item.pic_penerima,
                        phone_penerima: item.phone_penerima,
                        alamat: item.alamat,
                        provinsi: item.provinsi,
                        kota: item.kota,
                        kecamatan: item.kecamatan,
                        kodepos: item.kodepos,
                        receivedrep: item.RECEIVEDREP,
                        receivedrepate: item.RECEIVEDREPATE,
                        receivedrepuser: item.RECEIVEDREPUSER,
                        receivedeksp: item.RECEIVEDEKSP,
                        receivedekspdate: item.RECEIVEDEKSPDATE,
                        receivedekpsuser: item.RECIEVEDEKPSUSER,
                        modified_date_time: item.modifiedDateTime
                    };

                    if (existingData) {
                        // Both referensi and referensi_1 match - perform UPDATE
                        const updateData = await models.m_pengadaan_race.update(
                            dataObject,
                            {
                                where: {
                                    referensi: item.referensi,
                                    referensi_1: item.referensi_1
                                },
                            }
                        );
                        if (updateData) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "berhasil melakukan update data",
                                },
                            };
                        }
                    } else {
                        // Either referensi or referensi_1 is different - perform INSERT
                        const insertDataToDb = await models.m_pengadaan_race.create({
                            ...dataObject,
                            iscancel: "",
                            updatedby: "",
                        });
                        if (insertDataToDb) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "berhasil melakukan insert data baru",
                                },
                            };
                        }
                    }

                    // Keeping the commented code for reference
                    // const getTanggalRace = core.moment(existingData.tgl_sinkron).format('YYYY-MM-DD HH:mm:ss')
                    // const getTanggalErl = item.modifiedDateTime.toISOString().slice(0, 19).replace("T", " ");

                    // if (getTanggalRace > getTanggalErl) {
                    //     const updateData = await models.m_pengadaan_race.update(
                    //         {
                    //             receivedrep: item.RECEIVEDREP,
                    //             receivedrepate: item.RECEIVEDREPATE,
                    //             receivedrepuser: item.RECEIVEDREPUSER,
                    //             receivedeksp: item.RECEIVEDEKSP,
                    //             receivedekspdate: item.RECEIVEDEKSPDATE,
                    //             receivedekpsuser: item.RECIEVEDEKPSUSER
                    //         },
                    //         {
                    //             where: {
                    //                 id_mpr: existingData.id_mpr
                    //             }
                    //         }
                    //     )
                    //     if (updateData) {
                    //         output = {
                    //             status: {
                    //                 code: 200,
                    //                 message: "berhasil melakukan update dan sync data"
                    //             }
                    //         }
                    //     }
                    // }
                }
            } else {
                output = {
                    status: {
                        code: 200,
                        message: "tidak ada hasil dari erlangga",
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

exports.getDataErlSyn = async (req, res) => {
    let output;

    try {
        let data = new FormData();
        data.append("username", "eureka");
        data.append("password", "EurErlExApi001");

        let config1 = {
            method: "post",
            maxBodyLength: Infinity,
            url: `https://pub.erlangga.id/erl/login/`,
            headers: {
                ...data.getHeaders(),
            },
            data: data,
        };

        const response = await axios.request(config1);
        const resutlData = response.data;
        const token = resutlData.token;

        if (token) {
            let fromDate = new Date("2024-01-01");
            let toDate = new Date(fromDate);
            toDate.setDate(toDate.getDate() + 6); // Set toDate to 7 days after fromDate

            const today = new Date(); // Get today's date

            while (fromDate <= today) {
                // Format dates as YYYY-MM-DD
                const fromDateString = fromDate.toISOString().split("T")[0];
                const toDateString = toDate.toISOString().split("T")[0];

                let data2 = new FormData();
                data2.append("whid", encodeURIComponent(req.query.whid));
                data2.append("from", encodeURIComponent(fromDateString));
                data2.append("to", encodeURIComponent(toDateString));

                let config2 = {
                    method: "post",
                    maxBodyLength: Infinity,
                    url: "https://pub.erlangga.id/erl/eureka/surat_jalan",
                    headers: {
                        Authorization: "Bearer " + token,
                        ...data2.getHeaders(),
                    },
                    data: data2,
                };

                const response2 = await axios.request(config2);
                const resutlData2 = response2.data;
                const dataErl = resutlData2.data;

                if (dataErl) {
                    for (const item of dataErl) {
                        const existingData = await models.m_pengadaan_race.findOne({
                            where: {
                                referensi: item.referensi,
                            },
                        });

                        if (
                            !existingData ||
                            existingData.receivedekspdate !== item.RECEIVEDEKSPDATE
                        ) {
                            const insertDataToDb = await models.m_pengadaan_race.update(
                                {
                                    receivedrep: item.RECEIVEDREP,
                                    receivedrepate: item.RECEIVEDREPATE,
                                    receivedrepuser: item.RECEIVEDREPUSER,
                                    receivedeksp: item.RECEIVEDEKSP,
                                    receivedekspdate: item.RECEIVEDEKSPDATE,
                                    receivedekpsuser: item.RECIEVEDEKPSUSER,
                                    modified_date_time: item.modifiedDateTime,
                                },
                                {
                                    where: {
                                        referensi: item.referensi,
                                    },
                                }
                            );

                            if (insertDataToDb) {
                                output = {
                                    status: {
                                        code: 200,
                                        message: "Berhasil Update Data",
                                    },
                                };
                            } else {
                                output = {
                                    status: {
                                        code: 402,
                                        message: "Gagal update data",
                                    },
                                };
                            }
                        } else {
                            output = {
                                status: {
                                    code: 402,
                                    message: "Gagal update data",
                                },
                            };
                        }
                    }
                }

                // Move to the next 7-day interval
                fromDate.setDate(fromDate.getDate() + 7);
                toDate.setDate(toDate.getDate() + 7);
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

///------------------ api dari erlangga-----------------------------------//
// exports.getCabangErl = async (req, res) => {
//     try {

//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         var caabangRace;
//         switch (req.user.buBrench) {
//             case "Race Jakarta":
//                 caabangRace = ['JKT', 'DKID', 'JKT2', 'DKIR', 'BKS', 'JKT5', 'BNT', 'BGR'];
//                 break;
//             case "Race Yogyakarta":
//                 caabangRace = "YGY";
//                 break;
//             case "Race Surabaya":
//                 caabangRace = ['SBY', 'SBY1', 'SBY2'];
//                 break;
//             case "Race Semarang":
//                 caabangRace = ['SMG', 'SMG2'];
//                 break;
//             case "Race Pekanbaru":
//                 caabangRace = 'PKB';
//                 break;
//             case "Race Medan":
//                 caabangRace = ['MDN', 'MDN1', 'MDN2'];
//                 break;
//             case "Race Malang":
//                 caabangRace = 'MLG';
//                 break;
//             case "Race Makassar":
//                 caabangRace = 'SLW';
//                 break;
//             case "Race Madiun":
//                 caabangRace = 'MDU';
//                 break;
//             case "Race Bandung":
//                 caabangRace = ['BDG', 'BDG1', 'BDG2']
//                 break;
//             case "Race Bali":
//                 caabangRace = 'BLI';
//                 break;
//             case "Race Padang":
//                 caabangRace = 'PDG';
//                 break;
//             case "Race Aceh":
//                 caabangRace = 'NAD';
//                 break;
//             case "Race Lampung":
//                 caabangRace = 'LMP';
//                 break;
//             case "Race Samarinda":
//                 caabangRace = 'KLM';
//                 break;
//             case "Race Cirebon":
//                 caabangRace = "CRB";
//                 break;
//             case "Race Palembang":
//                 caabangRace = ["SBS","PLM"];
//                 break;
//             case "Race Pontianak":
//                 caabangRace = "PTK";
//                 break;

//             default:
//                 caabangRace = ''; // Set a default value or handle it according to your requirements
//         }

//         if (getUser) {

//             let data = new FormData();
//             data.append('username', 'eureka');
//             data.append('password', 'EurErlExApi001');

//             let config1 = {
//                 method: 'post',
//                 maxBodyLength: Infinity,
//                 url: `https://pub.erlangga.id/erl/login/`,
//                 headers: {
//                     ...data.getHeaders()
//                 },
//                 data: data
//             };

//             const response = await axios.request(config1)
//             const makeJsonData = JSON.stringify(response.data)
//             const resutlData = JSON.parse(makeJsonData)
//             const token = resutlData.token
//             if (token) {
//                 let config2 = {
//                     method: 'get',
//                     maxBodyLength: Infinity,
//                     url: 'https://pub.erlangga.id/erl/eureka/cabang',
//                     headers: {
//                         'Authorization': 'Bearer ' + token,
//                     }
//                 };

//                 const response = await axios.request(config2)
//                 const makeJsonData = JSON.stringify(response.data)
//                 const resutlData = JSON.parse(makeJsonData)

//                 const finalResultData = resutlData.data.filter(item => caabangRace.includes(item.cabangId))

//                 if (resutlData) {
//                     output = {
//                         status: {
//                             code: 200,
//                             message: "Succes Get Data"
//                         },
//                         data: finalResultData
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
///////--------------------------------------------------------------/////////
exports.getCabangErl = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getData = await models.erl_brench.findAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getData) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: getData.map((i) => {
                        return {
                            cabangId: i.code_erl_brench,
                            whid: i.id_erl_brench,
                            description: i.name_erl_brench,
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

exports.getSelectCabang = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getData = await models.erl_brench.findAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getData) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: getData.map((i) => {
                        return {
                            cabangId: i.code_erl_brench,
                            name: i.name_erl_brench,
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

exports.getRep = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getData = await models.erl_brench_rep.findAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getData) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: getData.map((i) => {
                        return {
                            idRep: i.id,
                            alamat: i.alamat_lengkap,
                            rep: i.nama_rep_erl,
                            lat: i.latitude,
                            lng: i.longitude,
                            cabangErl: i.code_erl_brench,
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

// get data erl old
// exports.getDataErl = async (req, res) => {

//     try {
//         // const getUser = await models.users.findOne(
//         //     {
//         //         where: {
//         //             id: req.user.id
//         //         }
//         //     }
//         // )
//         // if (getUser) {

//         const keyErl = "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOiIxNjk5MzQ4MjU2IiwibmJmIjoxMzU3MDAwMDAwLCJ1aWQiOiI3IiwiZW1haWwiOiJldXJla2EifQ.T5kNd9S4gskyPyU1de6Yn0mD0-HJqEzqghpT4QlZVnI"
//         const dateForm = req.query.dateForm
//         const dateTo = req.query.dateTo
//         const wh = req.query.wh
//         const data = await axios.get(`http://int10-la.erlanggaonline.co.id/api/internal-api/WO/getOrdering?token=${keyErl}&from=${encodeURIComponent(dateForm)}&to=${encodeURIComponent(dateTo)}&wh=${encodeURIComponent(wh)}`)

//         const getData = await data.data.data
//         // res.send(getData)

//         if (getData) {

//             for (const item of getData) {
//                 const existingData = await models.m_pengadaan_race.findOne({
//                     where: { referensi: item.referensi }
//                 });
//                 if (!existingData) {
//                     const insertDataToDb = await models.m_pengadaan_race.create(
//                         {
//                             kode_penerima: item.kode_penerima,
//                             customer: item.customer,
//                             invenlocation: item.INVENTLOCATION,
//                             cabangid: item.CABANGID,
//                             pic_nik: item.pic_nik,
//                             pic_divisi: item.pic_divisi,
//                             phone_divisi: item.phone_divisi,
//                             tgl_sj: item.tgl_sj,
//                             jam_pickup: item.jam_pickup,
//                             item: item.item,
//                             berat: item.berat,
//                             koli: item.koli,
//                             ikat: item.ikat,
//                             qty: item.qty,
//                             cod_amount: item.cod_amount,
//                             referensi: item.referensi,
//                             referensi_1: item.referensi_1,
//                             penerima: item.penerima,
//                             pic_penerima: item.pic_penerima,
//                             phone_penerima: item.phone_penerima,
//                             alamat: item.alamat,
//                             provinsi: item.provinsi,
//                             kota: item.kota,
//                             kecamatan: item.kecamatan,
//                             kodepos: item.kodepos,
//                         }
//                     )
//                     if (insertDataToDb) {
//                         output = {
//                             status: {
//                                 code: 200,
//                                 message: "berhasil melakukan sinkronasi data"
//                             }
//                         }

//                     }

//                 }
//                 else {
//                     if (existingData.referensi !== item.referensi) {
//                         console.log('haha:' + existingData.referensi + "   hihi" + item.referensi)
//                         // Jika kolom 'customer' berbeda, maka buat entri baru
//                         const insertDataToDb = await models.m_pengadaan_race.create(
//                             {
//                                 kode_penerima: item.kode_penerima,
//                                 customer: item.customer,
//                                 invenlocation: item.INVENTLOCATION,
//                                 cabangid: item.CABANGID,
//                                 pic_nik: item.pic_nik,
//                                 pic_divisi: item.pic_divisi,
//                                 phone_divisi: item.phone_divisi,
//                                 tgl_sj: item.tgl_sj,
//                                 jam_pickup: item.jam_pickup,
//                                 item: item.item,
//                                 berat: item.berat,
//                                 koli: item.koli,
//                                 ikat: item.ikat,
//                                 qty: item.qty,
//                                 cod_amount: item.cod_amount,
//                                 referensi: item.referensi,
//                                 referensi_1: item.referensi_1,
//                                 penerima: item.penerima,
//                                 pic_penerima: item.pic_penerima,
//                                 phone_penerima: item.phone_penerima,
//                                 alamat: item.alamat,
//                                 provinsi: item.provinsi,
//                                 kota: item.kota,
//                                 kecamatan: item.kecamatan,
//                                 kodepos: item.kodepos,
//                             }
//                         )
//                         if (insertDataToDb) {
//                             output = {
//                                 status: {
//                                     code: 200,
//                                     message: "berhasil melakukan sinkronasi data"
//                                 }
//                             }

//                         }
//                     }
//                     else {
//                         output = {
//                             status: {
//                                 code: 402,
//                                 message: "data sudah up to date"
//                             }
//                         }

//                     }
//                 }

//             }

//         }
//         // }

//         // res.send(data)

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

exports.getDataPesanan = async (req, res) => {
    try {
        // models.m_pengadaan_race.hasMany(models.m_pengadaan_detail, { targetKey: 'status_sp', foreignKey: 'id_mpd' });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
                // id_bu_brench: req.user.buBrenchid
            },
        });
        if (getUser) {
            var caabangRace;
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "BES",
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY", "JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY1", "SBY2", "SUB"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2", "SNT"];
                    break;
                case "Race Malang":
                    caabangRace = "MLG";
                    break;
                case "Race Makassar":
                    caabangRace = ["SLW", "MKS"];
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "CRB";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDU";
                    break;

                default:
                    caabangRace = ""; // Set a default value or handle it according to your requirements
            }
            if (getUser) {
                var caabangRace;
                // console.log(req.user.buBrench)
                switch (req.user.buBrench) {
                    case "Race Jakarta":
                        caabangRace = [
                            "JKT",
                            "DKID",
                            "JKT2",
                            "DKIR",
                            "BKS",
                            "JKT5",
                            "BNT",
                            "BGR",
                            "BES",
                        ];
                        break;
                    case "Race Yogyakarta":
                        caabangRace = ["YGY","JOG"];
                        break;
                    case "Race Surabaya":
                        caabangRace = ["SBY", "SBY1", "SBY2","SUB"];
                        break;
                    case "Race Semarang":
                        caabangRace = ["SMG", "SMG2"];
                        break;
                    case "Race Pekanbaru":
                        caabangRace = ["PKB","PKU"];
                        break;
                    case "Race Medan":
                        caabangRace = ["MDN", "MDN1", "MDN2","SNT"];
                        break;

                    case "Race Makassar":
                        caabangRace = "Sulawesi";
                        break;
                    case "Race Madiun":
                        caabangRace = "MDU";
                        break;
                    case "Race Bandung":
                        caabangRace = ["BDG", "BDG1", "BDG2"];
                        break;
                    case "Race Bali":
                        caabangRace = "BLI";
                        break;
                    case "Race Padang":
                        caabangRace = "PDG";
                        break;
                    case "Race Aceh":
                        caabangRace = "NAD";
                        break;
                    case "Race Lampung":
                        caabangRace = "LMP";
                        break;
                    case "Race Samarinda":
                        caabangRace = "KLM";
                        break;
                    case "Race Cirebon":
                        caabangRace = "CRB";
                        break;
                    case "Race Palembang":
                        caabangRace = ["SBS","PLM"];
                        break;
                    case "Race Pontianak":
                        caabangRace = "PTK";
                        break;
                    case "Race Surakarta":
                        caabangRace = "SKA";
                        break;
                    case "Race Manado":
                        caabangRace = "MDO";
                        break;
                    default:
                        caabangRace = ""; // Set a default value or handle it according to your requirements
                }
                const getData = await models.m_pengadaan_race.findAndCountAll({
                    // group:[['referensi_1']],
                    order: [["tgl_sj", "desc"]],
                    limit: limit,
                    offset: offset,

                    // include: [
                    //     {
                    //         model: models.m_pengadaan_detail,
                    //         include: [
                    //             {
                    //                 model: models.m_pengadaan
                    //             }
                    //         ]
                    //     }
                    // ],
                    where: {
                        ...(req.query.cabang
                            ? {
                                  cabangid: req.query.cabang,
                              }
                            : {
                                  cabangid: caabangRace,
                              }),
                        ...(req.query.keyword
                            ? {
                                  [Op.or]: [
                                      {
                                          referensi: {
                                              [Op.like]: `%${req.query.keyword}%`,
                                          },
                                      },
                                  ],
                              }
                            : {}),
                        ...(req.query.tglSj
                            ? {
                                  [Op.or]: [
                                      {
                                          tgl_sj: {
                                              [Op.like]: `%${req.query.tglSj}%`,
                                          },
                                      },
                                  ],
                              }
                            : {}),
                    },
                });
                if (getData) {
                    const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                    const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                    const startIndex = (currentPage - 1) * itemsPerPage + 1;
                    // let no = (getData.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0
                    const result = await Promise.all(
                        getData.rows.map(async (item, index) => {
                            const getDetail = await models.m_pengadaan_detail.findOne({
                                where: {
                                    id_mpd: item.status_sp,
                                },
                            });
                            const getPengadaan = getDetail
                                ? await models.m_pengadaan.findOne({
                                      where: {
                                          id_mp: getDetail.id_mp,
                                      },
                                  })
                                : null;
                            return {
                                no: startIndex + index,
                                SP: getPengadaan ? getPengadaan.msp : "-",
                                kode_penerima: item.kode_penerima,
                                customer: item.customer,
                                invenlocation: item.invenlocation,
                                cabangid: item.cabangid,
                                pic_nik: item.pic_nik,
                                pic_divisi: item.pic_divisi,
                                tgl_sj: item.tgl_sj,
                                jam_pickup: item.jam_pickup,
                                item: item.item,
                                berat: item.berat,
                                koli: item.koli,
                                ikat: item.ikat,
                                qty: item.qty,
                                cod_amount: item.cod_amount,
                                referensi: item.referensi,
                                referensi_1: item.referensi_1,
                                penerima: item.penerima,
                                pic_penerima: item.pic_penerima,
                                phone_penerima: item.phone_penerima,
                                alamat: item.alamat,
                                provinsi: item.provinsi,
                                kota: item.kota,
                                kecamatan: item.kecamatan,
                                kodepos: item.kodepos,
                                tgl_sinkron: item.tgl_sinkron,
                                statusSp: item.status_sp,
                            };
                        })
                    );
                    output = {
                        status: {
                            code: 200,
                            message: "succes get data",
                        },
                        data: {
                            totalData: getData.count,
                            totalPage: Math.ceil(getData.count / req.query.limit),
                            limit: Number(req.query.limit),
                            currentPage: Number(req.query.page),
                            order: result,
                        },
                    };
                }
            }
        }
        // const getUser = await models.users.findOne(
        // {
        // where:{
        //     id:req.user.id
        // }
        // }
        // )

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

// exports.createSP = async (req, res) => {
//     try {
//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         if (getUser) {
//             const getData = await models.m_pengadaan_race.findAll(
//                 {
//                     group: [['referensi_1', 'penerima']],
//                     // order: [['tgl_sinkron', 'desc']]
//                 }
//             )
//             const getDataSperl = await models.m_pengadaan_race.findAll(
//                 {
//                     where: {
//                         status_sp: 2
//                     }
//                 }
//             )
//             if (getData) {

//                 const banyakData = getData.length;
//                 const DataReferensi = getData.map((i) => i.referensi_1);
//                 console.log(DataReferensi)

//                 for (let i = 0; i < banyakData; i++) {
//                     const getNoref = await models.m_pengadaan_race.findAll(
//                         {
//                             where: {
//                                 referensi_1: getData.map((i) => i.referensi_1)
//                             }
//                         }
//                     )

//                     let data = {
//                         "memo": DataReferensi[i],
//                         "id_customer": 1,
//                         "id_sales": 1,
//                         "jenis_barang": "buku",
//                         "packing": "1",
//                         "asuransi": "Y",
//                         "tgl_pickup": Date.now(),
//                         "tgl_bongkar": 0,
//                         "service": "retailer",
//                         "alamat_invoice": "JL. H BAPING RAYA, GG ASEM  Blok- No.40 RT:6 RW:9 Kec:CIRACAS Kel:CIRACAS Kota/Kab.JAKARTA TIMUR DKI JAKARTA     13740",
//                         "biaya_muat": 0,
//                         "biaya_muat_bongkar": 0,
//                         "overtonase": 0,
//                         "biaya_multi_drop": 0,
//                         "biaya_lain": 0,
//                         "diskon": 0,
//                         "total_keseluruhan": 0,
//                         "kendaraan": "",
//                         "asuransi_fee": 0,
//                         "is_tarif_multidrop": 0
//                     };

//                     let config = {
//                         method: 'post',
//                         maxBodyLength: Infinity,
//                         url: 'https://stagingapi.eurekalogistics.co.id/sp/create-SP',
//                         headers: {
//                             'Content-Type': 'application/json',
//                             'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJhbWVsaWFfamt0IiwiZnVsbG5hbWUiOiJBbWVsaWEgRC4gTiIsImpvYmRlc2siOiJhZG1pbiIsImlhdCI6MTY5ODIxNzk1NiwiZXhwIjoxNjk4MzA0MzU2fQ.pObgjmvT35gVKry-Rkw0KgTKUTish2koglZYJik2-K0'
//                         },
//                         data: data
//                     };

//                     const response = await axios.request(config);
//                     if (response) {
//                         const a = await models.m_pengadaan_race.update(
//                             {
//                                 status_sp: 1
//                             },
//                             {
//                                 where: {
//                                     referensi_1: DataReferensi
//                                 }
//                             }
//                         )
//                         output = {
//                             status: {
//                                 code: 200,
//                                 message: "succes create SP"
//                             },
//                             // data:getDetail
//                         }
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

exports.getSelect = async (req, res) => {
    try {
        models.m_bu_employee.belongsTo(models.users, {
            targetKey: "id_karyawan",
            foreignKey: "id_employee",
        });

        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )

        // if (getUser) {
        // const getCabang = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // const getMarketing = await models.m_bu_employee.findAll(
        //     {
        //         // ...req.query.divisi && req.query.kode_cabang ? {
        //         where: {
        //             // divisi: req.query.divisi,
        //             id_bu: getCabang.id_bu,
        //             // id_bu_brench: getCabang.id_bu_brench,
        //             category: "Sales"

        //         },
        //         // } : {},
        //         include: [
        //             {
        //                 model: models.users,
        //                 where: {
        //                     // id_bu: getCabang.id_bu,
        //                     // category: "Sales"
        //                 }
        //             }
        //         ]
        //     }
        // )
        const fourteenDaysAgo = core.moment().subtract(14, "days").toDate();
        const getRef = await models.m_pengadaan_race.findAll({
            order: [["tgl_sj", "desc"]],
            group: ["referensi_1"],
            attributes: ["referensi_1", "pic_divisi", "tgl_sj"],
            where: {
                status_sp: 0,
                cabangid: req.query.cabang,
                pic_divisi: {
                    //     // [Op.not]: ['Teguh Ahmad Sujiono', 'Hendro Suryo Putro', 'Hardian Tjahyo Permono', 'Harda Eka Putra', 'Nicolaus Hari Prabowo', 'Dimas Bayuh Saputra', 'Unggul Setiarso', 'Fatih Nur Ghozali',
                    //     //     'Akhnop Sagita Rivqy Primanda', 'Risda Zaki Setiawan', 'Suratman', 'Roni Hermawan', 'Moh Assobab', 'Johan Adi Wahyono', 'Akhmad Arfiyanto', 'Bimo Dwidjatmiko', 'Moh Arbain Pujo Hartono', 'Zainal Mawahib',
                    //     //     'Fajar Subhan M Nor', 'Wahyu Tristiyanto', 'Muhammad Nanda Wibowo', 'Rio Akbar Kurniawan', 'Aji Muhammad', 'Dadang Dwi Prasetiyo', 'Dedy Setiawan', 'Muhammad Dimas Wijayanto', 'Tuharso', 'Anton Widodo',
                    //     //     'Jantoko Adri Ristiawan', 'Budi Kisworo', 'Hidayat Adi Nugroho'
                    //     // ],
                    [Op.not]: [
                        "Teguh Ahmad Sujiono",
                        "Hendro Suryo Putro",
                        "Hardian Tjahyo Permono",
                        "Harda Eka Putra",
                        "Nicolaus Hari Prabowo",
                        "BONTOR SUNANDAR MANIK",
                        "JAYASAN SIJABAT",
                        "Anas Nachrowi"
                    ],
                },
                ...(req.query.tglSj
                    ? {
                          [Op.or]: [
                              {
                                  tgl_sj: {
                                      [Op.like]: `%${req.query.tglSj}%`,
                                  },
                              },
                          ],
                      }
                    : {}),
                tgl_sj: {
                    [Op.gte]: fourteenDaysAgo,
                },
            },
        });
        const getSekolah = await models.m_pengadaan_race.findAll({
            attributes: ["pic_penerima"],
            group: ["pic_penerima"],
            ...(req.query.noref
                ? {
                      where: {
                          // status_sp: 0,
                          referensi_1: req.query.noref,
                      },
                  }
                : {}),
        });

        if (getSekolah && getRef) {
            output = {
                status: {
                    code: 200,
                    message: "Succes get data",
                },
                // await Promise.all(getKendaraan.map(async (i) => {
                noref: await Promise.all(
                    getRef.map(async (i) => {
                        const getDetaiSj = await models.m_pengadaan_race.findAll({
                            attributes: ["penerima"],
                            group: [["penerima"]],
                            where: {
                                referensi_1: i.referensi_1,
                            },
                        });
                        const sekolahDetailString = getDetaiSj
                            .map((detail) => detail.penerima)
                            .join(", ");
                        return {
                            referensi: i.referensi_1,
                            // sekolah: i.penerima,
                            sales: i.pic_divisi,
                            sekolah: sekolahDetailString,
                            tglSJ: i.tgl_sj,
                        };
                    })
                ),
                sekolah: req.query.noref
                    ? getSekolah.map((i) => {
                          return { sekolah: i.pic_penerima };
                      })
                    : {},
                // marketing: getMarketing.map((i) => {
                //     return {
                //         id: i.user.id,
                //         id_bu: i.id_bu,
                //         id_bu_brench: i.id_bu_brench,
                //         nik: i.code_employee,
                //         fullname: i.fullname,
                //         // cabang: i.kode_cabang,
                //         divisi: i.division,
                //         idGl: i.id_gl,
                //         idasm: i.id_asm,
                //         idMgr: i.id_mgr,
                //         idKacab: i.id_kacab,
                //         idAmd: i.id_amd,
                //     }
                // }),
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
exports.getSelectAdminIt = async (req, res) => {
    try {
        models.m_bu_employee.belongsTo(models.users, {
            targetKey: "id_karyawan",
            foreignKey: "id_employee",
        });

        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )

        // if (getUser) {
        // const getCabang = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // const getMarketing = await models.m_bu_employee.findAll(
        //     {
        //         // ...req.query.divisi && req.query.kode_cabang ? {
        //         where: {
        //             // divisi: req.query.divisi,
        //             id_bu: getCabang.id_bu,
        //             // id_bu_brench: getCabang.id_bu_brench,
        //             category: "Sales"

        //         },
        //         // } : {},
        //         include: [
        //             {
        //                 model: models.users,
        //                 where: {
        //                     // id_bu: getCabang.id_bu,
        //                     // category: "Sales"
        //                 }
        //             }
        //         ]
        //     }
        // )

        const getRef = await models.m_pengadaan_race.findAll({
            order: [["tgl_sj", "desc"]],
            group: ["referensi_1"],
            where: {
                status_sp: 0,
                cabangid: req.query.cabang,
                pic_divisi: {
                    [Op.like]: [
                        "Teguh Ahmad Sujiono",
                        "Hendro Suryo Putro",
                        "Hardian Tjahyo Permono",
                        "Harda Eka Putra",
                        "Nicolaus Hari Prabowo",
                    ],
                },
                ...(req.query.tglSj
                    ? {
                          [Op.or]: [
                              {
                                  tgl_sj: {
                                      [Op.like]: `%${req.query.tglSj}%`,
                                  },
                              },
                          ],
                      }
                    : {}),
            },
        });
        const getSekolah = await models.m_pengadaan_race.findAll({
            group: ["pic_penerima"],
            ...(req.query.noref
                ? {
                      where: {
                          // status_sp: 0,
                          referensi_1: { [Op.like]: `%${req.query.noref}%` },
                      },
                  }
                : {}),
        });

        if (getSekolah && getRef) {
            output = {
                status: {
                    code: 200,
                    message: "Succes get data",
                },
                // await Promise.all(getKendaraan.map(async (i) => {
                noref: await Promise.all(
                    getRef.map(async (i) => {
                        const getDetaiSj = await models.m_pengadaan_race.findAll({
                            group: [["penerima"]],
                            where: {
                                referensi_1: i.referensi_1,
                            },
                        });
                        const sekolahDetailString = getDetaiSj
                            .map((detail) => detail.penerima)
                            .join(", ");
                        return {
                            referensi: i.referensi_1,
                            // sekolah: i.penerima,
                            sales: i.pic_divisi,
                            sekolah: sekolahDetailString,
                        };
                    })
                ),
                sekolah: req.query.noref
                    ? getSekolah.map((i) => {
                          return { sekolah: i.pic_penerima };
                      })
                    : {},
                // marketing: getMarketing.map((i) => {
                //     return {
                //         id: i.user.id,
                //         id_bu: i.id_bu,
                //         id_bu_brench: i.id_bu_brench,
                //         nik: i.code_employee,
                //         fullname: i.fullname,
                //         // cabang: i.kode_cabang,
                //         divisi: i.division,
                //         idGl: i.id_gl,
                //         idasm: i.id_asm,
                //         idMgr: i.id_mgr,
                //         idKacab: i.id_kacab,
                //         idAmd: i.id_amd,
                //     }
                // }),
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

exports.createSp = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        const getPerusahaan = await models.m_bu.findOne({
            where: {
                id_bu: getUser.id_bu,
            },
        });

        const getCode = await models.m_pengadaan.findOne({
            where: {
                msp: {
                    [Op.like]: `%${getPerusahaan.id_bu}-SO-%`,
                },
            },
            order: [["msp", "desc"]],
            lock: true, // Lock
        });

        const dateNow = core.moment(Date.now()).format("YY");

        const kodeCabang = getUser.kode_cabang;

        var alamatInvoice;
        var cabang;
        var idCust;

        switch (req.body.cabang) {
            case "JKT":
            case "DKID":
            case "JKT2":
            case "DKIR":
            case "BKS":
            case "JKT5":
            case "BGR":
            case "BNT":
            case "BES":
                alamatInvoice =
                    "JL. H BAPING RAYA, GG ASEM Blok- No.40 RT:6 RW:9 Kec:CIRACAS Kel:CIRACAS Kota/Kab.JAKARTA TIMUR DKI JAKARTA 13740";
                idCust = 1;
                break;

            case "SBY":
            case "SBY1":
            case "SBY2":
            case "SUB":    
                alamatInvoice = "JL. Brebek Industri VII/15, Waru Sidoarjo, Surabaya";
                idCust = 1;
                break;

            case "SMG":
            case "SMG2":
                alamatInvoice =
                    "Jl. Puspowarno Tengah No.38, RW.1 40, Salamanmloyo, Kec. Semarang Barat, Kota Semarang, Jawa Tengah 50149";
                idCust = 1;
                break;

            case "BDG":
            case "BDG1":
            case "BDG2":
                alamatInvoice = "JL. Soekarno Hatta No.554, Bandung, 40286";
                idCust = 1;
                break;

            case "MDN":
            case "MDN1":
            case "MDN2":
            case "SNT":
                alamatInvoice = "JL. Sisingamangaraja No.5 Km 10.5(Depan POLDASU) Medan";
                idCust = 1;
                break;

            case "NAD":
                alamatInvoice = "JL. Tgk Hamzah Bendahara No. 61 Kuta Alama Banda Aceh";
                break;

            case "SLW":
                alamatInvoice = "JL. Hertasning Raya No. 50 Makassar";
                idCust = 1;
                break;

            case "PKB":
            case "PKU":
                alamatInvoice =
                    "Gg. Permata I No.98, Labuh Baru Bar., Kec. Payung Sekaki, Kota Pekanbaru, Riau 28292";
                idCust = 1;
                break;

            case "KLM":
                alamatInvoice =
                    "JL. Ahmad Yani, Km. 11, 4, Gambut, Banjarmasin, Simpang Empat, Kertak Hanyar, Banjar Regency, South Kalimantan 70122";
                idCust = 31368;
                break;

            case "YGY":
            case "JOG":
                alamatInvoice = "JL.Gedong Kuning 132 KotaGede Yogyakarta 55171";
                idCust = 31363;
                break;
            case "MLG":
                alamatInvoice =
                    "Jl. Cengkeh No.22, Tulusrejo, Kec. Lowokwaru, Kota Malang, Jawa Timur 65141";
                idCust = 31370;
                break;
            case "BLI":
                alamatInvoice =
                    "Jl. Imam Bonjol No.245, Pemecutan Klod, Kec. Denpasar Bar., Kota Denpasar, Bali 80113";
                idCust = 31369;
                break;

            case "PTK":
                alamatInvoice =
                    "JL. Parit H. Husin II (Paris II) No. 18 Kel. Bangka Belitung Darat Pontianak Tenggara 78124";
                break;
            case "MDU":
                alamatInvoice =
                    "JL. Arief Rahman Hakim No. 66 Jagabaya 2 sukabumi Bandar Lampung 35132";
                break;
            case "CRB":
                alamatInvoice =
                    "Jl. DR. Cipto Mangunkusumo No.83, Pekiringan, Kec. Kesambi, Kota Cirebon, Jawa Barat 45131";
                idCust = 31366;

                break;
            case "PDG":
                alamatInvoice =
                    "Jl. KH. Ahmad Dahlan No.27, Alai Parak Kopi, Kec. Padang Utara, Kota Padang, Sumatera Barat 25138";
                break;
            case "SBS":
            case "PLM":
                alamatInvoice =
                    "Jl. Demang Lebar Daun No.269, Demang Lebar Daun, Kec. Ilir Bar. I, Kota Palembang, Sumatera Selatan 30137";
                // idCust = 31366;
                break;
            case "SKA":
                alamatInvoice =
                    "Jl. Siwalan No.127, Jajar, Kec. Laweyan, Kota Surakarta, Jawa Tengah 57144";
                break;

            default:
                alamatInvoice =
                    "JL. H BAPING RAYA, GG ASEM Blok- No.40 RT:6 RW:9 Kec:CIRACAS Kel:CIRACAS Kota/Kab.JAKARTA TIMUR DKI JAKARTA 13740"; // Set a default value or handle it according to your requirements
        }

        if (getCode != "") {
            // if (getCode.length === 0) {
            const getCodeSp = Number(getCode.msp.substring(9, 16));
            const spCode = getCodeSp + 1;

            const getcharacterNumberSp = spCode.toString();

            const getDateSp = getCode.msp.substring(6, 8);

            if (dateNow === getDateSp) {
                var zeroCodeSp;

                if (getcharacterNumberSp.length == 1) {
                    var zeroCodeSp = "00000";
                } else if (getcharacterNumberSp.length == 2) {
                    var zeroCodeSp = "0000";
                } else if (getcharacterNumberSp.length == 3) {
                    var zeroCodeSp = "000";
                } else if (getcharacterNumberSp.length == 4) {
                    var zeroCodeSp = "00";
                } else if (getcharacterNumberSp.length == 5) {
                    var zeroCodeSp = "0";
                } else if (getcharacterNumberSp.length == 6) {
                    var zeroCodeSp = "";
                }

                const createSP = await models.m_pengadaan.create({
                    id_admin: req.user.id,
                    mp_ref: req.body.cabang,
                    ph: req.body.sales,
                    msp:
                        getPerusahaan.id_bu +
                        "-SO-" +
                        dateNow +
                        "-" +
                        zeroCodeSp +
                        spCode,
                    mspk: "",
                    memo: req.body.memo,
                    id_sales: 217,
                    id_gl: "M2001",
                    id_asm: "M2001",
                    id_mgr: "M2001",
                    id_kacab: "K1001",
                    id_amd: "D1001",
                    id_customer: 1,
                    alamat_invoice: alamatInvoice,
                    top: "",
                    leadtime: "",
                    do: "-",
                    service: "Retail",
                    jenis_barang: "Buku",
                    packing: 1,
                    asuransi: "Y",
                    asuransi_fee: 0,
                    armada: "",
                    transit: "",
                    mitra: "",
                    via: "",
                    kendaraan: "",
                    kendaraan_mitra: "",
                    total_keseluruhan: 0,
                    spk_date: 0,
                    is_tarif_multidrop: 0,
                    foto: "",
                    tgl_pickup: core
                        .moment(req.body.tgl_pickup)
                        .format("YYYY-MM-DD HH:mm:ss"),
                    tgl_estimasi_tiba: 0,
                    tgl_bongkar: core
                        .moment(req.body.tgl_bongkar)
                        .format("YYYY-MM-DD HH:mm:ss"),
                    waktu_muat: core.moment(req.body.tgl_pickup).format("HH:mm:ss"),
                    tgl_update: Date.now(),
                    tgl_order: Date.now(),
                });

                if (createSP) {
                    const createStatusOrder = await models.m_status_order.create({
                        id_mp: createSP.id_mp,
                        customer: req.body.id_customer,
                        act_customer: "Y",
                        tgl_act_1: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        sales: req.user.id,
                        act_sales: "Y",
                        tgl_act_2: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        akunting: 25,
                        act_akunting: "Y",
                        tgl_act_3: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        operasional: 0,
                        kendaraan_operasional: "N",
                        tgl_act_4: 0,
                        purchasing: 0,
                        tgl_act_5: 0,
                        tgl_update: 0,
                    });

                    const createPengadaanApprove = await models.m_pengadaan_approve.create(
                        {
                            id_mp: createSP.id_mp,
                            // 'customer': req.body.id_customer,
                            apv_sales: "Y",
                            tgl_apv_sales: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            sales: req.user.id,
                            apv_ops: "N",
                            tgl_apv_ops: 0,
                            operasional: 0,
                            akunting: 0,
                            apv_akunting: "Y",
                            tgl_apv_akt: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            tgl_apv_purch: 0,
                            purchasing: 0,
                            apv_purch: "N",
                            tgl_update: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                        }
                    );

                    const updStatMsg = await models.m_chat.create({
                        id_mp: createSP.id_mp,
                        user: req.user.id,
                        ph: "",
                        tgl_chat: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        chat: req.user.fullname + " membuat SP",
                        baca: "0",
                    });

                    if (createStatusOrder && createPengadaanApprove && updStatMsg) {
                        output = {
                            status: {
                                code: 200,
                                message: "Success create SP",
                            },
                            noSP: createSP.msp,
                            noPH: createSP.ph,
                            idmp: createSP.id_mp,
                        };
                    }
                }
            } else {
                const createSP = await models.m_pengadaan.create({
                    id_admin: req.user.id,
                    mp_ref: req.body.cabang,
                    ph: req.body.sales,
                    msp: getPerusahaan.id_bu + "-SO-" + dateNow + "-" + "000001",
                    mspk: "",
                    memo: req.body.memo,
                    id_sales: 217,
                    id_gl: "M2001",
                    id_asm: "M2001",
                    id_mgr: "M2001",
                    id_kacab: "K1001",
                    id_amd: "D1001",
                    id_customer: idCust,
                    alamat_invoice: alamatInvoice,
                    top: "",
                    leadtime: "",
                    do: "-",
                    service: "Retail",
                    jenis_barang: "Buku",
                    packing: 1,
                    asuransi: "Y",
                    asuransi_fee: 0,
                    armada: "",
                    transit: "",
                    mitra: "",
                    via: "",
                    kendaraan: "",
                    kendaraan_mitra: "",
                    total_keseluruhan: 0,
                    spk_date: 0,
                    is_tarif_multidrop: 0,
                    foto: "",
                    tgl_pickup: core
                        .moment(req.body.tgl_pickup)
                        .format("YYYY-MM-DD HH:mm:ss"),
                    tgl_estimasi_tiba: 0,
                    tgl_bongkar: core
                        .moment(req.body.tgl_bongkar)
                        .format("YYYY-MM-DD HH:mm:ss"),
                    waktu_muat: core.moment(req.body.tgl_pickup).format("HH:mm:ss"),
                    tgl_update: Date.now(),
                    tgl_order: Date.now(),
                });
                if (createSP) {
                    const createStatusOrder = await models.m_status_order.create({
                        id_mp: createSP.id_mp,
                        customer: req.body.id_customer,
                        act_customer: "Y",
                        tgl_act_1: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        sales: req.user.id,
                        act_sales: "Y",
                        tgl_act_2: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        akunting: 25,
                        act_akunting: "Y",
                        tgl_act_3: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        operasional: 0,
                        kendaraan_operasional: "N",
                        tgl_act_4: 0,
                        purchasing: 0,
                        tgl_act_5: 0,
                        tgl_update: 0,
                    });

                    const createPengadaanApprove = await models.m_pengadaan_approve.create(
                        {
                            id_mp: createSP.id_mp,
                            // 'customer': req.body.id_customer,
                            apv_sales: "Y",
                            tgl_apv_sales: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            sales: req.user.id,
                            apv_ops: "N",
                            tgl_apv_ops: 0,
                            operasional: 0,
                            akunting: 0,
                            apv_akunting: "Y",
                            tgl_apv_akt: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            tgl_apv_purch: 0,
                            purchasing: 0,
                            apv_purch: "N",
                            tgl_update: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                        }
                    );

                    const updStatMsg = await models.m_chat.create({
                        id_mp: createSP.id_mp,
                        user: req.user.id,
                        ph: "",
                        tgl_chat: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        chat: req.user.fullname + " membuat SP",
                        baca: "0",
                    });

                    if (createStatusOrder && createPengadaanApprove && updStatMsg) {
                        output = {
                            status: {
                                code: 200,
                                message: "Success create SP",
                            },
                            noSP: createSP.msp,
                            noPH: createSP.ph,
                            idmp: createSP.id_mp,
                        };
                    }
                }
            }
        } else {
            const createSP = await models.m_pengadaan.create({
                id_admin: req.user.id,
                mp_ref: req.body.cabang,
                ph: req.body.sales,
                msp: getPerusahaan.id_bu + "-SO-" + dateNow + "-" + "000001",
                mspk: "",
                memo: req.body.memo,
                id_sales: 217,
                id_gl: "M2001",
                id_asm: "M2001",
                id_mgr: "M2001",
                id_kacab: "K1001",
                id_amd: "D1001",
                id_customer: idCust,
                alamat_invoice: alamatInvoice,
                top: "",
                leadtime: "",
                do: "-",
                service: "Retail",
                jenis_barang: "Buku",
                packing: 1,
                asuransi: "Y",
                asuransi_fee: 0,
                armada: "",
                transit: "",
                mitra: "",
                via: "",
                kendaraan: "",
                kendaraan_mitra: "",
                total_keseluruhan: 0,
                spk_date: 0,
                is_tarif_multidrop: 0,
                foto: "",
                tgl_pickup: core
                    .moment(req.body.tgl_pickup)
                    .format("YYYY-MM-DD HH:mm:ss"),
                tgl_estimasi_tiba: 0,
                tgl_bongkar: core
                    .moment(req.body.tgl_bongkar)
                    .format("YYYY-MM-DD HH:mm:ss"),
                waktu_muat: core.moment(req.body.tgl_pickup).format("HH:mm:ss"),
                tgl_update: Date.now(),
                tgl_order: Date.now(),
            });
            if (createSP) {
                const createStatusOrder = await models.m_status_order.create({
                    id_mp: createSP.id_mp,
                    customer: req.body.id_customer,
                    act_customer: "Y",
                    tgl_act_1: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                    sales: req.user.id,
                    act_sales: "Y",
                    tgl_act_2: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                    akunting: 25,
                    act_akunting: "Y",
                    tgl_act_3: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                    operasional: 0,
                    kendaraan_operasional: "N",
                    tgl_act_4: 0,
                    purchasing: 0,
                    tgl_act_5: 0,
                    tgl_update: 0,
                });

                const createPengadaanApprove = await models.m_pengadaan_approve.create({
                    id_mp: createSP.id_mp,
                    // 'customer': req.body.id_customer,
                    apv_sales: "Y",
                    tgl_apv_sales: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                    sales: req.user.id,
                    apv_ops: "N",
                    tgl_apv_ops: 0,
                    operasional: 0,
                    akunting: 0,
                    apv_akunting: "Y",
                    tgl_apv_akt: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                    tgl_apv_purch: 0,
                    purchasing: 0,
                    apv_purch: "N",
                    tgl_update: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                });

                const updStatMsg = await models.m_chat.create({
                    id_mp: createSP.id_mp,
                    user: req.user.id,
                    ph: "",
                    tgl_chat: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                    chat: req.user.fullname + " membuat SP",
                    baca: "0",
                });

                if (createStatusOrder && createPengadaanApprove && updStatMsg) {
                    output = {
                        status: {
                            code: 200,
                            message: "Success create SP",
                        },
                        noSP: createSP.msp,
                        noPH: createSP.ph,
                        idmp: createSP.id_mp,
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
exports.createSpDetail = async (req, res) => {
    try {
        function formatAddress(address) {
            // Hapus enter (newline) dan gabungkan setiap baris menjadi satu string
            let formattedAddress = address.replace(/\n/g, " ").replace(/\r/g, "");

            // Hapus spasi berlebih di awal dan akhir string, serta di antara kata-kata
            formattedAddress = formattedAddress.replace(/\s\s+/g, " ").trim();

            return formattedAddress;
        }
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getData = await models.m_pengadaan.findOne({
                where: {
                    memo: req.body.memo,
                },
            });

            const getPengadaanRace = await models.m_pengadaan_race.findAll({
                where: {
                    referensi_1: getData.memo,

                    pic_penerima: req.body.sekolah,
                },
            });
            const ikatint = core.sumArray(
                getPengadaanRace.map((i) => Math.floor(i.ikat))
            );
            // console.log(ikatint)

            const totalQty = core.sumArray(getPengadaanRace.map((i) => i.qty));
            const berat = core.sumArray(getPengadaanRace.map((i) => i.berat));
            const koli = core.sumArray(getPengadaanRace.map((i) => i.koli));
            if (getData && getPengadaanRace) {
                const getAlamatRace = await models.m_pengadaan_race.findOne({
                    where: {
                        referensi_1: getData.memo,
                        pic_penerima: req.body.sekolah,
                    },
                });

                // console.log(getAlamatRace)

                const getAlamat = await models.alamat.findAll({
                    where: {
                        pic: getAlamatRace.penerima,
                        kecamatan: getAlamatRace.kecamatan,
                        kota: getAlamatRace.kota,
                    },
                });
                const bongkar = formatAddress(getAlamatRace.alamat);

                // console.log(getAlamatRace.length)

                if (getAlamat.length == 0) {
                    let latBongkar;
                    let lonBongkar;

                    let config2 = {
                        method: "get",
                        maxBodyLength: Infinity,
                        url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
                        headers: {},
                    };
                    if (config2) {
                        const response2 = await axios.request(config2);
                        const makeJsonData2 = JSON.stringify(response2.data);
                        const resutlData2 = JSON.parse(makeJsonData2);
                        const bongkarDataAlamat = resutlData2.results;

                        latBongkar =
                            resutlData2.status === "REQUEST_DENIED"
                                ? 0
                                : bongkarDataAlamat[0].geometry.location.lat;
                        lonBongkar =
                            resutlData2.status === "REQUEST_DENIED"
                                ? 0
                                : bongkarDataAlamat[0].geometry.location.lng;
                    } else {
                        latBongkar = 0;
                        lonBongkar = 0;
                    }

                    const createAlamat = await models.alamat.create({
                        id_customer: 1,
                        pic: getAlamatRace.penerima,
                        jabatan: "Sales Erlangga",
                        hp: getAlamatRace.phone_penerima,
                        email: "",
                        foto: "",
                        alamat: formatAddress(getAlamatRace.alamat),
                        alamat_detail: formatAddress(getAlamatRace.alamat),
                        id_kecamatan: 0,
                        id_kota: 0,
                        id_provinsi: 0,
                        kecamatan: getAlamatRace.kecamatan,
                        kota: getAlamatRace.kota,
                        kode_wilayah: getAlamatRace.kodepos,
                        kode_provinsi: "",
                        ritase: 0.0,
                        lat: latBongkar,
                        lon: lonBongkar,
                    });
                    if (createAlamat) {
                        const createDetail = await models.m_pengadaan_detail.create({
                            id_mp: getData.id_mp,
                            ph: "",
                            no_sj: "",
                            do: "",
                            via: "darat",
                            shipment: 0,
                            id_unit: 0,
                            id_supir: 0,
                            kendaraan: "",
                            id_mitra: 0,
                            kendaraan_mitra: "",
                            id_almuat: 394,
                            id_albongkar: createAlamat.id,
                            id_kota_muat: 0,
                            id_kota_bongkar: 0,
                            nama_barang: "BUKU",
                            tgl_dropoff: core.moment(Date.now()).format("YYYY-MM-DD"),
                            waktu_dropoff: "0000:00:00",
                            berat: berat,
                            qty: totalQty,
                            koli: koli,
                            volume: 0,
                            harga_net: 0,
                            diskon: 0,
                            harga_type: "",
                            harga: 0,
                            total: 0,
                            harga_muat: 0,
                            harga_bongkar: 0,
                            biaya_overtonase: 0,
                            biaya_multimuat: 0,
                            biaya_multidrop: 0,
                            biaya_mel: 0,
                            biaya_tambahan: 0,
                            biaya_lain: 0,
                            // 'biaya_jalan': req.body.biaya_jalan,
                            max_tonase: 0,
                            harga_selanjutnya: 0,
                            id_price_customer: 0,
                            km: 0,
                            ikat: ikatint,
                            diskon: 0,
                            durasi_lelang: "00:00:00",
                            harga_lelang: 0,
                            status: 0,
                            tgl_update: Date.now(),
                            tgl_lelang: 0,
                            end_lelang: 0,
                        });
                        if (createDetail) {
                            const updDataRace = await models.m_pengadaan_race.update(
                                {
                                    status_sp: createDetail.id_mpd,
                                },
                                {
                                    where: {
                                        referensi_1: getData.memo,
                                        pic_penerima: req.body.sekolah,
                                    },
                                }
                            );
                            if (updDataRace) {
                                output = {
                                    status: {
                                        code: 200,
                                        message: "succes create detailSP",
                                    },
                                };
                            }
                        }
                    }
                } else {
                    const createDetail = await models.m_pengadaan_detail.create({
                        id_mp: getData.id_mp,
                        ph: "",
                        no_sj: "",
                        do: "",
                        via: "darat",
                        shipment: 0,
                        id_unit: 0,
                        id_supir: 0,
                        kendaraan: "",
                        id_mitra: 0,
                        kendaraan_mitra: "",
                        id_almuat: 394,
                        id_albongkar: getAlamat[0].id,
                        id_kota_muat: 0,
                        id_kota_bongkar: 0,
                        nama_barang: "BUKU",
                        tgl_dropoff: core.moment(Date.now()).format("YYYY-MM-DD"),
                        waktu_dropoff: "0000:00:00",
                        berat: berat,
                        qty: totalQty,
                        koli: koli,
                        volume: 0,
                        harga_net: 0,
                        diskon: 0,
                        harga_type: "",
                        harga: 0,
                        total: 0,
                        harga_muat: 0,
                        harga_bongkar: 0,
                        biaya_overtonase: 0,
                        biaya_multimuat: 0,
                        biaya_multidrop: 0,
                        biaya_mel: 0,
                        biaya_tambahan: 0,
                        biaya_lain: 0,
                        // 'biaya_jalan': req.body.biaya_jalan,
                        max_tonase: 0,
                        harga_selanjutnya: 0,
                        id_price_customer: 0,
                        km: 0,
                        ikat: ikatint,
                        diskon: 0,
                        durasi_lelang: "00:00:00",
                        harga_lelang: 0,
                        status: 0,
                        tgl_update: Date.now(),
                        tgl_lelang: 0,
                        end_lelang: 0,
                    });
                    if (createDetail) {
                        const updDataRace = await models.m_pengadaan_race.update(
                            {
                                status_sp: createDetail.id_mpd,
                            },
                            {
                                where: {
                                    referensi_1: getData.memo,
                                    pic_penerima: req.body.sekolah,
                                },
                            }
                        );
                        if (updDataRace) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "succes create detailSP",
                                },
                            };
                        }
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

exports.getListSpDetail = async (req, res) => {
    try {
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_albongkar",
        });
        models.m_pengadaan.belongsTo(models.m_pengadaan_race, {
            targetKey: "referensi_1",
            foreignKey: "memo",
        });
        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer",
        });
        models.m_pengadaan.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_customer",
        });

        // models.m_pengadaan_race.belongsTo(models.m_pengadaan, { targetKey: 'id_mp', foreignKey: 'id_mp' });

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            var caabangRace;
            // console.log(req.user.buBrench)
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "JKTD",
                        "JKTR",
                        "BES",
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY", "JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY2", "SUB"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2", "SNT"];
                    break;
                case "Race Malang":
                    caabangRace = "MLG";
                    break;
                case "Race Makassar":
                    caabangRace = ["SLW", "MKS"];
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "CRB";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDO";
                    break;

                default:
                    caabangRace = ""; // Set a default value or handle it according to your requirements
            }

            // const hariIniMulai = core.moment().startOf('day').format('YYYY-MM-DD HH:mm:ss');
            // const hariIniAkhir = core.moment().endOf('day').format('YYYY-MM-DD HH:mm:ss')
            const satuBulanLalu = core.moment().subtract(7, "days").format("YYYY-MM-DD");
            const hariIni = core.moment().format("YYYY-MM-DD");
            const getPengadaanDetail = await models.m_pengadaan_detail.findAll({
                attributes: [
                    "id_mpd",
                    "qty",
                    "koli",
                    "berat",
                    "ikat",
                    "id_mp",
                    "id_almuat",
                ],
                order: [["id_mpd", "desc"]],
                // group: [['id_mp']],
                where: {
                    is_deleted: 0,
                    kendaraan: "" ?? 0,
                    "$m_pengadaan.msp$": {
                        [Op.like]: `${"21"}%`,
                    },
                    ...(req.query.tgl
                        ? {
                              "$m_pengadaan.tgl_pickup$": {
                                  [Op.like]: `%${req.query.tgl}%`,
                              },
                          }
                        : {}),
                    // ...(req.query.tgl
                    //     ? {
                    //         '$m_pengadaan.tgl_pickup$': {
                    //             [Op.like]: `%${req.query.tgl}%`
                    //         }
                    //     }
                    //     : {
                    //         '$m_pengadaan.tgl_pickup$': {
                    //             [Op.between]: [hariIniMulai, hariIniAkhir]
                    //         }
                    //     }
                    // ),
                    ...{
                        "$m_pengadaan.mp_ref$": caabangRace,
                    },
                    [Op.and]: [
                        Sequelize.where(
                            Sequelize.fn("DATE", Sequelize.col("m_pengadaan.tgl_pickup")),
                            {
                                [Op.between]: [satuBulanLalu, hariIni],
                            }
                        ),
                    ],
                },
                // limit: 100,
                include: [
                    {
                        model: models.alamat,
                        // required: false,
                        ...(req.query.kecamatan
                            ? {
                                  where: {
                                      kecamatan: req.query.kecamatan,
                                  },
                              }
                            : {}),
                    },
                    {
                        model: models.m_pengadaan,
                        attributes: [
                            "id_mp",
                            "msp",
                            "ph",
                            "alamat_invoice",
                            "tgl_pickup",
                        ],
                        required: true,
                        ...(req.query.sales
                            ? {
                                  where: {
                                      ph: req.query.sales,
                                  },
                              }
                            : {}),
                        // mp_ref: caabangRace,

                        // where:{

                        // },
                        // group:[['msp']],
                        include: [
                            // {
                            //     model: models.m_pengadaan_race,
                            //     required: false
                            // },
                            {
                                model: models.customer,
                                required: false,
                            },
                            {
                                model: models.alamat,
                                required: false,
                            },
                        ],
                    },
                ],
            });

            if (getPengadaanDetail) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    // sqlraw: rawQuery,
                    // kecamatan: resultKecamatan,
                    // sales: resultSales,
                    data: await Promise.all(
                        getPengadaanDetail.map(async (i, index) => {
                            const getPengadaan = await models.m_pengadaan.findOne({
                                where: {
                                    id_mp: i.id_mp,
                                },
                            });
                            const getMuat = await models.alamat.findOne({
                                where: {
                                    id: i.id_almuat,
                                },
                            });
                            const getType = getPengadaan.msp.startsWith("21-RO-") ? 0 : 1;
                            if (getType == 1) {
                                return {
                                    id_mpd: i.id_mpd,
                                    sp: i.m_pengadaan.msp,
                                    salesName: i.m_pengadaan.ph,
                                    alamat_invoice: i.m_pengadaan.alamat_invoice,
                                    customer: i.m_pengadaan.alamat.pic,
                                    kecamatan:
                                        i.alamat == null ? "-" : i.alamat.kecamatan,
                                    tujuan: i.alamat == null ? "-" : i.alamat.alamat,
                                    penerima: i.alamat == null ? "-" : i.alamat.pic,
                                    pickupDate: core
                                        .moment(i.m_pengadaan.tgl_pickup)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                    qty: i.qty,
                                    koli: i.koli,
                                    berat: i.berat,
                                    ikat: i.ikat,
                                    type: getType,
                                };
                            } else {
                                return {
                                    id_mpd: i.id_mpd,
                                    sp: i.m_pengadaan.msp,
                                    salesName: i.m_pengadaan.ph,
                                    alamat_invoice: i.m_pengadaan.alamat_invoice,
                                    customer: i.m_pengadaan.alamat.pic,
                                    kecamatan:
                                        i.alamat == null ? "-" : i.alamat.kecamatan,
                                    tujuan: i.alamat == null ? "-" : i.alamat.alamat,
                                    penerima: i.alamat == null ? "-" : i.alamat.pic,
                                    pickupDate: core
                                        .moment(i.m_pengadaan.tgl_pickup)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                    qty: i.qty,
                                    koli: i.koli,
                                    berat: i.berat,
                                    ikat: i.ikat,
                                    type: getType,
                                    muat: getMuat.pic,
                                };
                            }
                        })
                    ),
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

exports.getFilterMapping = async (req, res) => {
    try {
        models.m_pengadaan.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "JKTD",
                        "JKTR",
                        "BES",
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY", "JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY1", "SBY2", "SUB"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2", "SNT"];
                    break;
                case "Race Malang":
                    caabangRace = "MLG";
                    break;
                case "Race Makassar":
                    caabangRace = ["SLW", "MKS"];
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "CRB";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDO";
                    break;

                default:
                    caabangRace = ""; // Set a default value or handle it according to your requirements
            }
            const getPengadaan = await models.m_pengadaan.findAll({
                where: {
                    mp_ref: caabangRace,
                },
                // group:[['id_mp']]
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        where: {
                            id_unit: 0,
                            id_supir: 0,
                            kendaraan: "",
                            is_deleted: 0,
                        },
                    },
                ],
            });
            if (getPengadaan) {
                const result1 = await Promise.all(
                    getPengadaan.map(async (i) => {
                        const getKecamatan = await models.alamat.findAll({
                            where: {
                                id: i.m_pengadaan_detail.id_albongkar,
                            },
                        });
                        // const kecamatan = getKecamatan.map((i) => i.kecamatan);
                        // const output = { "kecamatan": kecamatan.join(', ') };
                        return {
                            kecamatan: getKecamatan.map((i) => i.kecamatan).join(", "),
                        };
                    })
                );
                const uniqueKecamatan = [
                    ...new Set(result1.map((item) => item.kecamatan)),
                ];

                // Membuat struktur data output dengan format yang diinginkan
                const uniqueKecamatanOutput = uniqueKecamatan.map((kecamatan) => ({
                    kecamatan,
                }));

                const result2 = await getPengadaan.map((i) => {
                    return {
                        sales: i.ph,
                    };
                });
                const uniqueSales = [...new Set(result2.map((item) => item.sales))];

                // Membuat struktur data output dengan format yang diinginkan
                const uniqueSalesOutput = uniqueSales.map((sales) => ({ sales }));

                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    kecamatan: uniqueKecamatanOutput,
                    sales: uniqueSalesOutput,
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
exports.deleteListSpDetail = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getDataPengadaanDetail = await models.m_pengadaan_detail.findOne({
                where: {
                    id_mpd: req.body.id_mpd,
                },
            });
            const getPengadaan = await models.m_pengadaan.findOne({
                where: {
                    id_mp: getDataPengadaanDetail.id_mp,
                },
            });
            if (getDataPengadaanDetail && getPengadaan) {
                const delData = await models.m_pengadaan_detail.update(
                    {
                        is_deleted: 1,
                    },
                    {
                        where: {
                            id_mpd: req.body.id_mpd,
                        },
                    }
                );
                const delDataPengadaan = await models.m_pengadaan.destroy({
                    where: {
                        id_mp: getPengadaan.id_mp,
                    },
                });
                const udateData = await models.m_pengadaan_race.update(
                    {
                        status_sp: 0,
                    },
                    {
                        where: {
                            referensi_1: getPengadaan.memo,
                        },
                    }
                );
                if (delData) {
                    output = {
                        status: {
                            code: 200,
                            message: "Succes Delete Data",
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

exports.getSelectApproveSP = async (req, res) => {
    try {
        models.kendaraan.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });

        const getKendaraan = await models.kendaraan.findAll({
            where: {
                jenis_kepemilikan: ["race", "rcn_oncall", "race_sewa"],
            },
            include: [
                {
                    model: models.m_driver,
                },
            ],
        });

        if (getKendaraan) {
            output = {
                status: {
                    code: 200,
                    message: "succes get data",
                },
                data: await Promise.all(
                    getKendaraan.map(async (i) => {
                        models.kendaraanstatus.belongsTo(models.m_sm, {
                            targetKey: "id_msm",
                            foreignKey: "id_msm",
                        });
                        models.m_sm.belongsTo(models.m_pengadaan_detail, {
                            targetKey: "id_mpd",
                            foreignKey: "id_mpd",
                        });

                        //  if (!models.alamat.associations.kotaMuat) {
                        //     models.alamat.belongsTo(models.m_wil_kota, { targetKey: 'id_kota', foreignKey: 'id_kota', as: 'kotaMuat' });
                        // }
                        if (!models.m_pengadaan_detail.associations.muat) {
                            models.m_pengadaan_detail.belongsTo(models.alamat, {
                                targetKey: "id",
                                foreignKey: "id_almuat",
                                as: "muat",
                            });
                        }
                        //kota bongkar
                        if (!models.m_pengadaan_detail.associations.bongkar) {
                            models.m_pengadaan_detail.belongsTo(models.alamat, {
                                targetKey: "id",
                                foreignKey: "id_albongkar",
                                as: "bongkar",
                            });
                        }
                        // if (!models.alamat.associations.kotaBongkar) {
                        //     models.alamat.belongsTo(models.m_wil_kota, { targetKey: 'id_kota', foreignKey: 'id_kota', as: 'kotaBongkar' });
                        // }

                        const getStatuSj = await models.kendaraanstatus.findAll({
                            order: [["id", "desc"]],
                            // limit:1,
                            where: {
                                id_kendaraan: i.id,
                                empty_load: {
                                    [Op.ne]: "Success",
                                },
                            },
                            include: [
                                {
                                    model: models.m_sm,
                                    required: true,
                                    include: [
                                        {
                                            model: models.m_pengadaan_detail,
                                            include: [
                                                {
                                                    model: models.alamat,
                                                    as: "bongkar",
                                                },
                                                {
                                                    model: models.alamat,
                                                    as: "muat",
                                                },
                                            ],
                                        },
                                    ],
                                    // where:{
                                    //     id_unit:i.id
                                    // },
                                    // required:true
                                },
                            ],
                        });
                        return {
                            idDriver: i.m_driver.id,
                            Driver: i.m_driver.nama,
                            idKendaraan: i.id,
                            Kendaraan: i.jenis_kendaraan,
                            nopol: i.no_polisi,
                            statusSJ:
                                getStatuSj == null
                                    ? {}
                                    : getStatuSj.map((i) => {
                                          return {
                                              status: i.empty_load,
                                              noSj: i.m_sm == null ? "-" : i.m_sm.msm,
                                              customer: i.customer,
                                              muat:
                                                  i.m_sm == null
                                                      ? "-"
                                                      : i.m_sm.m_pengadaan_detail == null
                                                      ? "-"
                                                      : i.m_sm.m_pengadaan_detail.muat ==
                                                        null
                                                      ? "-"
                                                      : i.m_sm.m_pengadaan_detail.muat
                                                            .kota,
                                              bongkar:
                                                  i.m_sm == null
                                                      ? "-"
                                                      : i.m_sm.m_pengadaan_detail == null
                                                      ? "-"
                                                      : i.m_sm.m_pengadaan_detail
                                                            .bongkar == null
                                                      ? "-"
                                                      : i.m_sm.m_pengadaan_detail.bongkar
                                                            .pic,
                                              updateDate: i.tgl_update,
                                              // data:i.m_sm,
                                          };
                                      }),
                        };
                    })
                ),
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

exports.optionHelper = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getHelper = await models.m_driver.findAll({
                where: {
                    // divisi: 'Helper',
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getHelper) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    helper: getHelper.map((i) => {
                        return {
                            id: i.id,
                            nama: i.nama,
                            nik: i.nik,
                            divisi: i.divisi,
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
exports.approveSP = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getDateSM = core.moment(Date.now()).format("YY");
            const approve = await models.m_pengadaan_detail.update(
                {
                    id_unit: req.body.id_unit,
                    id_supir: req.body.id_supir,
                    kendaraan: req.body.kendaraan,
                },
                {
                    where: {
                        id_mpd: req.body.id_mpd,
                    },
                }
            );
            if (approve) {
                const getuserbu = await models.users.findOne({
                    where: {
                        id: req.user.id,
                    },
                });

                const getPerusahaan = await models.m_bu.findOne({
                    where: {
                        id_bu: getuserbu.id_bu,
                    },
                });
                const getDataSm = await models.m_sm.findAll({
                    order: [["id_msm", "desc"]],
                    limit: 1,
                    where: {
                        msm: {
                            [Op.like]: `%${getPerusahaan.id_bu}-SJ-${getDateSM}%`,
                        },
                    },
                });

                const dateNow = core.moment(Date.now()).format("YY");

                const kodeCabang = getUser.kode_cabang;
                if (getDataSm.length === 0) {
                    // if(getDataSm.map)
                    const createSM = await models.m_sm.create({
                        id_mpd: req.body.id_mpd,
                        id_mitra_pickup: 0,
                        id_mitra: 0,
                        id_mitra_2: 0,
                        msm: getPerusahaan.id_bu + "-SJ-" + dateNow + "-" + "000001",
                        photo: "",
                        tgl_muat: req.body.tgl_muat,
                        tgl_bongkar: core
                            .moment(Date.now())
                            .format("YYYY-MM-DD HH:mm:ss"),
                        pembungkus: "-",
                        berat: req.body.berat,
                        qty: req.body.qty,
                        koli: req.body.koli,
                        ikat: req.body.ikat,
                        km: 0,
                        do: req.body.jenis_kiriman,
                        keterangan: req.body.keterangan,
                        kendaraan: req.body.kendaraan,
                        kendaraan_2: req.body.kendaraan,
                        pickup_kendaraan: req.body.kendaraan,
                        id_unit: req.body.id_unit,
                        id_unit_2: req.body.id_unit,
                        id_unit_3: req.body.id_unit,
                        id_driver: req.body.id_supir,
                        id_driver_2: req.body.id_supir,
                        id_driver_3: req.body.id_supir,
                        id_helper: req.body.id_helper == null ? null : req.body.id_helper,
                        pickup_nopol: req.body.nopol,
                        nopol: req.body.nopol,
                        nopol_2: req.body.nopol,
                        telp_2: "",
                        seal: "",
                        nama_kapal: "",
                        kapal_berangkat: core
                            .moment(Date.now())
                            .format("YYYY-MM-DD HH:mm:ss"),
                        tgl_update: Date.now(),
                        keterangan_ap: "",
                        id_rep: req.body.id_rep,
                        status_date: core
                            .moment(Date.now())
                            .format("YYYY-MM-DD HH:mm:ss"),
                        id_bu: getuserbu.id_bu,
                        id_bu_brench: getuserbu.id_bu_brench,
                        id_user: req.user.id,
                    });

                    if (createSM) {
                        const updateDetailPengadaan = req.body.id_helper
                            ? await models.m_pengadaan_detail.update(
                                  {
                                      id_helper: req.body.id_helper,
                                  },
                                  {
                                      where: {
                                          id_mpd: req.body.id_mpd,
                                      },
                                  }
                              )
                            : {};

                        const getNamaDriver = models.m_driver.findOne({
                            where: {
                                id: req.body.id_supir,
                            },
                        });
                        const createStatus = models.kendaraanstatus.create({
                            id_kendaraan: req.body.id_unit,
                            id_pengemudi: req.body.id_supir,
                            nama_driver: req.body.nama_driver,
                            id_msm: createSM.id_msm,
                            kondisi_kendaraan: "No Ready",
                            action: 1,
                            empty_load: "on Procees",
                            keterangan: "On Process penyerahan SM",
                            customer: "PT. Erlangga Mahameru Pusat",
                            posisi: "",
                            longitude: 0,
                            latitude: 0,
                            tujuan:
                                req.body.sekolah == null || "" ? "" : req.body.sekolah,
                            tgl_update: Date.now(),
                            id_user: 1,
                            tgl_create: Date.now(),
                        });
                        if (createStatus) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "Success set kendaraan",
                                },
                            };
                        }
                    }
                } else {
                    const getSm = Number(getDataSm[0].msm.substring(9, 16));
                    const smCode = getSm + 1;

                    const getcharacterNumber = smCode.toString();
                    const getDate = getDataSm[0].msm.substring(6, 8);

                    if (smCode > 999999) {
                        output = {
                            status: {
                                code: 400,
                                message: "Gagal menginput data kode sudah maks di 999999",
                            },
                        };
                    } else {
                        if (dateNow === getDate) {
                            var zeroCode;

                            if (getcharacterNumber.length == 1) {
                                var zeroCode = "00000";
                            } else if (getcharacterNumber.length == 2) {
                                var zeroCode = "0000";
                            } else if (getcharacterNumber.length == 3) {
                                var zeroCode = "000";
                            } else if (getcharacterNumber.length == 4) {
                                var zeroCode = "00";
                            } else if (getcharacterNumber.length == 5) {
                                var zeroCode = "0";
                            } else if (getcharacterNumber.length == 6) {
                                var zeroCode = "";
                            }

                            const createSM = await models.m_sm.create({
                                id_mpd: req.body.id_mpd,
                                id_mitra_pickup: 0,
                                id_mitra: 0,
                                id_mitra_2: 0,
                                msm:
                                    getPerusahaan.id_bu +
                                    "-SJ-" +
                                    dateNow +
                                    "-" +
                                    zeroCode +
                                    smCode,
                                photo: "",
                                tgl_muat: req.body.tgl_muat,
                                tgl_bongkar: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                pembungkus: "-",
                                berat: req.body.berat,
                                qty: req.body.qty,
                                koli: req.body.koli,
                                ikat: req.body.ikat,
                                km: 0,
                                do: req.body.jenis_kiriman,
                                keterangan: req.body.keterangan,
                                kendaraan: req.body.kendaraan,
                                kendaraan_2: req.body.kendaraan,
                                pickup_kontainer: req.body.kendaraan,
                                id_unit: req.body.id_unit,
                                id_unit_2: req.body.id_unit,
                                id_unit_3: req.body.id_unit,
                                id_driver: req.body.id_supir,
                                id_driver_2: req.body.id_supir,
                                id_driver_3: req.body.id_supir,
                                id_helper:
                                    req.body.id_helper == null
                                        ? null
                                        : req.body.id_helper,
                                telp_2: "",
                                seal: "",
                                nama_kapal: "",
                                kapal_berangkat: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                tgl_update: Date.now(),
                                keterangan_ap: "",
                                id_rep: req.body.id_rep,
                                status_date: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                id_bu: getuserbu.id_bu,
                                id_bu_brench: getuserbu.id_bu_brench,
                                id_user: req.user.id,
                            });

                            if (createSM) {
                                const updateDetailPengadaan = req.body.id_helper
                                    ? await models.m_pengadaan_detail.update(
                                          {
                                              id_helper: req.body.id_helper,
                                          },
                                          {
                                              where: {
                                                  id_mpd: req.body.id_mpd,
                                              },
                                          }
                                      )
                                    : {};
                                const getNamaDriver = models.m_driver.findOne({
                                    where: {
                                        id: req.body.id_supir,
                                    },
                                });
                                const createStatus = models.kendaraanstatus.create({
                                    id_kendaraan: req.body.id_unit,
                                    id_pengemudi: req.body.id_supir,
                                    nama_driver: req.body.nama_driver,
                                    id_msm: createSM.id_msm,
                                    kondisi_kendaraan: "No Ready",
                                    action: 1,
                                    empty_load: "on Procees",
                                    keterangan: "On Process penyerahan SM",
                                    customer: "PT. Erlangga Mahameru Pusat",
                                    posisi: "",
                                    longitude: 0,
                                    latitude: 0,
                                    tujuan:
                                        req.body.sekolah == null || ""
                                            ? ""
                                            : req.body.sekolah,
                                    tgl_update: Date.now(),
                                    id_user: 1,
                                    tgl_create: Date.now(),
                                });
                                if (createStatus) {
                                    output = {
                                        status: {
                                            code: 200,
                                            message: "Success set kendaraan",
                                        },
                                    };
                                }
                            }
                        } else {
                            const createSM = await models.m_sm.create({
                                id_mpd: req.body.id_mpd,
                                id_mitra_pickup: 0,
                                id_mitra: 0,
                                id_mitra_2: 0,
                                msm:
                                    getPerusahaan.id_bu +
                                    "-SJ-" +
                                    dateNow +
                                    "-" +
                                    "000001",
                                photo: "",
                                tgl_muat: req.body.tgl_muat,
                                tgl_bongkar: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                pembungkus: "-",
                                berat: req.body.berat,
                                qty: req.body.qty,
                                koli: req.body.koli,
                                ikat: req.body.ikat,
                                km: 0,
                                do: req.body.jenis_kiriman,
                                keterangan: req.body.keterangan,
                                kendaraan: req.body.kendaraan,
                                kendaraan_2: req.body.kendaraan,
                                pickup_kontainer: req.body.kendaraan,
                                id_unit: req.body.id_unit,
                                id_unit_2: req.body.id_unit,
                                id_unit_3: req.body.id_unit,
                                id_driver: req.body.id_supir,
                                id_driver_2: req.body.id_supir,
                                id_driver_3: req.body.id_supir,
                                telp_2: "",
                                seal: "",
                                nama_kapal: "",
                                kapal_berangkat: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                tgl_update: Date.now(),
                                keterangan_ap: "",
                                id_rep: req.body.id_rep,
                                status_date: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                id_bu: getuserbu.id_bu,
                                id_bu_brench: getuserbu.id_bu_brench,
                                id_user: req.user.id,
                            });

                            if (createSM) {
                                const getNamaDriver = models.m_driver.findOne({
                                    where: {
                                        id: req.body.id_supir,
                                    },
                                });
                                const createStatus = models.kendaraanstatus.create({
                                    id_kendaraan: req.body.id_unit,
                                    id_pengemudi: req.body.id_supir,
                                    nama_driver: req.body.nama_driver,
                                    id_msm: createSM.id_msm,
                                    kondisi_kendaraan: "No Ready",
                                    action: 1,
                                    empty_load: "on Procees",
                                    keterangan: "On Process penyerahan SM",
                                    customer: "PT. Erlangga Mahameru Pusat",
                                    posisi: "",
                                    longitude: 0,
                                    latitude: 0,
                                    tujuan:
                                        req.body.sekolah == null || ""
                                            ? ""
                                            : req.body.sekolah,
                                    tgl_update: Date.now(),
                                    id_user: 1,
                                    tgl_create: Date.now(),
                                });
                                if (createStatus) {
                                    output = {
                                        status: {
                                            code: 200,
                                            message: "Success set kendaraan",
                                        },
                                    };
                                }
                            }
                        }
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

exports.getDriverKendaraan = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getDriver = await models.m_driver.findAll({
                where: {
                    jenis_kepemilikan: ["race", "rcn_sewa", "rcn_oncall"],
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            const getKendaraan = await models.kendaraan.findAll({
                where: {
                    jenis_kepemilikan: ["race", "rcn_sewa", "rcn_oncall"],
                    id_bu_brench: req.user.buBrenchid,
                },
            });
            if (getDriver && getKendaraan) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    Driver: getDriver.map((i) => {
                        return {
                            idDriver: i.id,
                            driverName: i.nama,
                            noTelp: i.no_telp,
                        };
                    }),
                    kendaraan: getKendaraan.map((i) => {
                        return {
                            kendaranId: i.id,
                            jenisKendaraan: i.jenis_kendaraan,
                            polisiNumber: i.no_polisi,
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

exports.getSmMapping = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const { limit, offset } = core.getPagination(
                Number(req.query.limit),
                Number(req.query.page)
            );

            const options = {
                pagination: {
                    limit: limit,
                    offset: offset,
                },
                result: {
                    group: [["id_driver"]],
                    where: {
                        id_bu_brench: req.user.buBrenchid,
                        msm: { [Op.startsWith]: "21-SJ-" },
                        id_driver: { [Op.ne]: 0 },
                        is_deleted: 0,
                        id_bu: 21,
                    },
                },
            };

            const [total, getSm] = await Promise.all([
                models.m_sm.findAll(options.result),
                models.m_sm.findAll({ ...options.result }),
            ]);

            if (getSm && getSm.length > 0) {
                models.kendaraanstatus.belongsTo(models.m_sm, {
                    targetKey: "id_msm",
                    foreignKey: "id_msm",
                });
                models.kendaraanstatus.belongsTo(models.kendaraan, {
                    targetKey: "id",
                    foreignKey: "id_kendaraan",
                });
                models.kendaraan.belongsTo(models.kendaraan_jenis_race, {
                    targetKey: "id_kendaraan_jenis",
                    foreignKey: "id_kendaraan_jenis",
                });

                groupedData = {};

                const result = await Promise.all(
                    getSm.map(async (item) => {
                        const getDriv = await models.m_driver.findOne({
                            where: { id: item.id_driver },
                        });

                        const getSm2 = await models.m_sm.findAll({
                            where: { id_driver: item.id_driver },
                        });

                        const getDetail = await models.kendaraanstatus.findAll({
                            order: [["id", "desc"]],
                            where: {
                                id_msm: getSm2.map((i) => i.id_msm),
                            },
                            include: [
                                {
                                    model: models.m_sm,
                                    attributes: [
                                        "msm",
                                        "qty",
                                        "ikat",
                                        "koli",
                                        "berat",
                                        "kendaraan",
                                        "id_mpd",
                                        "do",
                                        "keterangan",
                                        "status_ap",
                                    ],
                                },
                                {
                                    model: models.kendaraan,
                                    attribute: ["id", "id_kendaraan_jenis"],
                                    include: [
                                        {
                                            model: models.kendaraan_jenis_race,
                                            attribute: [
                                                "id_kendaraan_jenis",
                                                "kapasitas",
                                            ],
                                        },
                                    ],
                                },
                            ],
                        });

                        const pengadaanDetail = await models.m_pengadaan_detail.findAll({
                            where: { id_mpd: getSm2.map((i) => i.id_mpd) },
                        });

                        const KendaraanNopol = await models.kendaraan.findAll({
                            where: { id: pengadaanDetail.map((i) => i.id_unit) },
                        });

                        groupedData = Object.values(
                            getDetail.reduce((acc, item) => {
                                const idMsm = item.id_msm;

                                if (!acc[idMsm]) {
                                    acc[idMsm] = {
                                        id_msm: idMsm,
                                        status: item.empty_load,
                                        sm: item.m_sm.msm,
                                        id_mpd: item.m_sm.id_mpd,
                                        nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
                                        jenisKendaraan: item.m_sm.kendaraan,
                                        qty: item.m_sm.qty,
                                        jenis_kiriman: item.m_sm.do,
                                        kapasitas:
                                            item.kendaraan?.kendaraan_jenis_race
                                                ?.kapasitas,
                                        keterangan:
                                            item.m_sm.keterangan == null
                                                ? "-"
                                                : item.m_sm.keterangan,
                                        ikat: item.m_sm.ikat,
                                        koli: item.m_sm.koli,
                                        berat: item.m_sm.berat,
                                        sekolahTujuan: item.tujuan,
                                        position: item.m_sm.status_ap,
                                    };
                                }

                                return acc;
                            }, {})
                        );
                        groupedData = groupedData.filter(
                            (item) => item.status === "on Procees"
                        );
                        groupedData.sort((a, b) => a.position - b.position);
                        const jenisKendaraan =
                            groupedData.length > 0 ? groupedData[0].jenisKendaraan : "";
                        const kapasitass =
                            groupedData.length > 0 ? groupedData[0].kapasitas : "";

                        return {
                            DriverId: getDriv.id,
                            Driver: getDriv.nama,
                            idKendaraan: getSm2.map((i) => i.id_unit)[0],
                            jenisKendaraan: jenisKendaraan,
                            terisi: groupedData.reduce((acc, item) => acc + item.qty, 0),
                            kapasitas: kapasitass,
                            // tipe: getKapasitas.nama_kendaraan,
                            overCapacity:
                                groupedData.reduce((acc, item) => acc + item.qty, 0) >
                                kapasitass,
                            totalSj: groupedData.length,
                            detail: groupedData,
                        };
                    })
                );

                const filteredResult = result.filter((item) => item.totalSj > 0);

                output = {
                    status: { code: 200, message: "Success Get Data" },
                    totalData: filteredResult.length,
                    order: filteredResult,
                };
            } else {
                output = { status: { code: 402, message: "Failed" } };
            }
        }
    } catch (error) {
        output = { status: { code: 500, message: error.message } };
    }

    const errorsFromMiddleware = await customErrorMiddleware(req);

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

// exports.ggetSmMapping2 = async (req, res) => {
//     try {
//         const getUser = await models.users.findOne({
//             where: {
//                 id: req.user.id,
//             },
//         });

//         if (getUser) {
//             const { limit, offset } = core.getPagination(
//                 Number(req.query.limit),
//                 Number(req.query.page)
//             );

//             const options = {
//                 pagination: {
//                     limit: limit,
//                     offset: offset,
//                 },
//                 result: {
//                     group: [["id_driver"]],
//                     where: {
//                         id_bu_brench: req.user.buBrenchid,
//                         msm: { [Op.startsWith]: "21-SJ-" },
//                         id_driver: { [Op.ne]: 0 },
//                         is_deleted: 0,
//                         id_bu: 21,
//                     },
//                 },
//             };

//             const [total, getSm] = await Promise.all([
//                 models.m_sm.findAll(options.result),
//                 models.m_sm.findAll({ ...options.result }),
//             ]);

//             if (getSm && getSm.length > 0) {
//                 models.kendaraanstatus.belongsTo(models.m_sm, {
//                     targetKey: "id_msm",
//                     foreignKey: "id_msm",
//                 });
//                 models.kendaraanstatus.belongsTo(models.kendaraan, {
//                     targetKey: "id",
//                     foreignKey: "id_kendaraan",
//                 });
//                 models.kendaraan.belongsTo(models.kendaraan_jenis_race, {
//                     targetKey: "id_kendaraan_jenis",
//                     foreignKey: "id_kendaraan_jenis",
//                 });

//                 groupedData = {};

//                 const result = await Promise.all(
//                     getSm.map(async (item) => {
//                         const getDriv = await models.m_driver.findOne({
//                             where: { id: item.id_driver },
//                         });

//                         const getSm2 = await models.m_sm.findAll({
//                             where: { id_driver: item.id_driver },
//                         });

//                         const getDetail = await models.kendaraanstatus.findAll({
//                             order: [["id", "desc"]],
//                             where: {
//                                 id_msm: getSm2.map((i) => i.id_msm),
//                             },
//                             limit: 50,
//                             include: [
//                                 {
//                                     model: models.m_sm,
//                                     attributes: [
//                                         "msm",
//                                         "qty",
//                                         "ikat",
//                                         "koli",
//                                         "berat",
//                                         "kendaraan",
//                                         "id_mpd",
//                                         "do",
//                                         "keterangan",
//                                         "status_ap",
//                                     ],
//                                 },
//                                 {
//                                     model: models.kendaraan,
//                                     attribute: ["id", "id_kendaraan_jenis"],
//                                     include: [
//                                         {
//                                             model: models.kendaraan_jenis_race,
//                                             attribute: [
//                                                 "id_kendaraan_jenis",
//                                                 "kapasitas",
//                                             ],
//                                         },
//                                     ],
//                                 },
//                             ],
//                         });

//                         const pengadaanDetail = await models.m_pengadaan_detail.findAll({
//                             where: { id_mpd: getSm2.map((i) => i.id_mpd) },
//                         });

//                         const KendaraanNopol = await models.kendaraan.findAll({
//                             where: { id: pengadaanDetail.map((i) => i.id_unit) },
//                         });

//                         groupedData = Object.values(
//                             getDetail.reduce((acc, item) => {
//                                 const idMsm = item.id_msm;

//                                 if (!acc[idMsm]) {
//                                     acc[idMsm] = {
//                                         id_msm: idMsm,
//                                         status: item.empty_load,
//                                         sm: item.m_sm.msm,
//                                         id_mpd: item.m_sm.id_mpd,
//                                         nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
//                                         jenisKendaraan: item.m_sm.kendaraan,
//                                         qty: item.m_sm.qty,
//                                         jenis_kiriman: item.m_sm.do,
//                                         kapasitas:
//                                             item.kendaraan?.kendaraan_jenis_race
//                                                 ?.kapasitas,
//                                         keterangan:
//                                             item.m_sm.keterangan == null
//                                                 ? "-"
//                                                 : item.m_sm.keterangan,
//                                         ikat: item.m_sm.ikat,
//                                         koli: item.m_sm.koli,
//                                         berat: item.m_sm.berat,
//                                         sekolahTujuan: item.tujuan,
//                                         position: item.m_sm.status_ap,
//                                     };
//                                 }

//                                 return acc;
//                             }, {})
//                         );
//                         groupedData = groupedData.filter(
//                             (item) => item.status === "on Procees"
//                         );
//                         groupedData.sort((a, b) => a.position - b.position);
//                         const jenisKendaraan =
//                             groupedData.length > 0 ? groupedData[0].jenisKendaraan : "";
//                         const kapasitass =
//                             groupedData.length > 0 ? groupedData[0].kapasitas : "";

//                         return {
//                             DriverId: getDriv.id,
//                             Driver: getDriv.nama,
//                             idKendaraan: getSm2.map((i) => i.id_unit)[0],
//                             jenisKendaraan: jenisKendaraan,
//                             terisi: groupedData.reduce((acc, item) => acc + item.qty, 0),
//                             kapasitas: kapasitass,
//                             // tipe: getKapasitas.nama_kendaraan,
//                             overCapacity:
//                                 groupedData.reduce((acc, item) => acc + item.qty, 0) >
//                                 kapasitass,
//                             totalSj: groupedData.length,
//                             detail: groupedData,
//                         };
//                     })
//                 );

//                 const filteredResult = result.filter((item) => item.totalSj > 0);

//                 output = {
//                     status: { code: 200, message: "Success Get Data" },
//                     totalData: filteredResult.length,
//                     order: filteredResult,
//                 };
//             } else {
//                 output = { status: { code: 402, message: "Failed" } };
//             }
//         }
//     } catch (error) {
//         output = { status: { code: 500, message: error.message } };
//     }

//     const errorsFromMiddleware = await customErrorMiddleware(req);

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output);
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
//     }
// };

exports.ggetSmMapping2 = async (req, res) => {
    let output = {}; // Initialize output variable
    
    try {
        // Validate user exists
        const getUser = await models.users.findOne({
            where: {
                id: req?.user?.id // Add null check for req.user
            },
        });

        if (!getUser) {
            output = { 
                status: { 
                    code: 401, 
                    message: "User not found or unauthorized" 
                } 
            };
            return;
        }

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const options = {
            pagination: {
                limit: limit,
                offset: offset,
            },
            result: {
                group: [["id_driver"]],
                where: {
                    id_bu_brench: req.user.buBrenchid,
                    msm: { [Op.startsWith]: "21-SJ-" },
                    id_driver: { [Op.ne]: 0 },
                    is_deleted: 0,
                    id_bu: 21,
                },
            },
        };

        // Get SM data
        const [total, getSm] = await Promise.all([
            models.m_sm.findAll(options.result),
            models.m_sm.findAll({ ...options.result }),
        ]);

        if (!getSm || getSm.length === 0) {
            output = { 
                status: { 
                    code: 402, 
                    message: "No SM data found" 
                } 
            };
            return;
        }

        // Set up model relationships
        models.kendaraanstatus.belongsTo(models.m_sm, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });
        models.kendaraanstatus.belongsTo(models.kendaraan, {
            targetKey: "id",
            foreignKey: "id_kendaraan",
        });
        models.kendaraan.belongsTo(models.kendaraan_jenis_race, {
            targetKey: "id_kendaraan_jenis",
            foreignKey: "id_kendaraan_jenis",
        });

        // Process each SM record
        const result = await Promise.all(
            getSm.map(async (item) => {
                if (!item.id_driver) {
                    return null; // Skip items without driver ID
                }

                const getDriv = await models.m_driver.findOne({
                    where: { id: item.id_driver },
                });

                if (!getDriv) {
                    return null; // Skip if driver not found
                }

                const getSm2 = await models.m_sm.findAll({
                    where: { id_driver: item.id_driver },
                });

                if (!getSm2 || getSm2.length === 0) {
                    return null;
                }

                const getDetail = await models.kendaraanstatus.findAll({
                    order: [["id", "desc"]],
                    where: {
                        id_msm: getSm2.map((i) => i.id_msm),
                    },
                    limit: 50,
                    include: [
                        {
                            model: models.m_sm,
                            attributes: [
                                "msm",
                                "qty",
                                "ikat",
                                "koli",
                                "berat",
                                "kendaraan",
                                "id_mpd",
                                "do",
                                "keterangan",
                                "status_ap",
                            ],
                        },
                        {
                            model: models.kendaraan,
                            attribute: ["id", "id_kendaraan_jenis"],
                            include: [
                                {
                                    model: models.kendaraan_jenis_race,
                                    attribute: [
                                        "id_kendaraan_jenis",
                                        "kapasitas",
                                    ],
                                },
                            ],
                        },
                    ],
                });

                const pengadaanDetail = await models.m_pengadaan_detail.findAll({
                    where: { 
                        id_mpd: getSm2.map((i) => i.id_mpd).filter(id => id != null) 
                    },
                });

                const KendaraanNopol = await models.kendaraan.findAll({
                    where: { 
                        id: pengadaanDetail.map((i) => i.id_unit).filter(id => id != null) 
                    },
                });

                // Group and process detail data
                let groupedData = Object.values(
                    getDetail.reduce((acc, item) => {
                        if (!item || !item.id_msm || !item.m_sm) return acc;

                        const idMsm = item.id_msm;
                        if (!acc[idMsm]) {
                            acc[idMsm] = {
                                id_msm: idMsm,
                                status: item.empty_load,
                                sm: item.m_sm.msm,
                                id_mpd: item.m_sm.id_mpd,
                                nopol: KendaraanNopol[0]?.no_polisi || '-',
                                jenisKendaraan: item.m_sm.kendaraan,
                                qty: item.m_sm.qty || 0,
                                jenis_kiriman: item.m_sm.do,
                                kapasitas: item.kendaraan?.kendaraan_jenis_race?.kapasitas || 0,
                                keterangan: item.m_sm.keterangan || "-",
                                ikat: item.m_sm.ikat || 0,
                                koli: item.m_sm.koli || 0,
                                berat: item.m_sm.berat || 0,
                                sekolahTujuan: item.tujuan || "-",
                                position: item.m_sm.status_ap || 0,
                            };
                        }
                        return acc;
                    }, {})
                );

                // Filter and sort data
                groupedData = groupedData
                    .filter(item => item.status === "on Procees")
                    .sort((a, b) => (a.position || 0) - (b.position || 0));

                const jenisKendaraan = groupedData[0]?.jenisKendaraan || "";
                const kapasitass = groupedData[0]?.kapasitas || 0;
                const totalQty = groupedData.reduce((acc, item) => acc + (item.qty || 0), 0);

                return {
                    DriverId: getDriv.id,
                    Driver: getDriv.nama,
                    idKendaraan: getSm2[0]?.id_unit || null,
                    jenisKendaraan,
                    terisi: totalQty,
                    kapasitas: kapasitass,
                    overCapacity: totalQty > kapasitass,
                    totalSj: groupedData.length,
                    detail: groupedData,
                };
            })
        );

        // Filter out null results and empty SJs
        const filteredResult = result.filter(item => item && item.totalSj > 0);

        output = {
            status: { 
                code: 200, 
                message: "Success Get Data" 
            },
            totalData: filteredResult.length,
            order: filteredResult,
        };

    } catch (error) {
        output = { 
            status: { 
                code: 500, 
                message: error.message 
            } 
        };
    }

    // Handle middleware errors and send response
    const errorsFromMiddleware = await customErrorMiddleware(req);

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

// exports.ggetSmMapping2 = async (req, res) => {
//     try {
//         const getUser = await models.users.findOne({
//             where: { id: req.user.id }
//         });

//         if (getUser) {
//             const { limit, offset } = core.getPagination(Number(req.query.limit) || 10, Number(req.query.page) || 1);

//             // Ensure the associations are properly established
//             models.kendaraanstatus.belongsTo(models.m_sm, { targetKey: 'id_msm', foreignKey: 'id_msm' });
//             models.kendaraanstatus.belongsTo(models.kendaraan, { targetKey: 'id', foreignKey: 'id_kendaraan' });
//             models.kendaraan.belongsTo(models.kendaraan_jenis_race, { targetKey: 'id_kendaraan_jenis', foreignKey: 'id_kendaraan_jenis' });

//             const options = {
//                 limit: limit,
//                 offset: offset,
//                 where: {
//                     id_bu_brench: req.user.buBrenchid,
//                     msm: { [Op.startsWith]: '21-' },
//                     id_driver: { [Op.ne]: 0 },
//                     is_deleted: 0,
//                     id_bu: 21,
//                 },
//                 group: [['id_driver']],
//             };

//             const getSm = await models.m_sm.findAll(options);

//             if (getSm && getSm.length > 0) {
//                 const result = await Promise.all(getSm.map(async (item) => {
//                     // Fetch all necessary data in a single Promise.all call
//                     const [getSm2, getDriv, pengadaanDetail] = await Promise.all([
//                         models.m_sm.findAll({ where: { id_driver: item.id_driver } }),
//                         models.m_driver.findOne({ where: { id: item.id_driver } }),
//                         models.m_pengadaan_detail.findAll({
//                             where: { id_mpd: models.m_sm.findAll({ where: { id_driver: item.id_driver } }).map(i => i.id_mpd) }
//                         })
//                     ]);

//                     const [getDetail, KendaraanNopol] = await Promise.all([
//                         models.kendaraanstatus.findAll({
//                             order: [['id', 'desc']],
//                             where: {
//                                 id_msm: getSm2.map((i) => i.id_msm),
//                             },
//                             include: [
//                                 {
//                                     model: models.m_sm,
//                                     attributes: ['msm', 'qty', 'ikat', 'koli', 'berat', 'kendaraan', 'id_mpd', 'do', 'keterangan', 'status_ap'],
//                                 },
//                                 {
//                                     model: models.kendaraan,
//                                     attributes: ['id', 'id_kendaraan_jenis'],
//                                     include: [
//                                         {
//                                             model: models.kendaraan_jenis_race,
//                                             attributes: ['kapasitas']
//                                         }
//                                     ]
//                                 },
//                             ]
//                         }),
//                         models.kendaraan.findAll({
//                             where: { id: pengadaanDetail.map((i) => i.id_unit) }
//                         })
//                     ]);

//                     const groupedData = getDetail.reduce((acc, item) => {
//                         const idMsm = item.id_msm;

//                         if (!acc[idMsm]) {
//                             acc[idMsm] = {
//                                 id_msm: idMsm,
//                                 status: item.empty_load,
//                                 sm: item.m_sm.msm,
//                                 id_mpd: item.m_sm.id_mpd,
//                                 nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
//                                 jenisKendaraan: item.m_sm.kendaraan,
//                                 qty: item.m_sm.qty,
//                                 jenis_kiriman: item.m_sm.do,
//                                 kapasitas: item.kendaraan?.kendaraan_jenis_race?.kapasitas,
//                                 keterangan: item.m_sm.keterangan == null ? "-" : item.m_sm.keterangan,
//                                 ikat: item.m_sm.ikat,
//                                 koli: item.m_sm.koli,
//                                 berat: item.m_sm.berat,
//                                 sekolahTujuan: item.tujuan,
//                                 position: item.m_sm.status_ap,
//                             };
//                         }

//                         return acc;
//                     }, {});

//                     const filteredGroupedData = Object.values(groupedData).filter(item => item.status === 'on Procees');
//                     filteredGroupedData.sort((a, b) => a.position - b.position);

//                     const jenisKendaraan = filteredGroupedData.length > 0 ? filteredGroupedData[0].jenisKendaraan : '';
//                     const kapasitas = filteredGroupedData.length > 0 ? filteredGroupedData[0].kapasitas : '';

//                     return {
//                         DriverId: getDriv.id,
//                         Driver: getDriv.nama,
//                         idKendaraan: getSm2.map((i) => i.id_unit)[0],
//                         jenisKendaraan: jenisKendaraan,
//                         terisi: filteredGroupedData.reduce((acc, item) => acc + item.qty, 0),
//                         kapasitas: kapasitas,
//                         overCapacity: filteredGroupedData.reduce((acc, item) => acc + item.qty, 0) > kapasitas,
//                         totalSj: filteredGroupedData.length,
//                         detail: filteredGroupedData,
//                     };
//                 }));

//                 const filteredResult = result.filter(item => item.totalSj > 0);

//                 output = {
//                     status: { code: 200, message: 'Success Get Data' },
//                     totalData: filteredResult.length,
//                     order: filteredResult
//                 };
//             } else {
//                 output = { status: { code: 402, message: 'Failed' } };
//             }
//         }
//     } catch (error) {
//         output = { status: { code: 500, message: error.message } };
//     }

//     const errorsFromMiddleware = await customErrorMiddleware(req);

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output);
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
//     }
// };

// exports.ggetSmMapping2 = async (req, res) => {
//     try {

//         // const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         if (getUser) {
//             const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

//             const options = {
//                 pagination: {
//                     limit: 200,
//                     offset: offset,
//                 },
//                 result: {
//                     group: [['id_driver']],
//                     // group: [Sequelize.fn('DATE', Sequelize.col('tgl_muat'))],
//                     where: {
//                         id_bu_brench: req.user.buBrenchid,
//                         msm: {
//                             [Op.like]: `${'21-'}%`
//                         },

//                         id_driver: { [Op.ne]: 0 },
//                         // tgl_update: {
//                         //     [Op.between]: ['2022-12-01', Date()] // Replace '2022-01-01' with your start date
//                         // },
//                         is_deleted: 0,
//                         id_bu: 21,
//                         // tgl_muat: {
//                         //     [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000),
//                         // },

//                     },
//                 }
//             }
//             const [total, getSm] = await Promise.all([
//                 models.m_sm.findAll({ ...options.result }),
//                 models.m_sm.findAll({ ...options.pagination, ...options.result })
//             ])

//             if (getSm) {
//                 models.kendaraanstatus.belongsTo(models.m_sm, { targetKey: 'id_msm', foreignKey: 'id_msm' });

//                 // let no = (getSm.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0
//                 let groupedData = [];
//                 const result = await Promise.all(getSm.map(async (item) => {

//                     const getDriv = await models.m_driver.findOne(
//                         {
//                             where: {
//                                 id: item.id_driver
//                             }
//                         }
//                     )
//                     const getSm2 = await models.m_sm.findAll(
//                         {
//                             where: {
//                                 id_driver: item.id_driver,
//                                 // tgl_muat: {
//                                 //     [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000),
//                                 // },
//                             }
//                         }
//                     )
//                     const getDetail = await models.kendaraanstatus.findAll(
//                         {
//                             order: [['id', 'desc']],
//                             // group: [['id_msm']],
//                             where: {
//                                 id_msm: getSm2.map((i) => i.id_msm),
//                                 // empty_load: 'on Procees',
//                                 // tgl_create: {
//                                 //     [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000),
//                                 // },

//                             },
//                             include: [
//                                 {
//                                     model: models.m_sm,
//                                     attributes: ['msm', 'qty', 'ikat', 'koli', 'berat', 'kendaraan', 'id_mpd', 'do', 'keterangan'],

//                                 },
//                                 // {
//                                 //     model: models.kendaraan,
//                                 //     attributes: ['no_polisi', 'jenis_kendaraan']
//                                 // }
//                             ]
//                         }
//                     )

//                     const pengadaanDetail = await models.m_pengadaan_detail.findAll(
//                         {
//                             where: {
//                                 id_mpd: getSm2.map((i) => i.id_mpd)
//                             }
//                         }
//                     )

//                     const KendaraanNopol = await models.kendaraan.findAll(
//                         {
//                             where: {
//                                 id: pengadaanDetail.map((i) => i.id_unit)
//                             }
//                         }
//                     )
//                     const getKendaraan = await models.kendaraan.findOne(
//                         {
//                             where: {
//                                 id: getSm.map((i) => i.id_unit)
//                             }
//                         }
//                     )
//                     const getKapasitas = await models.kendaraan_jenis_race.findOne(
//                         {
//                             where: {
//                                 id_kendaraan_jenis: getKendaraan.id_kendaraan_jenis
//                             }
//                         }
//                     )

//                     // const getOnproceesDaa = await models.kendaraanstatus.findAll(
//                     //     {
//                     //         where:{
//                     //             empty_load:'on Procees',
//                     //             id_msm:getSm2.id_msm
//                     //         }
//                     //     }
//                     // )

//                     groupedData = Object.values(getDetail.reduce((acc, item) => {
//                         const idMsm = item.id_msm;

//                         if (!acc[idMsm]) {
//                             acc[idMsm] = {
//                                 id_msm: idMsm,
//                                 // sekolah: item.tujuan,
//                                 status: item.empty_load,
//                                 sm: item.m_sm.msm,
//                                 id_mpd: item.m_sm.id_mpd,
//                                 nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
//                                 jenisKendaraan: item.m_sm.kendaraan,
//                                 qty: item.m_sm.qty,
//                                 jenis_kiriman: item.m_sm.do,
//                                 keterangan: item.m_sm.keterangan == null ? "-" : item.m_sm.keterangan,
//                                 ikat: item.m_sm.ikat,
//                                 koli: item.m_sm.koli,
//                                 berat: item.m_sm.berat,
//                                 sekolahTujuan: item.tujuan

//                             };
//                         }

//                         return acc;
//                     }, {}));
//                     groupedData = groupedData.filter(item => item.status === 'on Procees');

//                     return {
//                         // no: no++,
//                         DriverId: getDriv.id,
//                         Driver: getDriv.nama,
//                         idKendaraan: getSm2.map((i) => i.id_unit)[0],
//                         jenisKendaraan: getSm2.map((i) => i.kendaraan)[0],
//                         terisi: groupedData.reduce((acc, item) => acc + item.qty, 0),
//                         kapasitas: getKapasitas.kapasitas,
//                         overCapacity: groupedData.reduce((acc, item) => acc + item.qty, 0) > getKapasitas.kapasitas ? true : false,
//                         totalSj: groupedData.length,
//                         detail: groupedData,

//                     }
//                 }))
//                 const filteredResult = result.filter(item => item.totalSj > 0);
//                 output = {
//                     status: {
//                         code: 200,
//                         message: 'Success Get Data'
//                     },
//                     // data: getSm

//                     totalData: filteredResult.length,
//                     order: filteredResult

//                 }
//             }
//             else {
//                 output = {
//                     status: {
//                         code: 402,
//                         message: 'failed'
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
exports.getListSekolah = async (req, res) => {
    try {
        const getSekolah = await models.alamat.findAll({
            where: {
                id_customer: 1,
                jabatan: "Sales Erlangga",
            },
        });
        if (getSekolah) {
            output = {
                status: {
                    code: 200,
                    message: "Succes Get Data",
                },
                data: getSekolah.map((i) => {
                    return {
                        sekolah: i.pic,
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

const { Op } = require("sequelize");

exports.getSm2 = async (req, res) => {
  try {
    const getUser = await models.users.findOne({ where: { id: req.user.id } });
    if (!getUser) {
      return res.status(404).send({ status: { code: 404, message: "User not found" } });
    }

    // Branch mapping
    const branchMapping = {
      "Race Jakarta": ["JKT", "DKID", "JKT2", "DKIR", "BKS", "JKT5", "BNT", "BGR", "JKTD", "JKTR", "BES"],
      "Race Yogyakarta": ["YGY", "JOG"],
      "Race Surabaya": ["SBY", "SBY1", "SBY2", "SUB"],
      "Race Semarang": ["SMG", "SMG2"],
      "Race Pekanbaru": ["PKB", "PKU"],
      "Race Medan": ["MDN", "MDN1", "MDN2", "SNT"],
      "Race Malang": ["MLG"],
      "Race Makassar": ["SLW", "MKS"],
      "Race Madiun": ["MDU"],
      "Race Bandung": ["BDG", "BDG1", "BDG2"],
      "Race Bali": ["BLI"],
      "Race Padang": ["PDG"],
      "Race Aceh": ["NAD"],
      "Race Lampung": ["LMP"],
      "Race Samarinda": ["KLM"],
      "Race Cirebon": ["CRB"],
      "Race Palembang": ["SBS", "PLM"],
      "Race Pontianak": ["PTK"],
      "Race Surakarta": ["SKA"],
      "Race Manado": ["MDO"],
    };
    const caabangRace = branchMapping[req.user.buBrench] || [];

    const { limit = 10, page = 1, tgl_start, tgl_end, keyword, sekolahTujuan, cabang, sales, status } = req.query;
    const { offset } = core.getPagination(Number(limit), Number(page));

    // Query utama ke database dengan optimasi
    const getData = await models.m_sm.findAndCountAll({
      distinct: true,
      order: [["id_msm", "desc"]],
      where: {
        is_deleted: 0,
        id_bu: 21,
        id_bu_brench: req.user.buBrenchid,
        msm: { [Op.like]: `${21}%` },
        ...(tgl_start && tgl_end
          ? { tgl_muat: { [Op.between]: [new Date(tgl_start), new Date(tgl_end)] } }
          : {}),
        ...(keyword ? { msm: { [Op.like]: `%${keyword}%` } } : {}),
      },
      limit,
      offset,
      include: [
        {
          model: models.m_pengadaan_detail,
          required: true,
          as: "m_pengadaan_detail",
          include: [
            {
              model: models.alamat,
              as: "alamat",
              where: { pic: { [Op.like]: `%${sekolahTujuan || ""}%` } },
              required: false,
            },
            {
              model: models.m_pengadaan,
              as: "m_pengadaan",
              where: {
                id_customer: 1,
                mp_ref: { [Op.like]: `%${cabang || ""}%` },
                ph: { [Op.like]: `%${sales || ""}%` },
              },
              required: false,
              include: [{ model: models.customer }],
            },
          ],
        },
        { model: models.m_driver, required: false },
        { model: models.kendaraan, as: "unit", required: false },
        {
          model: models.kendaraanstatus,
          required: false,
          where: { empty_load: { [Op.like]: `%${status || ""}%` } },
        },
      ],
    });

    // Optimasi pengolahan data tanpa looping berat
    const result = getData.rows.map((item, index) => {
      const destinationMuat = branchMapping[item.m_pengadaan_detail?.m_pengadaan?.mp_ref] || "Jakarta";
      const destinationBongkar = item.m_pengadaan_detail?.alamat?.kota || "-";

      return {
        no: offset + index + 1,
        idMsm: item.id_msm,
        sm: item.msm,
        sp: item.m_pengadaan_detail?.m_pengadaan?.msp || "-",
        jenis_kiriman: item.do,
        keterangan: item.keterangan || "-",
        service: item.m_pengadaan_detail?.m_pengadaan?.service || "-",
        qty: item.qty,
        koli: item.koli,
        ikat: item.ikat,
        alamatBongkar: item.m_pengadaan_detail?.alamat?.alamat || "-",
        sekolahTujuan: item.m_pengadaan_detail?.alamat?.pic || "-",
        salesErl: item.m_pengadaan_detail?.m_pengadaan?.ph || "-",
        cabangErl: item.m_pengadaan_detail?.m_pengadaan?.mp_ref || "-",
        pickupDate: core.moment(item.tgl_muat).format("YYYY-MM-DD"),
        destination: `${destinationMuat} -> ${destinationBongkar}`,
        driver: item.m_driver?.nama || "-",
        nopol: item.unit?.no_polisi || "-",
        jenis_kendaraan: item.unit?.jenis_kendaraan || "-",
        receiveSJ: item.kendaraanstatuses?.[0]?.empty_load || "Belum Di receive",
      };
    });

    const output = {
      status: { code: 200, message: "Success get Data" },
      data: {
        totalData: getData.count,
        totalPage: Math.ceil(getData.count / limit),
        limit: Number(limit),
        currentPage: Number(page),
        order: result,
      },
    };

    res.status(200).send(output);
  } catch (error) {
    res.status(500).send({ status: { code: 500, message: error.message } });
  }
};

exports.getSm2_old = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            models.m_sm.belongsTo(models.m_pengadaan_detail, {
                targetKey: "id_mpd",
                foreignKey: "id_mpd",
            });
            models.m_sm.hasMany(models.kendaraanstatus, {
                targetKey: "id_msm",
                foreignKey: "id_msm",
            });
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
            });
            if (!models.m_sm.associations.unit) {
                models.m_sm.belongsTo(models.kendaraan, {
                    targetKey: "id",
                    foreignKey: "id_unit",
                    as: "unit",
                });
            }
            models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
                targetKey: "id_mp",
                foreignKey: "id_mp",
            });
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
            });

            models.m_pengadaan.belongsTo(models.customer, {
                targetKey: "id_customer",
                foreignKey: "id_customer",
            });

            const { limit, offset } = core.getPagination(
                Number(req.query.limit),
                Number(req.query.page)
            );

            var caabangRace;
            // console.log(req.user.buBrench)
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "JKTD",
                        "JKTR",
                        "BES"
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY","JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY1", "SBY2","SUB"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2","SNT"];
                    break;
                case "Race Malang":
                    caabangRace = "MLG";
                    break;
                case "Race Makassar":
                    caabangRace = ["SLW","MKS"];
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "CRB";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDO";
                    break;

                default:
                    caabangRace = ""; // Set a default value or handle it according to your requirements
            }

            const getData = await models.m_sm.findAndCountAll({
                distinct: true,
                // required: true,
                order: [["id_msm", "desc"]],
                where: {
                    // ...req.query.tgl_start && req.query.tgl_end ? {
                    //     tgl_update: {
                    //         [Op.between]: [
                    //             new Date(req.query.tgl_start), // Tanggal mulai
                    //             new Date(req.query.tgl_end)    // Tanggal akhir
                    //         ]
                    //     }
                    // } : {},

                    ...(req.query.tgl_start && req.query.tgl_end
                        ? {
                              tgl_muat: {
                                  [Op.between]: [
                                      new Date(req.query.tgl_start).setHours(0, 0, 0, 0),
                                      new Date(req.query.tgl_end).setHours(
                                          23,
                                          59,
                                          59,
                                          999
                                      ),
                                  ],
                              },
                          }
                        : {}),

                    // ...req.query.tglSm ? {
                    //     tgl_update: {
                    //         [Op.gte]: new Date(req.query.tglSm), // Assuming req.query.tglSm is a valid date string
                    //         [Op.lt]: new Date(new Date(req.query.tglSm).getTime() + 24 * 60 * 60 * 1000) // Add 24 hours to cover the entire day
                    //     },
                    // } : {
                    //     tgl_update: {
                    //         [Op.between]: ['2022-12-01', Date()] // Replace '2022-01-01' with your start date
                    //     },
                    // },
                    is_deleted: 0,
                    id_bu: 21,
                    id_bu_brench: req.user.buBrenchid,
                    msm: {
                        [Op.like]: `${21}%`,
                    },
                    ...(req.query.keyword
                        ? {
                              [Op.or]: [
                                  {
                                      msm: {
                                          [Op.like]: `%${req.query.keyword}%`,
                                      },
                                  },
                              ],
                          }
                        : {}),
                },
                limit: limit,
                offset: offset,
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        required: true,
                        as: "m_pengadaan_detail",
                        include: [
                            {
                                model: models.alamat,
                                as: "alamat",
                                // required: true,
                                where: {
                                    pic: {
                                        [Op.like]: `%${req.query.sekolahTujuan || ""}%`,
                                    },
                                },
                            },
                            {
                                model: models.m_pengadaan,
                                as: "m_pengadaan",
                                // required: true,
                                where: {
                                    id_customer: 1,
                                    mp_ref: {
                                        [Op.like]: `%${req.query.cabang || ""}%`,
                                    },
                                    ph: {
                                        [Op.like]: `%${req.query.sales || ""}%`,
                                    },
                                },
                                include: [
                                    {
                                        model: models.customer,
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        model: models.m_driver,
                    },
                    {
                        model: models.kendaraan,
                        as: "unit",
                    },
                    {
                        model: models.kendaraanstatus,
                        where: {
                            empty_load: {
                                [Op.like]: `%${req.query.status || ""}%`,
                            },
                        },
                    },
                ],
            });

            // const getSales = await models.m_pengadaan_detail.findAll(
            //     {
            //         where: {

            //             [Op.and]: [
            //                 Sequelize.literal("NOT m_pengadaan.ph REGEXP '[0-9]'")
            //             ]
            //             // '$m_pengadaan.ph$': {

            //             // },

            //         },
            //         include: [
            //             {
            //                 model: models.m_pengadaan,
            //                 group: [['ph']],

            //             }
            //         ]
            //     }
            // )

            // const salesList = getSales.map(i => ({ sales: i.m_pengadaan.ph }));
            // const uniqueSalesList = [...new Set(salesList.map(item => item.sales))];
            // const resultSales = uniqueSalesList.map(sales => ({
            //     sales: sales
            // }));
            // const getSekolah = await models.alamat.findAll(
            //     {
            //         where: {
            //             id_customer: 1,
            //             jabatan: 'Sales Erlangga'
            //         }
            //     }
            // )
            // const uniqueSekolahList = [...new Set(getSekolah.map(item => item.pic))];
            // const resultSekolahh = uniqueSekolahList.map(pic => ({
            //     sekolah: pic
            // }));
            // const totalData = totalDataQuery;
            if (getData.rows) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;

                const result = await Promise.all(
                    getData.rows.map(async (item, index) => {
                        const noFaktur = await models.m_pengadaan_race.findAll({
                            where: {
                                status_sp: item.m_pengadaan_detail.id_mpd,
                            },
                        });
                        const getReceive = await models.m_sm_receive.findOne({
                            where: {
                                id_msm: item.id_msm,
                            },
                        });
                        var destinationMuat;
                        switch (item.m_pengadaan_detail.m_pengadaan.mp_ref) {
                            case "JKT":
                            case "DKID":
                            case "JKT2":
                            case "DKIR":
                            case "BKS":
                            case "JKT5":
                            case "BES":
                                destinationMuat = "Jakarta";
                                break;

                            case "SBY":
                            case "SBY1":
                            case "SBY2":
                            case "SUB":
                                destinationMuat = "Surabaya";
                                break;

                            case "SMG":
                            case "SMG2":
                                destinationMuat = "Semarang";
                                break;

                            case "BDG":
                            case "BDG1":
                            case "BDG2":
                                destinationMuat = "Bandung";
                                break;

                            case "MDN":
                            case "MDN1":
                            case "MDN2":
                            case "SNT":    
                                destinationMuat = "Medan";
                                break;

                            case "NAD":
                                destinationMuat = "Aceh";
                                break;

                            case "SLW":
                            case "MKS":
                                destinationMuat = "Sulawesi";
                                break;

                            case "PKB":
                            case "PKU":
                                destinationMuat = "Pekanbaru";
                                break;
                            case "MLG":
                                destinationMuat = "Malang";
                                break;

                            case "KLM":
                                destinationMuat = "Kalimantan";
                                break;

                            case "YGY":
                            case "JOG":
                                destinationMuat = "Yogyakarta";
                                break;

                            case "BLI":
                                destinationMuat = "Bali";
                                break;

                            case "PTK":
                                destinationMuat = "Pontianak";
                                break;
                            case "MDU":
                                destinationMuat = "Madiun";
                                break;
                            case "SKA":
                                destinationMuat = "Surakarta";
                                break;
                            case "MDO":
                                destinationMuat = "Manado";
                                break;
                            case "PDG":
                                destinationMuat = "Padang";
                                break;
                            case "":
                                destinationMuat = "Jakarta";
                                break;

                            default:
                                destinationMuat = "Jakarta"; // Set a default value or handle it according to your requirements
                        }

                        var destinationBongkar =
                            item.m_pengadaan_detail.alamat == null
                                ? "-"
                                : item.m_pengadaan_detail.alamat.kota;

                        const reversedStatuses = item.kendaraanstatuses
                            ? item.kendaraanstatuses.reverse()
                            : [];
                        const emptyLoadValue =
                            reversedStatuses.length > 0
                                ? reversedStatuses[0].empty_load
                                : null;
                        const getDataPengadaan = await models.m_pengadaan.findOne({
                            where: {
                                id_mp: item.m_pengadaan_detail.id_mp,
                            },
                        });
                        const getType = getDataPengadaan.msp.startsWith("21-RO-") ? 0 : 1;
                        return {
                            no: startIndex + index,
                            idMsm: item.id_msm,
                            sm: item.msm,
                            sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
                            fakturErl: noFaktur.map((i) => i.referensi).join(","),
                            receiveDate:
                                noFaktur.map((i) =>
                                    core.moment(i.receivedekspdate).format("YYYY-MM-DD")
                                )[0] == "1900-01-01"
                                    ? "-"
                                    : noFaktur.map((i) =>
                                          core
                                              .moment(i.receivedekspdate)
                                              .format("YYYY-MM-DD")
                                      )[0],
                            sp: item.m_pengadaan_detail?.m_pengadaan?.msp,
                            jenis_kiriman: item.do,
                            keterangan: item.keterangan == null ? "-" : item.keterangan,
                            // customer: item.m_pengadaan_detail?.m_pengadaan?.customer.nama_perusahaan,
                            service: item.m_pengadaan_detail?.m_pengadaan?.service,
                            qty: item.qty,
                            koli: item.koli,
                            ikat: item.ikat,
                            jumlahFaktur: noFaktur.map((i) => i.referensi).length,
                            alamatBongkar:
                                item.m_pengadaan_detail.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.alamat.alamat,
                            sekolahTujuan:
                                item.m_pengadaan_detail.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.alamat.pic,
                            salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
                            cabangErl: item.m_pengadaan_detail.m_pengadaan.mp_ref,
                            pickupDate: core.moment(item.tgl_muat).format("YYYY-MM-DD"),
                            destination: destinationMuat + " -> " + destinationBongkar,
                            driver:
                                item.m_driver == null
                                    ? "-"
                                    : item.m_driver.nama == null
                                    ? "-"
                                    : item.m_driver.nama,
                            nopol: item.unit == null ? "-" : item.unit.no_polisi,
                            jenis_kendaraan:
                                item.unit == null ? "-" : item.unit.jenis_kendaraan,
                            receiveSJ:
                                getReceive == null
                                    ? "Belum Di receive"
                                    : getReceive.status,
                            customer:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.customer == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.customer
                                          .nama_perusahaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.customer
                                          .nama_perusahaan,
                            statusKiriman: emptyLoadValue,
                            retur: getType,
                            // data: item

                            // data: item
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    data: {
                        totalData: getData.count,
                        totalPage: Math.ceil(getData.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        // sales: resultSales,
                        // sekolah: resultSekolahh,
                        order: result,
                    },
                };
            }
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

const { Sequelize } = require("sequelize");

exports.getFilterSm = async (req, res) => {
    try {
        let whereClause = {};
        if (req.query.cabang) {
            whereClause.cabangid = req.query.cabang;
        }

        // Mengambil sales dalam satu query
        const getSales = await models.m_pengadaan_race.findAll({
            attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("pic_divisi")), "sales"]],
            where: whereClause,
            limit: 100,
        });

        // Mengambil sekolah (penerima) dengan limit 100
        const getSekolah = await models.m_pengadaan_race.findAll({
            attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("penerima")), "sekolah"]],
            where: whereClause,
            limit: 100,
        });

        const sales = getSales.map((i) => ({ sales: i.sales }));
        const sekolah = getSekolah.map((i) => ({ sekolah: i.sekolah }));

        const output = {
            status: { code: 200, message: "Success Get Data" },
            sales,
            sekolah,
        };

        res.status(200).send(output);
    } catch (error) {
        res.status(500).send({ status: { code: 500, message: error.message } });
    }
};



exports.getFilterSm_old = async (req, res) => {
    try {
        let whereClause = {};

        // Only add cabangid to where clause if it's defined and has a value
        if (req.query.cabang && req.query.cabang !== "") {
            whereClause.cabangid = req.query.cabang;
        }

        const getSales = await models.m_pengadaan_race.findAll({
            where: whereClause,
            group: [["pic_divisi"]],
        });

        const getSekolah = await models.m_pengadaan_race.findAll({
            where: whereClause,
            group: [["penerima"]],
        });

        if (getSales && getSekolah) {
            output = {
                status: {
                    code: 200,
                    message: "Success Get Data",
                },
                sales: getSales.map((i) => ({
                    sales: i.pic_divisi,
                })),
                sekolah: getSekolah.map((i) => ({
                    sekolah: i.penerima,
                })),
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

exports.updateSm = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const updateData = await models.m_sm.update(
                {
                    id_mitra_pickup: req.body.id_mitra_pickup,
                    id_mitra: req.body.id_mitra,
                    id_mitra_2: req.body.id_mitra_2,
                    berat: req.body.berat,
                    quality: req.body.quality,
                    koli: req.body.koli,
                    do: req.body.do,
                    pickup_kendaraan: req.body.pickup_kendaraan,
                    kendaraan: req.body.kendaraan,
                    kendaraan_2: req.body.kendaraan_2,
                    pickup_kontainer: req.body.pickup_kontainer,
                    kontainer: req.body.kontainer,
                    kontainer_2: req.body.kontainer_2,
                    pickup_nopol: req.body.pickup_nopol,
                    nopol: req.body.nopol,
                    nopol_2: req.body.nopol_2,
                    pickup_supir: req.body.pickup_supir,
                    supir: req.body.supir,
                    supir_2: req.body.supir_2,
                    id_unit: req.body.id_unit,
                    id_unit_2: req.body.id_unit_2,
                    id_unit_3: req.body.id_unit_3,
                    id_driver: req.body.id_driver,
                    id_driver_2: req.body.id_driver_2,
                    id_driver_3: req.body.id_driver_3,
                },
                {
                    where: {
                        id_msm: req.body.id_msm,
                    },
                }
            );
            if (updateData) {
                output = {
                    status: {
                        code: 200,
                        message: "Success update sm",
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

exports.getSmDetail = async (req, res) => {
    try {
        const msmQuery = req.query.msm;
        const startsWithRC = /^RC/i.test(msmQuery);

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
                // order: ['id', 'desc'],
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
                        attributes: ["id_mpd", "id_mp"],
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
                where: {
                    [Op.or]: [
                        {
                            msm: req.query.msm,
                        },
                        // Sequelize.literal("`m_pengadaan_detail->m_pengadaan_race`.`referensi` LIKE '%" + req.query.msm + "%'"),
                        // Sequelize.literal("`m_pengadaan_detail->m_pengadaan_race`.`referensi_1` LIKE '%" + req.query.msm + "%'"),

                        {
                            "$`m_pengadaan_detail`.`m_pengadaan_race`.`referensi`$":
                                req.query.msm,
                        },
                        {
                            "$`m_pengadaan_detail`.`m_pengadaan_race`.`referensi_1`$":
                                req.query.msm,
                        },
                    ],
                },
            });
            // const getKendraanStatus =
            if (getSm) {
                output = {
                    status: {
                        code: 200,
                        message: "Success Get Data",
                    },
                    data: await Promise.all(
                        getSm.map(async (item) => {
                            const getPengadaanDetail = await models.m_pengadaan_detail.findOne(
                                {
                                    where: {
                                        id_mpd: getSm.map((i) => i.id_mpd),
                                    },
                                }
                            );
                            const getPengadaan = await models.m_pengadaan.findOne({
                                where: {
                                    id_mp: getPengadaanDetail.id_mp,
                                },
                            });
                            const getPengadaanRace = await models.m_pengadaan_race.findAll(
                                {
                                    where: {
                                        status_sp: getPengadaanDetail.id_mpd,
                                    },
                                }
                            );
                            const getCustomer = await models.alamat.findOne({
                                where: {
                                    id: getPengadaan.id_customer,
                                },
                            });
                            const getMuat = await models.alamat.findOne({
                                where: {
                                    id: getPengadaanDetail.id_almuat,
                                },
                            });

                            const getBongkar = await models.alamat.findOne({
                                where: {
                                    id: getPengadaanDetail.id_albongkar,
                                },
                            });
                            const getKendaraan = await models.kendaraan.findOne({
                                where: {
                                    id: getSm.map((i) => i.id_unit),
                                },
                            });
                            const getDriver = await models.m_driver.findOne({
                                where: {
                                    id: getSm.map((i) => i.id_driver),
                                },
                            });
                            const getDataKendaraanStatus = await models.kendaraanstatus.findAll(
                                {
                                    order: [["tgl_create", "desc"]],
                                    where: {
                                        id_msm: item.id_msm,
                                    },
                                }
                            );

                            const muat =
                                item.m_pengadaan_detail.m_pengadaan.alamat_invoice;
                            let config1 = {
                                method: "get",
                                maxBodyLength: Infinity,
                                url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${muat}`,
                                headers: {},
                            };
                            const response = await axios.request(config1);
                            const makeJsonData = JSON.stringify(response.data);
                            const resutlData = JSON.parse(makeJsonData);
                            const muatDataAlamat = resutlData.results;

                            // const bongkar = getBongkar == null ? "Jl. H. Baping Raya No. 100 Ciracas Jakarta 13740" : getBongkar.alamat
                            // let config2 = {
                            //     method: 'get',
                            //     maxBodyLength: Infinity,
                            //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
                            //     headers: {}
                            // };
                            // const response2 = await axios.request(config2)
                            // const makeJsonData2 = JSON.stringify(response2.data)
                            // const resutlData2 = JSON.parse(makeJsonData2)
                            // const bongkarDataAlamat = resutlData2.results

                            // Your web app's Firebase configuration

                            // Initialize Firebase

                            await AmbilPosisiDriver(getDriver.id);

                            const firebasePosition = dataDriverLongLat;

                            const time =
                                firebasePosition.time_lastUpdate == null
                                    ? 0
                                    : firebasePosition.time_lastUpdate.seconds;
                            const tanggalWaktu = new Date(time * 1000);

                            /// address
                            let address;
                            const latitude = parseFloat(firebasePosition.latitude);
                            const longitude = parseFloat(firebasePosition.longitude);
                            const ApiKeyGoogle =
                                "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M";
                            const responseAlamat =
                                firebasePosition.latitude && firebasePosition.longitude
                                    ? await axios.get(
                                          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${ApiKeyGoogle}`
                                      )
                                    : (address = {});
                            if (
                                firebasePosition.latitude &&
                                firebasePosition.longitude &&
                                responseAlamat.data.results &&
                                responseAlamat.data.results.length > 0 &&
                                responseAlamat.data.results[0].formatted_address
                            ) {
                                address =
                                    responseAlamat.data.results[0].formatted_address;
                            }

                            return {
                                idMsm: item.id_msm,
                                idMpd: item.id_mpd,
                                msm: item.msm,
                                sp: getPengadaan.msp,
                                jenis_kiriman: item.do,
                                keterangan:
                                    item.keterangan == null ? "-" : item.keterangan,
                                sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
                                invErl: getPengadaanRace
                                    .map((i) => i.referensi)
                                    .join(","),
                                receiveDate: getPengadaanRace
                                    .map((i) => i.receivedekspdate)
                                    .join(","),
                                salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
                                cabang: item.m_pengadaan_detail.m_pengadaan.mp_ref,
                                sekolahTujuan: getBongkar == null ? "-" : getBongkar.pic,
                                kecamatan:
                                    getBongkar == null ? "-" : getBongkar.kecamatan,
                                kota: getBongkar == null ? "-" : getBongkar.kota,
                                jenisBarang:
                                    item.m_pengadaan_detail.m_pengadaan.jenis_barang,
                                qty: item.qty,
                                ikat: item.ikat,
                                berat: item.berat,
                                koli: item.koli,
                                customer:
                                    getCustomer == null
                                        ? "Erlangga Mahameru Pusat, PT"
                                        : getCustomer.pic,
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
                                        date: core
                                            .moment(i.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss"),
                                        foto:
                                            i.foto == null || i.foto == ""
                                                ? "https://api.eurekalogistics.co.id/images/no-pictures.png"
                                                : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                                  i.foto,
                                        memo: i.memo,
                                    };
                                }),
                                // data: firebasePosition,
                                positionDriverNow:
                                    getDataKendaraanStatus.map((i) => i.empty_load)[0] ==
                                    "on Process"
                                        ? {
                                              latitude: getMuat.lat,
                                              longitude: getMuat.lon,
                                              address: address,
                                              lastUpdate: core
                                                  .moment(tanggalWaktu)
                                                  .format("YYYY-MM-DD HH:mm:ss"),
                                          }
                                        : getDataKendaraanStatus.map(
                                              (i) => i.empty_load
                                          )[0] == "Doc Complete"
                                        ? {
                                              latitude: getBongkar.lat,
                                              longitude: getBongkar.lon,
                                              address: address,
                                              lastUpdate: core
                                                  .moment(tanggalWaktu)
                                                  .format("YYYY-MM-DD HH:mm:ss"),
                                          }
                                        : {
                                              latitude: firebasePosition.latitude,
                                              longitude: firebasePosition.longitude,
                                              address: address,
                                              lastUpdate: core
                                                  .moment(tanggalWaktu)
                                                  .format("YYYY-MM-DD HH:mm:ss"),
                                          },
                                alamatMuat: {
                                    // data: resutlData.data,
                                    alamat:
                                        item.m_pengadaan_detail.m_pengadaan
                                            .alamat_invoice,

                                    lat: muatDataAlamat[0]?.geometry.location.lat,

                                    long: muatDataAlamat[0]?.geometry.location.lng,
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

exports.getSmDetailList1 = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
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
            // required: true,
            // distinct: true,
            include: [
                {
                    model: models.m_pengadaan_detail,
                    attributes: ["id_mpd", "id_mp"],
                    required: false,
                    include: [
                        {
                            model: models.m_pengadaan,
                            required: false,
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
            where: {
                [Op.or]: [
                    {
                        msm: req.query.msm,
                    },
                    // Sequelize.literal("`m_pengadaan_detail->m_pengadaan_race`.`referensi` LIKE '%" + req.query.msm + "%'"),
                    // Sequelize.literal("`m_pengadaan_detail->m_pengadaan_race`.`referensi_1` LIKE '%" + req.query.msm + "%'"),

                    {
                        "$`m_pengadaan_detail`.`m_pengadaan_race`.`referensi`$":
                            req.query.msm,
                    },
                    {
                        "$`m_pengadaan_detail`.`m_pengadaan_race`.`referensi_1`$":
                            req.query.msm,
                    },
                ],
            },
        });
        // const getKendraanStatus =
        if (getSm) {
            output = {
                status: {
                    code: 200,
                    message: "Success Get Data",
                },
                data: await Promise.all(
                    getSm.map(async (item) => {
                        const getPengadaanDetail = await models.m_pengadaan_detail.findOne(
                            {
                                where: {
                                    id_mpd: getSm.map((i) => i.id_mpd),
                                },
                            }
                        );
                        const getPengadaan = await models.m_pengadaan.findOne({
                            where: {
                                id_mp: getPengadaanDetail.id_mp,
                            },
                        });
                        const getPengadaanRace = await models.m_pengadaan_race.findAll({
                            where: {
                                status_sp: getPengadaanDetail.id_mpd,
                            },
                        });
                        const getCustomer = await models.alamat.findOne({
                            where: {
                                id: getPengadaan.id_customer,
                            },
                        });
                        const getMuat = await models.alamat.findOne({
                            where: {
                                id: getPengadaanDetail.id_almuat,
                            },
                        });

                        const getBongkar = await models.alamat.findOne({
                            where: {
                                id: getPengadaanDetail.id_albongkar,
                            },
                        });
                        const getKendaraan = await models.kendaraan.findOne({
                            where: {
                                id: getSm.map((i) => i.id_unit),
                            },
                        });
                        const getDriver = await models.m_driver.findOne({
                            where: {
                                id: getSm.map((i) => i.id_driver),
                            },
                        });
                        const getDataKendaraanStatus = await models.kendaraanstatus.findAll(
                            {
                                order: [["tgl_create", "desc"]],
                                where: {
                                    id_msm: item.id_msm,
                                },
                            }
                        );

                        // const muat = item.m_pengadaan_detail.m_pengadaan.alamat_invoice
                        // let config1 = {
                        //     method: 'get',
                        //     maxBodyLength: Infinity,
                        //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${muat}`,
                        //     headers: {}
                        // };
                        // const response = await axios.request(config1)
                        // const makeJsonData = JSON.stringify(response.data)
                        // const resutlData = JSON.parse(makeJsonData)
                        // const muatDataAlamat = resutlData.results

                        // const bongkar = getBongkar == null ? "Jl. H. Baping Raya No. 100 Ciracas Jakarta 13740" : getBongkar.alamat
                        // let config2 = {
                        //     method: 'get',
                        //     maxBodyLength: Infinity,
                        //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
                        //     headers: {}
                        // };
                        // const response2 = await axios.request(config2)
                        // const makeJsonData2 = JSON.stringify(response2.data)
                        // const resutlData2 = JSON.parse(makeJsonData2)
                        // const bongkarDataAlamat = resutlData2.results

                        // Your web app's Firebase configuration

                        // Initialize Firebase

                        // await AmbilPosisiDriver(getDriver.id);

                        // const firebasePosition = dataDriverLongLat

                        // const time = firebasePosition.time_lastUpdate == null ? 0 : firebasePosition.time_lastUpdate.seconds
                        // const tanggalWaktu = new Date(time * 1000);

                        // /// address
                        // let address
                        // const latitude = parseFloat(firebasePosition.latitude);
                        // const longitude = parseFloat(firebasePosition.longitude);
                        // const ApiKeyGoogle = "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M";
                        // const responseAlamat = firebasePosition.latitude && firebasePosition.longitude ?
                        //     await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${ApiKeyGoogle}`) : address = {};
                        // address = firebasePosition.latitude && firebasePosition.longitude ? responseAlamat.data.results[0].formatted_address : {};

                        return {
                            idMsm: item.id_msm,
                            idMpd: item.id_mpd,
                            msm: item.msm,
                            sp: getPengadaan.msp,
                            jenis_kiriman: item.do,
                            keterangan: item.keterangan == null ? "-" : item.keterangan,
                            sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
                            invErl: item.m_pengadaan_detail?.m_pengadaan_race?.referensi,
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
                            customer:
                                getCustomer == null
                                    ? "Erlangga Mahameru Pusat, PT"
                                    : getCustomer.pic,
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
                                    date: core
                                        .moment(i.tgl_create)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                    foto:
                                        i.foto == null || i.foto == ""
                                            ? "https://api.eurekalogistics.co.id/images/no-pictures.png"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              i.foto,
                                    memo: i.memo,
                                };
                            }),
                            // data: firebasePosition,
                            // positionDriverNow: getDataKendaraanStatus.map((i) => i.empty_load)[0] == "on Process" ?
                            //     {
                            //         latitude: getMuat.lat,
                            //         longitude: getMuat.lon,
                            //         address: address,
                            //         lastUpdate: core.moment(tanggalWaktu).format('YYYY-MM-DD HH:mm:ss'),

                            //     } : getDataKendaraanStatus.map((i) => i.empty_load)[0] == "Doc Complete" ?
                            //         {
                            //             latitude: getBongkar.lat,
                            //             longitude: getBongkar.lon,
                            //             address: address,
                            //             lastUpdate: core.moment(tanggalWaktu).format('YYYY-MM-DD HH:mm:ss'),

                            //         }
                            //         : {
                            //             latitude: firebasePosition.latitude,
                            //             longitude: firebasePosition.longitude,
                            //             address: address,
                            //             lastUpdate: core.moment(tanggalWaktu).format('YYYY-MM-DD HH:mm:ss'),

                            //         },
                            // alamatMuat:
                            // {
                            //     // data: resutlData.data,
                            //     alamat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,

                            //     lat: muatDataAlamat[0]?.geometry.location.lat,

                            //     long: muatDataAlamat[0]?.geometry.location.lng,
                            // },

                            // alamatBongkar:
                            // {
                            //     alamat: getBongkar.alamat,

                            //     lat: getBongkar.lat,

                            //     long: getBongkar.lon
                            // },
                            // detailFaktur: getPengadaanRace
                        };
                    })
                ),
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

// exports.getSmDetail = async (req, res) => {
//     try {
//         const { msm: searchValue, searchType = 'referensi' } = req.query;
//         const startsWithRC = /^RC/i.test(searchValue);

//         if (startsWithRC) {
//             models.m_sm.belongsTo(models.m_pengadaan_detail, {
//                 targetKey: "id_mpd",
//                 foreignKey: "id_mpd",
//             });
//             models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
//                 targetKey: "id_mp",
//                 foreignKey: "id_mp",
//             });
//             models.m_sm.belongsTo(models.kendaraanstatus, {
//                 targetKey: "id_msm",
//                 foreignKey: "id_msm",
//             });
//             const getSm = await models.m_sm.findAll({
//                 // attribute:['msm'],
//                 where: {
//                     msm: req.query.msm,
//                 },
//                 include: [
//                     {
//                         model: models.m_pengadaan_detail,
//                         include: [
//                             {
//                                 model: models.m_pengadaan,
//                             },
//                         ],
//                     },
//                 ],
//             });
//             const getKendaraanStatus = await models.kendaraanstatus.findAll({
//                 // order: ['id', 'desc'],
//                 where: {
//                     id_msm: getSm.map((i) => i.id_msm),
//                 },
//             });
//             const getalamatBongkar = await models.alamat.findOne({
//                 where: {
//                     id: getSm.map((i) => i.m_pengadaan_detail.id_albongkar),
//                 },
//             });
//             const getalamatMuat = await models.alamat.findOne({
//                 where: {
//                     id: getSm.map((i) => i.m_pengadaan_detail.id_almuat),
//                 },
//             });
//             const getCustomer = await models.customer.findOne({
//                 where: {
//                     id_customer: getSm.map(
//                         (i) => i.m_pengadaan_detail.m_pengadaan.id_customer
//                     ),
//                 },
//             });
//             if (getSm) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: "Succes Get Data",
//                     },
//                     data: getSm.map((i) => {
//                         return {
//                             idMsm: i.id_msm,
//                             idMpd: i.id_mpd,
//                             msm: i.msm,
//                             sp: i.m_pengadaan_detail.m_pengadaan.msp,
//                             customer: getCustomer.nama_perusahaan,
//                             jenisBarang: i.m_pengadaan_detail.m_pengadaan.jenis_barang,
//                             sekolahTujuan: getalamatBongkar.pic,
//                             qty: i.qty == null ? 0 : i.qty,
//                             ikat: i.ikat == null ? 0 : i.ikat,
//                             berat: i.berat == null ? 0 : i.berat,
//                             koli: i.koli == null ? 0 : i.koli,
//                             kecamatan: getalamatBongkar.kecamatan,
//                             kota: getalamatBongkar.kota,
//                             jenisKendaraan: i.pickup_kendaraan,
//                             nopol: i.pickup_nopol,
//                             driverId: i.id_driver,
//                             driver: i.pickup_supir,
//                             telp: i.pickup_telp,
//                             alamatMuat: {
//                                 alamat: getalamatMuat.alamat,
//                                 lat: getalamatMuat.lat,
//                                 lon: getalamatMuat.lon,
//                             },
//                             alamatBongkar: {
//                                 alamat: getalamatBongkar.alamat,
//                                 lat: getalamatBongkar.lat,
//                                 lon: getalamatBongkar.lon,
//                             },
//                             // sekolahTujuan: getalamatBongkar,
//                             statusKendaraan: getKendaraanStatus.map((i) => {
//                                 return {
//                                     status: i.empty_load,
//                                     keterangan: i.keterangan,
//                                     date: core
//                                         .moment(i.tgl_create)
//                                         .format("YYYY-MM-DD HH:mm:ss"),
//                                     memo: i.memo,
//                                 };
//                             }),
//                             // positionDriverNow: {
//                             //     "latitude": -7.5348695,
//                             //     "longitude": 110.8225094,
//                             //     "address": "MPJ9+8X9, Glinggang, Kendel, Kec. Kemusu, Kabupaten Boyolali, Jawa Tengah 57383, Indonesia",
//                             //     "lastUpdate": "2024-08-30 10:12:44"
//                             // },
//                         };
//                     }),
//                     // kendaraanstatus: getKendaraanStatus
//                 };
//             }
//         } else {
//             models.m_sm.belongsTo(models.m_pengadaan_detail, {
//                 targetKey: "id_mpd",
//                 foreignKey: "id_mpd",
//             });
//             // models.m_sm.hasMany(models.kendaraanstatus, { targetKey: 'id_msm', foreignKey: 'id_msm' });
//             models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
//                 targetKey: "id_mp",
//                 foreignKey: "id_mp",
//             });
//             models.m_pengadaan_detail.belongsTo(models.m_pengadaan_race, {
//                 targetKey: "status_sp",
//                 foreignKey: "id_mpd",
//             });

//             let whereCondition = {};
//             if (searchType === 'msm') {
//                 whereCondition = {
//                     msm: searchValue
//                 };
//             } else if (searchType === 'referensi') {
//                 whereCondition = {
//                     "$m_pengadaan_detail.m_pengadaan_race.referensi$": searchValue
//                 };
//             } else if (searchType === 'referensi_1') {
//                 whereCondition = {
//                     "$m_pengadaan_detail.m_pengadaan_race.referensi_1$": searchValue
//                 };
//             } else {
//                 // If searchType is invalid, default to 'referensi'
//                 whereCondition = {
//                     "$m_pengadaan_detail.m_pengadaan_race.referensi$": searchValue
//                 };
//             }

//             const getSm = await models.m_sm.findAll({
//                 attributes: [
//                     "id_msm",
//                     "msm",
//                     "id_mpd",
//                     "qty",
//                     "koli",
//                     "berat",
//                     "ikat",
//                     "id_driver",
//                     "id_unit",
//                     "do",
//                     "keterangan",
//                 ],
//                 required: true,
//                 // distinct: true,
//                 include: [
//                     {
//                         model: models.m_pengadaan_detail,
//                         attributes: ["id_mpd", "id_mp"],
//                         required: true,
//                         include: [
//                             {
//                                 model: models.m_pengadaan,
//                                 required: true,
//                                 // id_customer: 1
//                             },
//                             {
//                                 model: models.m_pengadaan_race,
//                                 required: false,
//                                 attributes: ["referensi", "referensi_1", "status_sp"],
//                                 where: {
//                                     [Op.or]: [
//                                         {
//                                             referensi: searchValue,
//                                         },
//                                         {
//                                             referensi_1: searchValue,
//                                         },
//                                     ],
//                                 },
//                             },
//                         ],
//                     },
//                 ],
//                 where: whereCondition
//             });
//             // const getKendraanStatus =
//             if (getSm) {
//                 output = {
//                     status: {
//                         code: 200,
//                         message: "Success Get Data",
//                     },
//                     data: await Promise.all(
//                         getSm.map(async (item) => {
//                             const getPengadaanDetail = await models.m_pengadaan_detail.findOne(
//                                 {
//                                     where: {
//                                         id_mpd: getSm.map((i) => i.id_mpd),
//                                     },
//                                 }
//                             );
//                             const getPengadaan = await models.m_pengadaan.findOne({
//                                 where: {
//                                     id_mp: getPengadaanDetail.id_mp,
//                                 },
//                             });
//                             const getPengadaanRace = await models.m_pengadaan_race.findAll(
//                                 {
//                                     where: {
//                                         status_sp: getPengadaanDetail.id_mpd,
//                                     },
//                                 }
//                             );
//                             const getCustomer = await models.alamat.findOne({
//                                 where: {
//                                     id: getPengadaan.id_customer,
//                                 },
//                             });
//                             const getMuat = await models.alamat.findOne({
//                                 where: {
//                                     id: getPengadaanDetail.id_almuat,
//                                 },
//                             });

//                             const getBongkar = await models.alamat.findOne({
//                                 where: {
//                                     id: getPengadaanDetail.id_albongkar,
//                                 },
//                             });
//                             const getKendaraan = await models.kendaraan.findOne({
//                                 where: {
//                                     id: getSm.map((i) => i.id_unit),
//                                 },
//                             });
//                             const getDriver = await models.m_driver.findOne({
//                                 where: {
//                                     id: getSm.map((i) => i.id_driver),
//                                 },
//                             });
//                             const getDataKendaraanStatus = await models.kendaraanstatus.findAll(
//                                 {
//                                     order: [["tgl_create", "desc"]],
//                                     where: {
//                                         id_msm: item.id_msm,
//                                     },
//                                 }
//                             );

//                             const muat =
//                                 item.m_pengadaan_detail.m_pengadaan.alamat_invoice;
//                             let config1 = {
//                                 method: "get",
//                                 maxBodyLength: Infinity,
//                                 url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${muat}`,
//                                 headers: {},
//                             };
//                             const response = await axios.request(config1);
//                             const makeJsonData = JSON.stringify(response.data);
//                             const resutlData = JSON.parse(makeJsonData);
//                             const muatDataAlamat = resutlData.results;

//                             // const bongkar = getBongkar == null ? "Jl. H. Baping Raya No. 100 Ciracas Jakarta 13740" : getBongkar.alamat
//                             // let config2 = {
//                             //     method: 'get',
//                             //     maxBodyLength: Infinity,
//                             //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
//                             //     headers: {}
//                             // };
//                             // const response2 = await axios.request(config2)
//                             // const makeJsonData2 = JSON.stringify(response2.data)
//                             // const resutlData2 = JSON.parse(makeJsonData2)
//                             // const bongkarDataAlamat = resutlData2.results

//                             // Your web app's Firebase configuration

//                             // Initialize Firebase

//                             await AmbilPosisiDriver(getDriver.id);

//                             const firebasePosition = dataDriverLongLat;

//                             const time =
//                                 firebasePosition.time_lastUpdate == null
//                                     ? 0
//                                     : firebasePosition.time_lastUpdate.seconds;
//                             const tanggalWaktu = new Date(time * 1000);

//                             /// address
//                             let address;
//                             const latitude = parseFloat(firebasePosition.latitude);
//                             const longitude = parseFloat(firebasePosition.longitude);
//                             const ApiKeyGoogle =
//                                 "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M";
//                             const responseAlamat =
//                                 firebasePosition.latitude && firebasePosition.longitude
//                                     ? await axios.get(
//                                           `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${ApiKeyGoogle}`
//                                       )
//                                     : (address = {});
//                             if (
//                                 firebasePosition.latitude &&
//                                 firebasePosition.longitude &&
//                                 responseAlamat.data.results &&
//                                 responseAlamat.data.results.length > 0 &&
//                                 responseAlamat.data.results[0].formatted_address
//                             ) {
//                                 address =
//                                     responseAlamat.data.results[0].formatted_address;
//                             }

//                             return {
//                                 idMsm: item.id_msm,
//                                 idMpd: item.id_mpd,
//                                 msm: item.msm,
//                                 sp: getPengadaan.msp,
//                                 jenis_kiriman: item.do,
//                                 keterangan:
//                                     item.keterangan == null ? "-" : item.keterangan,
//                                 sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
//                                 invErl: getPengadaanRace
//                                     .map((i) => i.referensi)
//                                     .join(","),
//                                 receiveDate: getPengadaanRace
//                                     .map((i) => i.receivedekspdate)
//                                     .join(","),
//                                 salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
//                                 cabang: item.m_pengadaan_detail.m_pengadaan.mp_ref,
//                                 sekolahTujuan: getBongkar == null ? "-" : getBongkar.pic,
//                                 kecamatan:
//                                     getBongkar == null ? "-" : getBongkar.kecamatan,
//                                 kota: getBongkar == null ? "-" : getBongkar.kota,
//                                 jenisBarang:
//                                     item.m_pengadaan_detail.m_pengadaan.jenis_barang,
//                                 qty: item.qty,
//                                 ikat: item.ikat,
//                                 berat: item.berat,
//                                 koli: item.koli,
//                                 customer:
//                                     getCustomer == null
//                                         ? "Erlangga Mahameru Pusat, PT"
//                                         : getCustomer.pic,
//                                 // muat: item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
//                                 // bongkar: getBongkar == null ? "-" : getBongkar.alamat,
//                                 jenisKendaraan: getKendaraan.jenis_kendaraan,
//                                 nopol: getKendaraan.no_polisi,
//                                 driverId: getDriver.id,
//                                 driver: getDriver.nama,
//                                 telp: getDriver == null ? "-" : getDriver.no_telp,
//                                 statusKendaraan: getDataKendaraanStatus.map((i) => {
//                                     return {
//                                         status: i.empty_load,
//                                         keterangan: i.keterangan,
//                                         date: core
//                                             .moment(i.tgl_create)
//                                             .format("YYYY-MM-DD HH:mm:ss"),
//                                         foto:
//                                             i.foto == null || i.foto == ""
//                                                 ? "https://api.eurekalogistics.co.id/images/no-pictures.png"
//                                                 : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
//                                                   i.foto,
//                                         memo: i.memo,
//                                     };
//                                 }),
//                                 // data: firebasePosition,
//                                 positionDriverNow:
//                                     getDataKendaraanStatus.map((i) => i.empty_load)[0] ==
//                                     "on Process"
//                                         ? {
//                                               latitude: getMuat.lat,
//                                               longitude: getMuat.lon,
//                                               address: address,
//                                               lastUpdate: core
//                                                   .moment(tanggalWaktu)
//                                                   .format("YYYY-MM-DD HH:mm:ss"),
//                                           }
//                                         : getDataKendaraanStatus.map(
//                                               (i) => i.empty_load
//                                           )[0] == "Doc Complete"
//                                         ? {
//                                               latitude: getBongkar.lat,
//                                               longitude: getBongkar.lon,
//                                               address: address,
//                                               lastUpdate: core
//                                                   .moment(tanggalWaktu)
//                                                   .format("YYYY-MM-DD HH:mm:ss"),
//                                           }
//                                         : {
//                                               latitude: firebasePosition.latitude,
//                                               longitude: firebasePosition.longitude,
//                                               address: address,
//                                               lastUpdate: core
//                                                   .moment(tanggalWaktu)
//                                                   .format("YYYY-MM-DD HH:mm:ss"),
//                                           },
//                                 alamatMuat: {
//                                     // data: resutlData.data,
//                                     alamat:
//                                         item.m_pengadaan_detail.m_pengadaan
//                                             .alamat_invoice,

//                                     lat: muatDataAlamat[0]?.geometry.location.lat,

//                                     long: muatDataAlamat[0]?.geometry.location.lng,
//                                 },

//                                 alamatBongkar: {
//                                     alamat: getBongkar.alamat,

//                                     lat: getBongkar.lat,

//                                     long: getBongkar.lon,
//                                 },
//                                 detailFaktur: getPengadaanRace,
//                             };
//                         })
//                     ),
//                 };
//             }
//         }

//         // const getUser = await models.users.findOne(
//         //     {
//         //         where: {
//         //             id: req.user.id
//         //         }
//         //     }
//         // )
//         // if (getUser) {

//         // }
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

exports.getSmData = async (req, res) => {
    try {
        const msmQuery = req.query.msm;
        const startsWithRC = /^RC/i.test(msmQuery);

        // Setup associations
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd"
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp"
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan_race, {
            targetKey: "status_sp",
            foreignKey: "id_mpd"
        });
        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer"
        });

        if (startsWithRC) {
            const getSm = await models.m_sm.findAll({
                attributes: [
                    'id_msm', 'msm', 'id_mpd', 'qty', 'koli', 'berat', 'ikat',
                    'pickup_kendaraan', 'pickup_nopol', 'id_driver', 'pickup_supir'
                ],
                where: { msm: req.query.msm },
                include: [{
                    model: models.m_pengadaan_detail,
                    required: true,
                    attributes: ['id_mpd', 'id_mp', 'nama_barang', 'via'],
                    include: [{
                        model: models.m_pengadaan_race,
                        required: false,
                        attributes: [
                            'referensi',
                            'referensi_1',
                            'penerima',
                            'pic_penerima',
                            'kota',
                            'kecamatan'
                        ]
                    }, {
                        model: models.m_pengadaan,
                        required: true,
                        attributes: [
                            'msp',
                            'jenis_barang',
                            'service',
                            'alamat_invoice'
                        ]
                    }]
                }]
            });

            output = {
                status: { code: 200, message: "Success Get Basic Data" },
                data: getSm
            };
        } else {
            const getSm = await models.m_sm.findAll({
                attributes: [
                    'id_msm', 'msm', 'id_mpd', 'qty', 'koli', 'berat', 'ikat',
                    'id_driver', 'id_unit', 'do', 'keterangan'
                ],
                where: Sequelize.literal(`
                    m_sm.msm = '${req.query.msm}' OR 
                    EXISTS (
                        SELECT 1 FROM m_pengadaan_race mpr 
                        WHERE mpr.status_sp = m_pengadaan_detail.id_mpd 
                        AND (mpr.referensi = '${req.query.msm}' OR mpr.referensi_1 = '${req.query.msm}')
                    )
                `),
                include: [{
                    model: models.m_pengadaan_detail,
                    required: true,
                    include: [
                        {
                            model: models.m_pengadaan,
                            required: true,
                            include: [{
                                model: models.customer,
                                required: false
                            }]
                        },
                        {
                            model: models.m_pengadaan_race,
                            required: false
                        }
                    ]
                }]
            });

            output = {
                status: { code: 200, message: "Success Get Basic Data" },
                data: getSm
            };
        }
    } catch (error) {
        output = {
            status: { code: 500, message: error.message }
        };
    }
    res.status(output.status.code).send(output);
};

exports.getSmDetailData = async (req, res) => {
    try {

        models.kendaraanstatus.belongsTo(models.m_sm, {
            foreignKey: 'id_msm',
            targetKey: 'id_msm'
        });

        const { id_msm } = req.query;
        
        const getDataKendaraanStatus = await models.kendaraanstatus.findAll({
            attributes: ['empty_load', 'keterangan', 'tgl_create', 'foto', 'memo'],
            order: [["tgl_create", "desc"]],
            where: { id_msm }
        });

        const formattedStatus = getDataKendaraanStatus.map(status => ({
            status: status.empty_load,
            keterangan: status.keterangan,
            date: core.moment(status.tgl_create).format("YYYY-MM-DD HH:mm:ss"),
            foto: status.foto ? 
                  `https://apirace.eurekalogistics.co.id/assets/approvedOrder/${status.foto}` : 
                  "https://api.eurekalogistics.co.id/images/no-pictures.png",
            memo: status.memo
        }));

        output = {
            status: { code: 200, message: "Success Get Status Data" },
            data: formattedStatus
        };
    } catch (error) {
        output = {
            status: { code: 500, message: error.message }
        };
    }
    res.status(output.status.code).send(output);
};

exports.getLocationDetail = async (req, res) => {
    try {

        models.m_driver.hasOne(models.m_sm, {
            foreignKey: 'id_driver'
        });

        const { id_msm, id_driver } = req.query;

        const firebasePosition = await AmbilPosisiDriver(id_driver);
        
        const address = await getAddressFromCoordinates(
            firebasePosition.latitude,
            firebasePosition.longitude
        );

        const locationData = {
            latitude: firebasePosition.latitude,
            longitude: firebasePosition.longitude,
            address: address,
            lastUpdate: core.moment(new Date(firebasePosition.time_lastUpdate.seconds * 1000))
                           .format("YYYY-MM-DD HH:mm:ss")
        };

        output = {
            status: { code: 200, message: "Success Get Location Data" },
            data: locationData
        };
    } catch (error) {
        output = {
            status: { code: 500, message: error.message }
        };
    }
    res.status(output.status.code).send(output);
};

exports.getMapLocationDetail = async (req, res) => {
    try {

        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: 'id_mp',
            foreignKey: 'id_mp'
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: 'id',
            foreignKey: 'id_albongkar',
            as: 'alamatBongkar'
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: 'id',
            foreignKey: 'id_almuat',
            as: 'alamatMuat'
        });

        const { id_mpd } = req.query;

        const [muatDetail, bongkarDetail] = await Promise.all([
            models.m_pengadaan_detail.findOne({
                attributes: ['id_almuat'],
                include: [{
                    model: models.m_pengadaan,
                    attributes: ['alamat_invoice'],
                    required: true
                }],
                where: { id_mpd }
            }),
            models.alamat.findOne({
                attributes: ['alamat', 'lat', 'lon'],
                include: [{
                    model: models.m_pengadaan_detail,
                    where: { id_mpd },
                    attributes: []
                }],
                where: {
                    id: Sequelize.col('m_pengadaan_detail.id_albongkar')
                }
            })
        ]);

        let muatCoordinates = { lat: null, lon: null };
        if (muatDetail?.m_pengadaan?.alamat_invoice) {
            try {
                const response = await axios.get(
                    `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${encodeURIComponent(muatDetail.m_pengadaan.alamat_invoice)}`,
                    { timeout: 5000 } 
                );
                if (response.data?.results?.[0]?.geometry?.location) {
                    muatCoordinates = {
                        lat: response.data.results[0].geometry.location.lat,
                        lon: response.data.results[0].geometry.location.lng
                    };
                }
            } catch (error) {
                console.error('Error getting muat coordinates:', error.message);
            }
        }

        const output = {
            status: { code: 200, message: "Success Get Map Location Data" },
            data: {
                alamatMuat: {
                    alamat: muatDetail?.m_pengadaan?.alamat_invoice || '',
                    lat: muatCoordinates.lat,
                    lon: muatCoordinates.lon
                },
                alamatBongkar: {
                    alamat: bongkarDetail?.alamat || '',
                    lat: bongkarDetail?.lat || null,
                    lon: bongkarDetail?.lon || null
                }
            }
        };

        res.status(200).json(output);

    } catch (error) {
        const output = {
            status: { code: 500, message: error.message }
        };
        res.status(500).json(output);
    }
};

async function getAddressFromCoordinates(latitude, longitude) {
    try {
        if (!latitude || !longitude) return "";
        
        const ApiKeyGoogle = "YOUR_GOOGLE_API_KEY";
        const response = await axios.get(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${ApiKeyGoogle}`
        );

        if (response.data.results && response.data.results.length > 0) {
            return response.data.results[0].formatted_address;
        }
        return "";
    } catch (error) {
        console.error("Error getting address:", error);
        return "";
    }
}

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
            // order: ['id', 'desc'],
            where: {
                id_msm: getSm.map((i) => i.id_msm),
            },
        });
        const getalamatBongkar = await models.alamat.findOne({
            where: {
                id: getSm.map((i) => i.m_pengadaan_detail.id_albongkar),
            },
        });
        const getCustomer = await models.customer.findOne({
            where: {
                id_customer: getSm.map((i) => i.m_pengadaan_detail.id_albongkar),
            },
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
                        sekolahTujuan: getalamatBongkar,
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

exports.hapusSm = async (req, res) => {
    try {
        try {
            const deleteData = await models.m_sm.destroy({
                where: {
                    id_msm: req.body.id_msm,
                },
            });
            if (deleteData) {
                const updDataDetail = await models.m_pengadaan_detail.update(
                    {
                        id_unit: 0,
                        id_supir: 0,
                        kendaraan: "",
                    },
                    {
                        where: {
                            id_mpd: req.body.id_mpd,
                        },
                    }
                );
                const updDataStatus = models.kendaraanstatus.destroy({
                    where: {
                        id_msm: req.body.id_msm,
                    },
                });
                if (updDataStatus && updDataDetail) {
                    output = {
                        status: {
                            code: 200,
                            message: "Success delete data",
                        },
                    };
                }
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
    } catch (error) {}
};

exports.getPengadaanData = async (req, res) => {
    const { start_date, end_date, offset = 0, limit = 100 } = req.query;

    try {
        models.m_pengadaan.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan.belongsTo(models.users, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        // models.m_pengadaan_detail.belongsTo(models.m_driver, { targetKey: 'id_mp', foreignKey: 'id_mp' });
        models.m_pengadaan_detail.belongsTo(models.kendaraan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        // models.m_pengadaan_detail.belongsTo(models.alamat, { targetKey: 'id_mp', foreignKey: 'id_mp' });
        if (!models.m_pengadaan_detail.associations.alamatMuat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id_almuat",
                foreignKey: "id",
                as: "alamatMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.alamatBongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id_albongkar",
                foreignKey: "id",
                as: "alamatBongkar",
            });
        }
        models.m_pengadaan_detail.belongsTo(models.m_driver, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        const data = await models.m_pengadaan.findAll({
            attributes: [
                "id_mp",
                "msp",
                "mspk",
                "tgl_pickup",
                "tgl_update",
                "tgl_order",
                "spk_date",
                "status",
                "service",
                "biaya_muat",
                "biaya_muat_bongkar",
                "overtonase",
                "biaya_overtonase",
                "biaya_multi_drop",
                "biaya_lain",
                "diskon",
                "total_keseluruhan",
                "mp_ref"[
                    (Sequelize.literal(`(SELECT GROUP_CONCAT(msm.msm SEPARATOR ', ') 
                    FROM m_sm msm 
                    INNER JOIN m_pengadaan_detail mdet ON mdet.id_mpd = msm.id_mpd 
                    WHERE mdet.id_mp = m_pengadaan.id_mp)`),
                    "sm")
                ],
            ],
            include: [
                {
                    model: models.m_pengadaan_detail,
                    attributes: ["kendaraan", "id_supir"],
                    include: [
                        // {
                        //     model: models.m_driver,
                        //     attributes: ['nama'],
                        // },
                        {
                            model: models.kendaraan,
                            attributes: ["no_polisi"],
                        },
                        {
                            model: models.alamat,
                            as: "alamatMuat",
                            attributes: ["alamat", "kota"],
                        },
                        {
                            model: models.alamat,
                            as: "alamatBongkar",
                            attributes: ["alamat", "kota"],
                        },
                    ],
                },
                // {
                //     model: models.users,
                //     as: 'sales',
                //     attributes: ['nama_lengkap', 'id_bu_brench', 'kode_cabang'],
                //     where: { id_bu_brench: bubrench }
                // },
                // {
                //     model: models.customer,
                //     attributes: ['nama_perusahaan']
                // },
                // {
                //     model: models.m_status_order,
                //     attributes: ['akunting', 'act_akunting', 'tgl_act_3', 'operasional', 'kendaraan_operasional', 'tgl_act_4', 'purchasing', 'kendaraan_purchasing', 'tgl_act_5']
                // },
                // {
                //     model: models.users,
                //     as: 'admin',
                //     attributes: ['nama_lengkap'],
                // }
            ],
            where: {
                tgl_pickup: {
                    [Op.between]: [start_date, end_date],
                },
                msp: {
                    [Op.or]: [{ [Op.like]: "21-SO%" }, { [Op.like]: "11-RO-%" }],
                },
            },
            offset: parseInt(offset),
            limit: parseInt(limit),
            group: ["id_mp"],
            order: [["id_mp", "DESC"]],
        });

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching data" });
    }
};

exports.getSpListAll = async (req, res) => {
    try {
        models.m_pengadaan.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_albongkar",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            var caabangRace;
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "BES"
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY","JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY1", "SBY2","SUB"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2","SNT"];
                    break;
                case "Race Malang":
                    caabangRace = "MLG";
                    break;
                case "Race Makassar":
                    caabangRace = "SLW";
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "CRB";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDO";
                    break;

                default:
                    caabangRace = ""; // Set a default value or handle it according to your requirements
            }
            const options = {
                pagination: {
                    limit: limit,
                    offset: offset,
                },
                result: {
                    attributes: [
                        "id_mp",
                        "msp",
                        "mp_ref",
                        "tgl_pickup",
                        "tgl_order",
                        "memo",
                        "ph",
                    ],
                    group: [["msp"]],
                    order: [["tgl_order", "desc"]],
                    include: [
                        {
                            model: models.m_pengadaan_detail,
                            attributes: ["koli", "berat", "qty", "ikat"],
                            include: [
                                {
                                    model: models.alamat,
                                    attributes: ["alamat", "kota", "pic", "kecamatan"],
                                },
                            ],
                        },
                    ],
                    where: {
                        msp: {
                            [Op.or]: [{ [Op.like]: "21-SO%" }, { [Op.like]: "11-RO-%" }],
                        },
                        id_customer: 1,
                        ...(req.query.keyword
                            ? {
                                  [Op.or]: [
                                      {
                                          msp: {
                                              [Op.like]: `%${req.query.keyword}%`,
                                          },
                                      },
                                  ],
                              }
                            : {}),
                        ...(req.query.tglSp
                            ? {
                                  tgl_order: {
                                      [Op.gte]: new Date(req.query.tglSp), // Assuming req.query.tglSp is a valid date string
                                      [Op.lt]: new Date(
                                          new Date(req.query.tglSp).getTime() +
                                              24 * 60 * 60 * 1000
                                      ), // Add 24 hours to cover the entire day
                                  },
                              }
                            : {}),
                        // ...req.query.tglSp ? {

                        //     tgl_order: {
                        //         [Op.like]: `%${req.query.tglSp}%`
                        //     },
                        // } : {},
                        [Op.and]: [
                            {
                                mp_ref: {
                                    [Op.not]: null,
                                },
                            },
                            req.query.cabang
                                ? {
                                      mp_ref: req.query.cabang,
                                  }
                                : { mp_ref: caabangRace },
                        ],
                        ...(req.query.sekolahTujuan
                            ? {
                                  "$m_pengadaan_detail.alamat.pic$": {
                                      [Op.like]: `%${req.query.sekolahTujuan}%`,
                                  },
                              }
                            : {}),
                    },
                },
            };
            const [total, getData] = await Promise.all([
                models.m_pengadaan.findAll({ ...options.result }),
                models.m_pengadaan.findAll({ ...options.pagination, ...options.result }),
            ]);
            // const totalData = await models.m_pengadaan.findAll(
            //     {
            //         group: [['msp']],
            //         // distinct: true,
            //         order: [['id_mp', 'desc']],
            //         limit: limit,
            //         offset: offset,
            //         include: [
            //             {
            //                 model: models.m_pengadaan_detail,
            //                 // required: false,
            //                 include: [
            //                     { model: models.alamat }
            //                 ]
            //             }
            //         ],
            //         where: {
            //             ...req.query.keyword ? {
            //                 [Op.or]: [
            //                     {
            //                         msp: {
            //                             [Op.like]: `%${req.query.keyword}%`
            //                         },

            //                     },

            //                 ]
            //             } : {},
            //             ...req.query.tglSp ? {
            //                 tgl_order: {
            //                     [Op.gte]: new Date(req.query.tglSp), // Assuming req.query.tglSp is a valid date string
            //                     [Op.lt]: new Date(new Date(req.query.tglSp).getTime() + 24 * 60 * 60 * 1000) // Add 24 hours to cover the entire day
            //                 },
            //             } : {},
            //             // ...req.query.tglSp ? {

            //             //     tgl_order: {
            //             //         [Op.like]: `%${req.query.tglSp}%`
            //             //     },
            //             // } : {},
            //             [Op.and]: [
            //                 {
            //                     mp_ref: {
            //                         [Op.not]: null
            //                     }
            //                 },
            //                 req.query.cabang ? {
            //                     mp_ref: req.query.cabang
            //                 } : { mp_ref: caabangRace },

            //             ],
            //             ...(req.query.sekolahTujuan
            //                 ? {
            //                     '$m_pengadaan_detail.alamat.pic$': {
            //                         [Op.like]: `%${req.query.sekolahTujuan}%`
            //                     }
            //                 }
            //                 : {}),

            //         }
            //     }
            // )
            if (getData) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;
                const result = await Promise.all(
                    getData.map(async (item, index) => {
                        const getFaktur = await models.m_pengadaan_race.findAll({
                            where: {
                                referensi_1: item.memo,
                            },
                        });
                        var destinationMuat;
                        switch (item.mp_ref) {
                            case "JKT":
                            case "DKID":
                            case "JKT2":
                            case "DKIR":
                            case "BKS":
                            case "JKT5":
                            case "BES":
                                destinationMuat = "Jakarta";
                                break;

                            case "SBY":
                            case "SBY1":
                            case "SBY2":
                            case "SUB":
                                destinationMuat = "Surabaya";
                                break;

                            case "SMG":
                            case "SMG2":
                                destinationMuat = "Semarang";
                                break;

                            case "BDG":
                            case "BDG1":
                            case "BDG2":
                                destinationMuat = "Bandung";
                                break;

                            case "MDN":
                            case "MDN1":
                            case "MDN2":
                            case "SNT":
                                destinationMuat = "Medan";
                                break;

                            case "NAD":
                                destinationMuat = "Aceh";
                                break;

                            case "SLW":
                                destinationMuat = "Sulawesi";
                                break;

                            case "PKB":
                            case "PKU":
                                destinationMuat = "Pekanbaru";
                                break;

                            case "KLM":
                                destinationMuat = "Kalimantan";
                                break;

                            case "YGY":
                            case "JOG":
                                destinationMuat = "Yogyakarta";
                                break;

                            case "BLI":
                                destinationMuat = "Bali";
                                break;

                            case "PTK":
                                destinationMuat = "Pontianak";
                                break;

                            case "MDU":
                                destinationMuat = "Madiun";
                                break;
                            case "SKA":
                                destinationMuat = "Surakarta";
                                break;
                            case "MDO":
                                destinationMuat = "Manado";
                                break;
                            case "":
                                destinationMuat = "Jakarta";
                                break;

                            default:
                                destinationMuat = "Jakarta"; // Set a default value or handle it according to your requirements
                        }

                        var destinationBongkar =
                            item.m_pengadaan_detail?.alamat == null
                                ? "-"
                                : item.m_pengadaan_detail?.alamat.kota;

                        models.m_pengadaan_detail.belongsTo(models.alamat, {
                            targetKey: "id",
                            foreignKey: "id_albongkar",
                        });

                        const getKedaraan = await models.m_pengadaan_detail.findOne({
                            where: {
                                id_mp: item.id_mp,
                            },
                            include: [
                                {
                                    model: models.alamat,
                                },
                            ],
                        });
                        // const getSekolah = await models.alamat.findOne(
                        //     {
                        //         where: {
                        //             id: getKedaraan.id_albongkar

                        //         }

                        //     }
                        // )
                        return {
                            no: startIndex + index,
                            idMp: item.id_mp,
                            so: item.msp,
                            cabang: item.mp_ref,
                            sales: item.ph,
                            SjErlangga: item.memo,
                            ikat: item?.m_pengadaan_detail?.ikat || 0,
                            qty:
                                item.m_pengadaan_detail === null
                                    ? 0
                                    : item.m_pengadaan_detail.qty,
                            koli:
                                item.m_pengadaan_detail === null
                                    ? 0
                                    : item.m_pengadaan_detail.koli,
                            berat:
                                item.m_pengadaan_detail === null
                                    ? 0
                                    : item.m_pengadaan_detail.berat,
                            kecamatan:
                                getKedaraan == null || "" || 0
                                    ? "-"
                                    : getKedaraan.alamat == null
                                    ? "-"
                                    : getKedaraan?.alamat?.kecamatan,
                            kendaraan:
                                getKedaraan == null || "" || 0
                                    ? "-"
                                    : getKedaraan.kendaraan,
                            sekolahtujuan:
                                getKedaraan == null || "" || 0
                                    ? "-"
                                    : getKedaraan.alamat == null
                                    ? "-"
                                    : getKedaraan?.alamat?.pic,
                            alamat:
                                getKedaraan == null || "" || 0
                                    ? "-"
                                    : getKedaraan.alamat == null
                                    ? "-"
                                    : getKedaraan?.alamat?.alamat,
                            tglSp: core.moment(item.tgl_pickup).format("YYYY-MM-DD"),
                            destination: destinationMuat + " - " + destinationBongkar,
                            jumlahFaktur: getFaktur.length,
                            // data: item
                            // sekolah2: getSekolah.pic
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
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
// exports.getSpListDetail = async (req, res) => {
//     try {
//         models.m_pengadaan.hasMany(models.m_pengadaan_detail, { targetKey: 'id_mp', foreignKey: 'id_mp' });
//         models.m_pengadaan_detail.belongsTo(models.m_driver, { targetKey: 'id', foreignKey: 'id_supir' });
//         models.m_pengadaan_detail.belongsTo(models.alamat, { targetKey: 'id', foreignKey: 'id_albongkar' });
//         models.m_pengadaan_detail.belongsTo(models.m_sm, { targetKey: 'id_mpd', foreignKey: 'id_mpd' });

//         if (!models.m_pengadaan_detail.associations.unit) {
//             models.m_pengadaan_detail.belongsTo(models.kendaraan, { targetKey: 'id', foreignKey: 'id_unit', as: 'unit' });
//         }

//         const getPengadaan = await models.m_pengadaan.findAll(
//             {

//                 where: {
//                     id_mp: req.query.id_mp
//                 },
//                 // include: [
//                 //     {
//                 //         model: models.m_pengadaan_detail,
//                 //         include: [
//                 //             {
//                 //                 model: models.m_driver
//                 //             },
//                 //             {
//                 //                 model: models.kendaraan,
//                 //                 as: 'unit',

//                 //             },
//                 //             {
//                 //                 model: models.alamat,
//                 //             },
//                 //             {
//                 //                 model: models.m_sm,
//                 //             }
//                 //         ]
//                 //     }
//                 // ]
//             }
//         )
//         if (getPengadaan) {
//             output = {
//                 status: {
//                     code: 200,
//                     message: 'Succes Get Data'
//                 },

//                 data: await Promise.all(getPengadaan.map(async (i) => {

//                     const getDetail = await models.m_pengadaan_detail.findAll(
//                         {
//                             where: {
//                                 id_mp: i.id_mp,
//                                 is_deleted: 0,
//                             },
//                             include: [
//                                 {
//                                     model: models.m_driver
//                                 },
//                                 {
//                                     model: models.kendaraan,
//                                     as: 'unit',

//                                 },
//                                 {
//                                     model: models.alamat,
//                                 },
//                                 {
//                                     model: models.m_sm,
//                                 }
//                             ]
//                         }
//                     )
//                     return {
//                         idMp: i.id_mp,
//                         cabang: i.mp_ref,
//                         sp: i.msp,
//                         salesErl: i.ph,
//                         sjErl: i.memo,
//                         alamatInvoice: i.alamatInvoice,
//                         tgl_pickup: core.moment(i.tgl_pickup).format('YYYY-MM-DD HH:mm:ss'),
//                         jenisBarang: i.jenis_barang,
//                         detail: getDetail.map((ii) => {
//                             return {
//                                 idMpd: ii.id_mpd,
//                                 sm: ii.m_sm == null ? "-" : ii.m_sm.msm,
//                                 sekolahTujuan: ii.alamat == null ? "-" : ii.alamat.pic,
//                                 alamatSekolah: ii.alamat == null ? "-" : ii.alamat.alamat,
//                                 picTelp: ii.alamat == null ? "-" : ii.alamat.hp,
//                                 jenisKendaraan: ii.unit == null ? "-" : ii.unit.jenis_kendaraan,
//                                 noPol: ii.unit == null ? "-" : ii.unit.no_polisi,
//                                 driver: ii.m_driver == null ? "-" : ii.m_driver.nama,
//                                 qty: ii.qty,
//                                 koli: ii.koli,
//                                 berat: ii.berat,
//                                 ikat: ii.ikat,
//                             }
//                         })
//                         // detail: i.m_pengadaan_details.map((ii) => {
//                         //     return {
//                         //         idMpd: ii.id_mpd,
//                         //         sm: ii.m_sm == null ? "-" : ii.m_sm.msm,
//                         //         sekolahTujuan: ii.alamat == null ? "-" : ii.alamat.pic,
//                         //         alamatSekolah: ii.alamat == null ? "-" : ii.alamat.alamat,
//                         //         picTelp: ii.alamat == null ? "-" : ii.alamat.hp,
//                         //         jenisKendaraan: ii.unit == null ? "-" : ii.unit.jenis_kendaraan,
//                         //         noPol: ii.unit == null ? "-" : ii.unit.no_polisi,
//                         //         driver: ii.m_driver == null ? "-" : ii.m_driver.nama,
//                         //         qty: ii.qty,
//                         //         koli: ii.koli,
//                         //         berat: ii.berat,
//                         //         ikat: ii.ikat,

//                         //     }

//                         // })

//                     }
//                 }))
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

//driver mobile
exports.getSmDriver = async (req, res) => {
    try {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        models.m_sm.hasMany(models.kendaraanstatus, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        // kota muat

        if (!models.alamat.associations.kotaMuat) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.muat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_almuat",
                as: "muat",
            });
        }
        //kota bongkar
        if (!models.m_pengadaan_detail.associations.bongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "bongkar",
            });
        }
        if (!models.alamat.associations.kotaBongkar) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaBongkar",
            });
        }

        //mitra pickup
        if (!models.m_sm.associations.mitraPickup) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra_pickup",
                as: "mitraPickup",
            });
        }

        //driver 1
        if (!models.m_sm.associations.driver1) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
                as: "driver1",
            });
        }

        //unit mitra 1
        if (!models.m_sm.associations.unit1) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit1",
            });
        }

        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer",
        });
        models.m_sm.belongsTo(models.m_bu, { targetKey: "id_bu", foreignKey: "id_bu" });
        models.m_sm.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });
        models.m_sm.belongsTo(models.erl_brench_rep, {
            targetKey: "id",
            foreignKey: "id_rep",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const options = {
            pagination: {
                limit: limit,
                offset: offset,
            },
            result: {
                group: ["id_msm"],
                order: [["id_msm", "desc"]],
                where: {
                    id_bu: 21,
                    msm: {
                        [Op.like]: `%${"21-SJ"}%`,
                    },
                    is_deleted: 0,
                    ...(req.query.id_supir
                        ? {
                              id_driver: req.query.id_supir,
                          }
                        : {}),
                    ...(req.query.rep
                        ? {
                              keterangan_ap: req.query.rep,
                          }
                        : {}),
                    ...(req.query.keyword
                        ? {
                              [Op.or]: [
                                  {
                                      msm: {
                                          [Op.like]: `%${req.query.keyword}%`,
                                      },
                                  },
                              ],
                          }
                        : {}),
                },
                // limit: limit,
                // offset: offset,
                include: [
                    {
                        model: models.kendaraanstatus,
                        // required:true
                    },
                    {
                        model: models.m_bu,
                    },
                    {
                        model: models.m_bu_brench,
                    },
                    {
                        model: models.mitra,
                        as: "mitraPickup",
                    },

                    {
                        model: models.m_driver,
                        as: "driver1",
                    },

                    {
                        model: models.kendaraan,
                        as: "unit1",
                    },

                    {
                        model: models.erl_brench_rep,
                    },
                    {
                        model: models.m_pengadaan_detail,
                        required: false,
                        include: [
                            {
                                model: models.m_pengadaan,
                                include: [
                                    {
                                        model: models.customer,
                                    },
                                ],
                            },
                            {
                                model: models.alamat,
                                as: "muat",
                                required: false,
                                include: [
                                    {
                                        model: models.m_wil_kota,
                                        as: "kotaMuat",
                                    },
                                ],
                            },
                            {
                                model: models.alamat,
                                as: "bongkar",
                                required: true,
                                include: [
                                    {
                                        model: models.m_wil_kota,
                                        as: "kotaBongkar",
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        };
        const [total, getData] = await Promise.all([
            models.m_sm.findAll({ ...options.result }),
            models.m_sm.findAll({ ...options.pagination, ...options.result }),
        ]);

        // const getData = await models.m_sm.findAll(
        //     {
        //         group: ['id_msm'],
        //         order: [['id_msm', 'desc']],
        //         where: {
        //             is_deleted: 0,
        //             ...req.query.id_supir ? {
        //                 id_driver: req.query.id_supir
        //             } : {},

        //             ...req.query.keyword ? {
        //                 [Op.or]: [
        //                     {
        //                         msm: {
        //                             [Op.like]: `%${req.query.keyword}%`
        //                         },

        //                     },

        //                 ]
        //             } : {}
        //         },
        //         limit: limit,
        //         offset: offset,
        //         include: [
        //             {
        //                 model: models.kendaraanstatus,
        //                 // required:true

        //             },
        //             {
        //                 model: models.m_bu
        //             },
        //             {
        //                 model: models.m_bu_brench
        //             },
        //             {
        //                 model: models.mitra,
        //                 as: 'mitraPickup'
        //             },
        //             {
        //                 model: models.mitra,
        //                 as: 'mitra1'
        //             },
        //             {
        //                 model: models.mitra,
        //                 as: 'mitra2'
        //             },
        //             {
        //                 model: models.m_driver,
        //                 as: 'driver1'
        //             },
        //             {
        //                 model: models.m_driver,
        //                 as: 'driver2'
        //             },
        //             {
        //                 model: models.m_driver,
        //                 as: 'driver3'
        //             },
        //             {
        //                 model: models.kendaraan,
        //                 as: 'unit1'
        //             },
        //             {
        //                 model: models.kendaraan,
        //                 as: 'unit2'
        //             },
        //             {
        //                 model: models.kendaraan,
        //                 as: 'unit3'
        //             },
        //             {

        //                 model: models.m_pengadaan_detail,
        //                 required: false,
        //                 include: [
        //                     {
        //                         model: models.m_pengadaan,
        //                         include: [
        //                             {
        //                                 model: models.customer
        //                             }
        //                         ]

        //                     },
        //                     {
        //                         model: models.alamat,
        //                         as: 'muat',
        //                         required: false,
        //                         include: [
        //                             {
        //                                 model: models.m_wil_kota,
        //                                 as: 'kotaMuat'
        //                             }
        //                         ]
        //                     },
        //                     {
        //                         model: models.alamat,
        //                         as: 'bongkar',
        //                         required: true,
        //                         include: [
        //                             {
        //                                 model: models.m_wil_kota,
        //                                 as: 'kotaBongkar'
        //                             }
        //                         ]
        //                     },
        //                     // {
        //                     //     model: models.kendaraan,
        //                     //     as: 'kendaraanUnit'
        //                     // },
        //                     // {
        //                     //     model: models.m_driver
        //                     // }
        //                 ]
        //             }
        //         ]
        //     }
        // )
        // const getKendaraanStatus = await models.kendaraanstatus.findAll(
        //     {
        //         where:{
        //             id_pengemudi:req.query.id_supir
        //         }
        //     }
        // )
        // const getlatRep = await getData.map((i) => {
        //     return {
        //         lat: i.erl_brench_rep
        //     }
        // })

        if (getData) {
            const getKendaraanBBm =
                getData.length > 0 &&
                getData[0].unit1 &&
                getData[0].unit1.id_kendaraan_jenis !== undefined
                    ? await models.kendaraan_jenis_race.findOne({
                          where: {
                              // Safely map through getData while checking for null or undefined unit1
                              id_kendaraan_jenis: getData
                                  .filter(
                                      (i) =>
                                          i.unit1 &&
                                          i.unit1.id_kendaraan_jenis !== undefined
                                  )
                                  .map((i) => i.unit1.id_kendaraan_jenis)[0],
                          },
                      })
                    : {};
            const getRepFaktur = await models.erl_brench_rep.findAll({
                where: {
                    id: getData.map((i) => i.id_rep),
                },
            });

            const currentPage = Number(req.query.page) || 1; // Halaman saat ini
            const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
            const startIndex = (currentPage - 1) * itemsPerPage + 1;

            const getRep = await Promise.all(
                getData
                    .filter((item) => {
                        const emptyLoadStatus = item.kendaraanstatuses
                            .map((i) => i.empty_load)
                            .reverse()[0];
                        const FotoCheck = item.kendaraanstatuses
                            .map((i) => i.foto)
                            .reverse()[0];
                        // console.log('FotoCheck:', FotoCheck);
                        // return ((emptyLoadStatus === "Doc Complete" && FotoCheck === null) || emptyLoadStatus !== "Doc Complete") &&
                        return (
                            (emptyLoadStatus !== "Doc Complete" &&
                                emptyLoadStatus !== "Pending Pickup" &&
                                emptyLoadStatus !== "cancel" &&
                                emptyLoadStatus !== "Return to Pool" &&
                                emptyLoadStatus !== "Failed" &&
                                emptyLoadStatus !== "Doc Returned" &&
                                item.keterangan_ap.trim() !== "") ||
                            null
                        );
                        // FotoCheck !== null;
                    }) // Filter hanya data yang tidak "Success"
                    .map(async (item, index) => {
                        return {
                            rep: item.keterangan_ap,
                        };
                    })
                    .filter((item) => item.rep !== null)
            );
            const uniqueRep = getRep.filter(
                (item, index, self) => index === self.findIndex((t) => t.rep === item.rep)
            );

            // let no = (getData.length > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0
            const result = await Promise.all(
                getData
                    .filter((item) => {
                        const emptyLoadStatus = item.kendaraanstatuses
                            .map((i) => i.empty_load)
                            .reverse()[0];
                        const FotoCheck = item.kendaraanstatuses
                            .map((i) => i.foto)
                            .reverse()[0];
                        // console.log('FotoCheck:', FotoCheck);
                        // return ((emptyLoadStatus === "Doc Complete" && FotoCheck === null) || emptyLoadStatus !== "Doc Complete") &&
                        return (
                            emptyLoadStatus !== "Doc Complete" &&
                            emptyLoadStatus !== "Pending Pickup" &&
                            emptyLoadStatus !== "cancel" &&
                            emptyLoadStatus !== "Return to Pool" &&
                            emptyLoadStatus !== "Failed" &&
                            emptyLoadStatus !== "Doc Returned"
                        );
                        // FotoCheck !== null;
                    }) // Filter hanya data yang tidak "Success"
                    .map(async (item, index) => {
                        var kotaMuat;
                        switch (
                            item?.m_sm?.m_pengadaan_detail?.m_pengadaan?.mp_ref ??
                            ""
                        ) {
                            case "JKT":
                            case "DKID":
                            case "JKT2":
                            case "DKIR":
                            case "BKS":
                            case "JKT5":
                            case "BES":
                                kotaMuat = "Jakarta";
                                break;

                            case "SBY":
                            case "SBY1":
                            case "SBY2":
                            case "SUB":
                                kotaMuat = "Surabaya";
                                break;

                            case "SMG":
                            case "SMG2":
                                kotaMuat = "Semarang";
                                break;

                            case "BDG":
                            case "BDG1":
                            case "BDG2":
                                kotaMuat = "Bandung";
                                break;

                            case "MDN":
                            case "MDN1":
                            case "MDN2":
                            case "SNT":
                                kotaMuat = "Medan";
                                break;

                            case "NAD":
                                kotaMuat = "Aceh";
                                break;

                            case "SLW":
                                kotaMuat = "Makasar";
                                break;

                            case "PKB":
                            case "PKU":
                                kotaMuat = "Pekanbaru";
                                break;

                            case "KLM":
                                kotaMuat = "Banjarmasin";
                                break;

                            case "YGY":
                            case "JOG":
                                kotaMuat = "Yogyakarta";
                                break;

                            case "BLI":
                                kotaMuat = "Bali";
                                break;

                            case "PTK":
                                kotaMuat = "Pontianak";
                                break;
                            case "SKA":
                                kotaMuat = "Surakarta";
                                break;
                            case "MDO":
                                kotaMuat = "Manado";
                                break;

                            case "MDU":
                                kotaMuat = "Madiun";
                                break;
                            case "":
                                kotaMuat = "Jakarta";
                                break;

                            default:
                                kotaMuat = ""; // Set a default value or handle it according to your requirements
                        }
                        const getKendaraanStatus = await models.kendaraanstatus.findAll({
                            where: {
                                id_msm: item.id_msm,
                            },
                        });
                        const getPengadaan = await models.m_pengadaan.findOne({
                            where: {
                                id_mp: item.m_pengadaan_detail.id_mp,
                            },
                        });

                        const getType = getPengadaan?.msp?.startsWith("21-RO-") ? 0 : 1;

                        return {
                            no: startIndex + index,
                            idMsm: item.id_msm,
                            idMpd: item.m_pengadaan_detail.id_mpd,
                            sm: item.msm,
                            sp: item.m_pengadaan_detail?.m_pengadaan?.msp,
                            qty: item.qty,
                            ikat: item.ikat,
                            koli: item.koli,
                            berat: item.berat,
                            customer:
                                item.m_pengadaan_detail?.m_pengadaan?.customer == null
                                    ? "PT. Penerbit Erlangga"
                                    : item.m_pengadaan_detail?.m_pengadaan?.customer
                                          .nama_perusahaan,
                            kotamuat: kotaMuat,
                            idKendaraan: item.id_unit,
                            noPolisi: item.unit1 == null ? "-" : item.unit1.no_polisi,
                            idDriver: item.id_driver,
                            muat:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                            kotabongkar:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail.bongkar.kota,
                            lon:
                                item.m_pengadaan_detail?.bongkar?.pic == null
                                    ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                          ?.nama_kota
                                    : item.m_pengadaan_detail?.bongkar?.lon,
                            lat:
                                item.m_pengadaan_detail?.bongkar?.pic == null
                                    ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                          ?.nama_kota
                                    : item.m_pengadaan_detail?.bongkar?.lat,
                            latMuat: item.m_pengadaan_detail.muat.lat,
                            lonMuat: item.m_pengadaan_detail.muat.lon,
                            // muat: item.m_pengadaan_detail == null ? item.m_pengadaan_detail?.muat?.kota : (item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota) == null ? "-" : item.m_pengadaan_detail === null ? item.m_pengadaan_detail?.muat?.kota : (item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota),  ///// TESTING KOTA MUAT
                            penerima:
                                item.m_pengadaan_detail?.bongkar?.pic == null
                                    ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                          ?.nama_kota
                                    : item.m_pengadaan_detail?.bongkar?.pic,
                            idAlamat:
                                item.m_pengadaan_detail?.bongkar?.pic == null
                                    ? "-"
                                    : item.m_pengadaan_detail?.bongkar?.id,
                            tujuan:
                                item.m_pengadaan_detail?.bongkar?.pic == null
                                    ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                          ?.nama_kota
                                    : item.m_pengadaan_detail?.bongkar?.alamat,
                            tonase:
                                item.m_pengadaan_detail?.m_pengadaan?.overtonase == null
                                    ? "0"
                                    : item.m_pengadaan_detail?.m_pengadaan?.overtonase,
                            tglPickup:
                                core
                                    .moment(item.tgl_muat)
                                    .format("YYYY-MM-DD HH:mm:ss") == null
                                    ? "-"
                                    : core
                                          .moment(item.tgl_muat)
                                          .format("YYYY-MM-DD HH:mm:ss"),
                            idKendaraanStatus: item.kendaraanstatuses
                                .map((i) => i.id)
                                .reverse()[0],
                            kendaraan:
                                item.kendaraan == null || item.kendaraan == 0
                                    ? "-"
                                    : item.kendaraan,
                            // noPolisi: item.no_polisi == null || item.no_polisi == 0 ? "-" : item.no_polisi,
                            status: item.kendaraanstatuses
                                .map((i) => i.empty_load)
                                .reverse()[0],
                            keterangan: item.kendaraanstatuses
                                .map((i) => i.keterangan)
                                .reverse()[0],
                            memo:
                                item.memo == null && item.empty_load != "Success"
                                    ? "-"
                                    : item.memo,
                            type: getType,
                            sekolah:
                                getType == 1 ? "-" : item.m_pengadaan_detail?.muat?.pic,
                            onProcess: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Procees")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            onPickup: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Pickup")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),

                            onDelivery: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Delivery")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            unloading: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "unloading")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            imageunloading: (() => {
                                const photoUnloading = getKendaraanStatus
                                    .filter((item) => item.empty_load === "unloading")
                                    .map((item) =>
                                        item.foto == null || item.foto == ""
                                            ? "-"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              item.foto
                                    );

                                return photoUnloading.length > 0 ||
                                    item.foto == null ||
                                    item.foto
                                    ? photoUnloading[0]
                                    : "-";
                            })(),
                            SuccesBongkar: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Success")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            imageSuccesBongkar: (() => {
                                const photoBongkar = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Success")
                                    .map((item) =>
                                        item.foto == null || item.foto == ""
                                            ? "-"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              item.foto
                                    );

                                return photoBongkar.length > 0 ? photoBongkar[0] : "-";
                            })(),
                            DocumentComplete: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Doc Complete")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                        };
                    })
            );
            const id_mp = getData.map((i) => i.m_pengadaan_detail.id_mp)[0];

            let alamatMuat;

            // Check if `id_mp` is defined before querying
            if (id_mp !== undefined) {
                // If `id_mp` is defined, perform the query
                alamatMuat = await models.m_pengadaan.findOne({
                    where: {
                        id_mp: id_mp,
                    },
                });
            } else {
                // If `id_mp` is undefined, set `alamatMuat` to an empty object
                alamatMuat = {};
            }

            const alamatInvoice =
                alamatMuat == null
                    ? "Jl. H. Baping No.10, Susukan, Kec. Ciracas Ciracas JAKTIM, Kota DKI Jakarta INA 13750"
                    : alamatMuat.alamat_invoice;

            let config1 = {
                method: "get",
                maxBodyLength: Infinity,
                url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${alamatInvoice}`,
                headers: {},
            };
            const response = await axios.request(config1);
            const makeJsonData = JSON.stringify(response.data);
            const resutlData = JSON.parse(makeJsonData);
            const muatDataAlamat = resutlData.results;

            output = {
                status: {
                    code: 200,
                    message: "Success get Data",
                },
                data: {
                    totalData: result.length,
                    totalPage: Math.ceil(result.length / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    canLoadMore:
                        Math.ceil(result.length / req.query.limit) <=
                        Number(req.query.page)
                            ? false
                            : true,
                    id_mp: getData.map((i) => i.m_pengadaan_detail.id_mp)[0],
                    // latMuat: muatDataAlamat[0]?.geometry?.location?.lat ?? null,
                    // lonMuat: muatDataAlamat[0]?.geometry?.location?.lng ?? null,
                    lonRep: getData.map((i) => i?.erl_brench_rep?.longitude)[0] ?? "-",
                    latRep: getData.map((i) => i?.erl_brench_rep?.latitude)[0] ?? "-",
                    // lonRep: getData.map((i) => i.erl_brench_rep)[0] == null ? "-" : getData.map((i) => i.erl_brench_rep.latitude)[0],
                    latMuat: getData.map((i) => i.m_pengadaan_detail.muat.lat)[0],
                    lonMuat: getData.map((i) => i.m_pengadaan_detail.muat.lon)[0],
                    driverRek: getData.map((i) => i.driver1.rekening_norek)[0],
                    jenisKendaraan: getData.some((i) => i.unit1 == null)
                        ? "-"
                        : getData
                              .filter(
                                  (i) => i.unit1 && i.unit1.jenis_kendaraan !== undefined
                              )
                              .map((i) => i.unit1.jenis_kendaraan)[0] || "-",
                    bbm: getKendaraanBBm == null ? "-" : getKendaraanBBm.bbm,
                    kendaraanId: getData.map((i) => i.id_unit)[0],
                    rep: uniqueRep,
                    fakturReplat: getRepFaktur.map((i) => i.latitude)[0] ?? "-",
                    fakturReplon: getRepFaktur.map((i) => i.longitude)[0] ?? "-",
                    alamatMuat: alamatMuat == null ? "-" : alamatMuat.alamat_invoice,
                    order: req.query.id_supir ? result : {},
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
exports.hapusSmDriver = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        // const deleteData = await models.m_sm.update(

        //     {
        //         is_deleted: 1
        //     }, {
        //     where: {
        //         id_msm: req.body.id_msm
        //     }
        // }

        // )
        // if (deleteData) {
        const updDataDetail = await models.m_pengadaan_detail.update(
            {
                id_unit: 0,
                id_supir: 0,
                kendaraan: "",
            },
            {
                where: {
                    id_mpd: req.body.id_mpd,
                },
            }
        );
        // const updDataStatus = models.kendaraanstatus.destroy(
        //     {
        //         where: {
        //             id_msm: req.body.id_msm
        //         }
        //     }
        // )
        if (updDataDetail) {
            output = {
                status: {
                    code: 200,
                    message: "Success delete data",
                },
            };
        }

        // }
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
exports.getSmDriverMobile = async (req, res) => {
    try {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        models.m_sm.hasMany(models.kendaraanstatus, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        // kota muat

        if (!models.alamat.associations.kotaMuat) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.muat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_almuat",
                as: "muat",
            });
        }
        //kota bongkar
        if (!models.m_pengadaan_detail.associations.bongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "bongkar",
            });
        }
        if (!models.alamat.associations.kotaBongkar) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaBongkar",
            });
        }

        //mitra pickup
        if (!models.m_sm.associations.mitraPickup) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra_pickup",
                as: "mitraPickup",
            });
        }
        //mitra 1
        if (!models.m_sm.associations.mitra1) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra",
                as: "mitra1",
            });
        }
        //mitra 2
        if (!models.m_sm.associations.mitra2) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra_2",
                as: "mitra2",
            });
        }

        //driver mitra pickup
        if (!models.m_sm.associations.driverMitraPickUp) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
                as: "driverMitraPickUp",
            });
        }
        //driver 1
        if (!models.m_sm.associations.driver1) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
                as: "driver1",
            });
        }
        //driver mitra 2
        if (!models.m_sm.associations.driver2) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver_2",
                as: "driver2",
            });
        }
        //driver mitra 3
        if (!models.m_sm.associations.driver3) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver_3",
                as: "driver3",
            });
        }

        //unit mitra 1
        if (!models.m_sm.associations.unit1) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit1",
            });
        }
        //unit mitra 2
        if (!models.m_sm.associations.unit2) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit_2",
                as: "unit2",
            });
        }
        //unit mitra 3
        if (!models.m_sm.associations.unit3) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit_3",
                as: "unit3",
            });
        }

        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer",
        });
        models.m_sm.belongsTo(models.m_bu, { targetKey: "id_bu", foreignKey: "id_bu" });
        models.m_sm.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        // const countData = await models.m_sm.findAndCountAll(
        //     {

        //     }
        // )
        const getData = await models.m_sm.findAll({
            group: ["id_msm"],
            order: [["id_msm", "desc"]],
            where: {
                is_deleted: 0,
                ...(req.query.id_supir
                    ? {
                          id_driver: req.query.id_supir,
                      }
                    : {}),

                ...(req.query.keyword
                    ? {
                          [Op.or]: [
                              {
                                  msm: {
                                      [Op.like]: `%${req.query.keyword}%`,
                                  },
                              },
                          ],
                      }
                    : {}),
            },
            limit: limit,
            offset: offset,
            include: [
                {
                    model: models.kendaraanstatus,
                    // required:true
                },
                {
                    model: models.m_bu,
                },
                {
                    model: models.m_bu_brench,
                },
                {
                    model: models.mitra,
                    as: "mitraPickup",
                },
                {
                    model: models.mitra,
                    as: "mitra1",
                },
                {
                    model: models.mitra,
                    as: "mitra2",
                },
                {
                    model: models.m_driver,
                    as: "driver1",
                },
                {
                    model: models.m_driver,
                    as: "driver2",
                },
                {
                    model: models.m_driver,
                    as: "driver3",
                },
                {
                    model: models.kendaraan,
                    as: "unit1",
                },
                {
                    model: models.kendaraan,
                    as: "unit2",
                },
                {
                    model: models.kendaraan,
                    as: "unit3",
                },
                {
                    model: models.m_pengadaan_detail,
                    required: false,
                    include: [
                        {
                            model: models.m_pengadaan,
                            include: [
                                {
                                    model: models.customer,
                                },
                            ],
                        },
                        {
                            model: models.alamat,
                            as: "muat",
                            required: false,
                            include: [
                                {
                                    model: models.m_wil_kota,
                                    as: "kotaMuat",
                                },
                            ],
                        },
                        {
                            model: models.alamat,
                            as: "bongkar",
                            required: true,
                            include: [
                                {
                                    model: models.m_wil_kota,
                                    as: "kotaBongkar",
                                },
                            ],
                        },
                        // {
                        //     model: models.kendaraan,
                        //     as: 'kendaraanUnit'
                        // },
                        // {
                        //     model: models.m_driver
                        // }
                    ],
                },
            ],
        });
        // const getKendaraanStatus = await models.kendaraanstatus.findAll(
        //     {
        //         where:{
        //             id_pengemudi:req.query.id_supir
        //         }
        //     }
        // )

        if (getData) {
            let no = getData.length > 0 ? (req.query.page - 1) * req.query.limit + 1 : 0;
            const result = getData
                .filter(
                    (item) =>
                        item.kendaraanstatuses.map((i) => i.empty_load).reverse()[0] !=
                            "Doc Complete" ||
                        "Pending Pickup" ||
                        "cancel" ||
                        "Return to Pool" ||
                        "Failed"
                ) // Filter hanya data yang tidak "Success"
                .map((item) => {
                    return {
                        no: no++,
                        id: item.id_msm,
                        sm: item.msm,
                        sp: item.m_pengadaan_detail?.m_pengadaan?.msp,
                        customer:
                            item.m_pengadaan_detail?.m_pengadaan?.customer
                                .nama_perusahaan,
                        muat:
                            item.m_pengadaan_detail == null
                                ? item.m_pengadaan_detail?.muat?.kota
                                : item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota ==
                                  null
                                ? "-"
                                : item.m_pengadaan_detail === null
                                ? item.m_pengadaan_detail?.muat?.kota
                                : item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota, ///// TESTING KOTA MUAT
                        penerima:
                            item.m_pengadaan_detail?.bongkar?.pic == null
                                ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                      ?.nama_kota
                                : item.m_pengadaan_detail?.bongkar?.pic,
                        tujuan:
                            item.m_pengadaan_detail?.bongkar?.pic == null
                                ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                      ?.nama_kota
                                : item.m_pengadaan_detail?.bongkar?.alamat,
                        tonase:
                            item.m_pengadaan_detail?.m_pengadaan?.overtonase == null
                                ? "0"
                                : item.m_pengadaan_detail?.m_pengadaan?.overtonase,
                        tglPickup:
                            core.moment(item.tgl_muat).format("YYYY-MM-DD HH:mm:ss") ==
                            null
                                ? "-"
                                : core
                                      .moment(item.tgl_muat)
                                      .format("YYYY-MM-DD HH:mm:ss"),
                        idKendaraanStatus: item.kendaraanstatuses
                            .map((i) => i.id)
                            .reverse()[0],
                        kendaraan:
                            item.pickup_kendaraan == null || item.pickup_kendaraan == 0
                                ? "-"
                                : item.pickup_kendaraan,
                        status: item.kendaraanstatuses
                            .map((i) => i.empty_load)
                            .reverse()[0],
                        keterangan: item.kendaraanstatuses
                            .map((i) => i.keterangan)
                            .reverse()[0],
                        memo:
                            item.memo == null && item.empty_load != "Success"
                                ? "-"
                                : item.memo,
                    };
                });

            output = {
                status: {
                    code: 200,
                    message: "Success get Data",
                },
                data: {
                    totalData: result.length,
                    totalPage: Math.ceil(result.length / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    order: req.query.id_supir ? result : {},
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
exports.getHistoryKendaraanStatus = async (req, res) => {
    try {
        // kota muat

        if (!models.alamat.associations.kotaMuat) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.muat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_almuat",
                as: "muat",
            });
        }
        //kota bongkar
        if (!models.m_pengadaan_detail.associations.bongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "bongkar",
            });
        }
        if (!models.alamat.associations.kotaBongkar) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaBongkar",
            });
        }

        models.kendaraanstatus.belongsTo(models.m_sm, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer",
        });
        models.m_pengadaan.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_customer",
        });

        // if (!models.m_pengadaan_detail.associations.kotaAsal) {
        //     models.m_pengadaan_detail.belongsTo(models.m_wil_kota, { targetKey: 'id_kota', foreignKey: 'id_almuat', as: 'kotaAsal' });
        // }
        // if (!models.m_pengadaan_detail.associations.kotaBongkar) {
        //     models.m_pengadaan_detail.belongsTo(models.m_wil_kota, { targetKey: 'id_kota', foreignKey: 'id_albongkar', as: 'kotaBongkar' });
        // }
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        const getData = await models.kendaraanstatus.findAll({
            order: [["tgl_create", "desc"]],
            where: {
                id_msm: req.query.id_msm,
            },
            include: [
                {
                    model: models.m_sm,
                    include: [
                        {
                            model: models.m_pengadaan_detail,
                            include: [
                                {
                                    model: models.m_pengadaan,
                                    include: [
                                        {
                                            model: models.customer,
                                        },
                                        {
                                            model: models.alamat,
                                        },
                                    ],
                                },
                                {
                                    model: models.alamat,
                                    as: "muat",
                                    required: false,
                                    include: [
                                        {
                                            model: models.m_wil_kota,
                                            as: "kotaMuat",
                                        },
                                    ],
                                },
                                {
                                    model: models.alamat,
                                    as: "bongkar",
                                    required: true,
                                    include: [
                                        {
                                            model: models.m_wil_kota,
                                            as: "kotaBongkar",
                                        },
                                    ],
                                },
                                // {
                                //     model: models.m_wil_kota,
                                //     as: 'kotaAsal'
                                // },
                                // {
                                //     model: models.m_wil_kota,
                                //     as: 'kotaBongkar'
                                // },
                            ],
                        },
                    ],
                },
            ],
        });

        const getKendaraan = await models.kendaraan.findOne({
            where: {
                id:
                    getData.map((i) => i.id_kendaraan)[0] == null
                        ? {}
                        : getData.map((i) => i.id_kendaraan)[0],
            },
        });
        if (getData) {
            output = {
                status: {
                    code: 200,
                    message: "succes get data",
                },
                driver: getData.map((i) => i.nama_driver)[0],
                Nopol: getData.map((i) => i.no_polisi)[0],
                jenisKendaraan: getData.map((i) => i.m_sm.kendaraan)[0],
                kodeKendaraan: getKendaraan == null ? "-" : getKendaraan.kode_kendaraan,
                Customer: getData.map(
                    (i) => i.m_sm.m_pengadaan_detail.m_pengadaan.alamat.pic
                )[0],
                telpCustomer: getData.map(
                    (i) => i.m_sm.m_pengadaan_detail.m_pengadaan.alamat.hp
                )[0],
                picCustomer: getData.map(
                    (i) => i.m_sm.m_pengadaan_detail.m_pengadaan.alamat.jabatan
                )[0],
                data: getData.map((i) => {
                    var kotaMuat;
                    switch (i.m_sm.m_pengadaan_detail.m_pengadaan.mp_ref) {
                        case "JKT":
                        case "DKID":
                        case "JKT2":
                        case "DKIR":
                        case "BKS":
                        case "JKT5":
                        case "BES":
                            kotaMuat = "Jakarta";
                            break;

                        case "SBY":
                        case "SBY1":
                        case "SBY2":
                        case "SUB":
                            kotaMuat = "Surabaya";
                            break;

                        case "SMG":
                        case "SMG2":
                            kotaMuat = "Semarang";
                            break;

                        case "BDG":
                        case "BDG1":
                        case "BDG2":
                            kotaMuat = "Bandung";
                            break;

                        case "MDN":
                        case "MDN1":
                        case "MDN2":
                        case "SNT":
                            kotaMuat = "Medan";
                            break;

                        case "NAD":
                            kotaMuat = "Aceh";
                            break;

                        case "SLW":
                            kotaMuat = "Makasar";
                            break;

                        case "PKB":
                        case "PKU":
                            kotaMuat = "Pekanbaru";
                            break;

                        case "KLM":
                            kotaMuat = "Banjarmasin";
                            break;

                        case "YGY":
                        case "JOG":
                            kotaMuat = "Yogyakarta";
                            break;

                        case "BLI":
                            kotaMuat = "Bali";
                            break;

                        case "PTK":
                            kotaMuat = "Pontianak";
                            break;
                        case "SKA":
                            kotaMuat = "Surakarta";
                            break;
                        case "MDO":
                            kotaMuat = "Manado";
                            break;

                        case "MDU":
                            kotaMuat = "Madiun";
                            break;
                        case "":
                            kotaMuat = "Jakarta";
                            break;

                        default:
                            kotaMuat = "Jakarta"; // Set a default value or handle it according to your requirements
                    }
                    return {
                        SP: i.m_sm.m_pengadaan_detail.m_pengadaan.msp,
                        pickupDate: core
                            .moment(i.m_sm.m_pengadaan_detail.m_pengadaan.tgl_pickup)
                            .format("YYYY-MM-DD HH:mm:ss"),
                        updateDate: core
                            .moment(i.tgl_update)
                            .format("YYYY-MM-DD HH:mm:ss"),
                        alamatMuat: i.m_sm.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                        kotaMuat: kotaMuat,
                        kotaBongkar:
                            i.m_sm.m_pengadaan_detail == null
                                ? "-"
                                : i.m_sm.m_pengadaan_detail.bongkar.kota,
                        penerima:
                            i.m_sm.m_pengadaan_detail.bongkar == null
                                ? "-"
                                : i.m_sm.m_pengadaan_detail.bongkar.pic,
                        alamat:
                            i.m_sm.m_pengadaan_detail.bongkar == null
                                ? "-"
                                : i.m_sm.m_pengadaan_detail.bongkar.alamat,
                        lon:
                            i.m_sm.m_pengadaan_detail.bongkar == null
                                ? "-"
                                : i.m_sm.m_pengadaan_detail.bongkar.lon,
                        lat:
                            i.m_sm.m_pengadaan_detail.bongkar == null
                                ? "-"
                                : i.m_sm.m_pengadaan_detail.bongkar.lat,
                        sm: i.m_sm.msm,
                        customer: i.customer,
                        status: i.empty_load,
                        keterangan: i.keterangan,
                        date: core.moment(i.tgl_create).format("YYYY-MM-DD HH:mm:ss"),
                        foto:
                            i.foto == null || i.foto == ""
                                ? "https://api.eurekalogistics.co.id/images/no-pictures.png"
                                : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                  i.foto,
                    };
                }),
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
exports.getSmBerhasil = async (req, res) => {
    try {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        models.m_sm.hasMany(models.kendaraanstatus, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        // kota muat

        if (!models.alamat.associations.kotaMuat) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.muat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_almuat",
                as: "muat",
            });
        }
        //kota bongkar
        if (!models.m_pengadaan_detail.associations.bongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "bongkar",
            });
        }
        if (!models.alamat.associations.kotaBongkar) {
            models.alamat.belongsTo(models.m_wil_kota, {
                targetKey: "id_kota",
                foreignKey: "id_kota",
                as: "kotaBongkar",
            });
        }

        //mitra pickup
        if (!models.m_sm.associations.mitraPickup) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra_pickup",
                as: "mitraPickup",
            });
        }
        //mitra 1
        if (!models.m_sm.associations.mitra1) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra",
                as: "mitra1",
            });
        }
        //mitra 2
        if (!models.m_sm.associations.mitra2) {
            models.m_sm.belongsTo(models.mitra, {
                targetKey: "id_mitra",
                foreignKey: "id_mitra_2",
                as: "mitra2",
            });
        }

        //driver mitra pickup
        if (!models.m_sm.associations.driverMitraPickUp) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
                as: "driverMitraPickUp",
            });
        }
        //driver 1
        if (!models.m_sm.associations.driver1) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
                as: "driver1",
            });
        }
        //driver mitra 2
        if (!models.m_sm.associations.driver2) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver_2",
                as: "driver2",
            });
        }
        //driver mitra 3
        if (!models.m_sm.associations.driver3) {
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver_3",
                as: "driver3",
            });
        }

        //unit mitra 1
        if (!models.m_sm.associations.unit1) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit1",
            });
        }
        //unit mitra 2
        if (!models.m_sm.associations.unit2) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit_2",
                as: "unit2",
            });
        }
        //unit mitra 3
        if (!models.m_sm.associations.unit3) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit_3",
                as: "unit3",
            });
        }

        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer",
        });
        models.m_sm.belongsTo(models.m_bu, { targetKey: "id_bu", foreignKey: "id_bu" });
        models.m_sm.belongsTo(models.m_bu_brench, {
            targetKey: "id_bu_brench",
            foreignKey: "id_bu_brench",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        // const countData = await models.m_sm.findAndCountAll(
        //     {

        //     }
        // )
        const getData = await models.m_sm.findAll({
            group: ["id_msm"],
            order: [["id_msm", "desc"]],
            where: {
                is_deleted: 0,

                ...(req.query.id_supir
                    ? {
                          id_driver: req.query.id_supir,
                      }
                    : {}),

                ...(req.query.keyword
                    ? {
                          [Op.or]: [
                              {
                                  msm: {
                                      [Op.like]: `%${req.query.keyword}%`,
                                  },
                              },
                          ],
                      }
                    : {}),
            },

            limit: limit,
            offset: offset,
            include: [
                {
                    model: models.kendaraanstatus,
                    where: {
                        empty_load: "Success",
                    },
                    required: true,
                },
                {
                    model: models.m_bu,
                },
                {
                    model: models.m_bu_brench,
                },
                {
                    model: models.mitra,
                    as: "mitraPickup",
                },
                {
                    model: models.mitra,
                    as: "mitra1",
                },
                {
                    model: models.mitra,
                    as: "mitra2",
                },
                {
                    model: models.m_driver,
                    as: "driver1",
                },
                {
                    model: models.m_driver,
                    as: "driver2",
                },
                {
                    model: models.m_driver,
                    as: "driver3",
                },
                {
                    model: models.kendaraan,
                    as: "unit1",
                },
                {
                    model: models.kendaraan,
                    as: "unit2",
                },
                {
                    model: models.kendaraan,
                    as: "unit3",
                },
                {
                    model: models.m_pengadaan_detail,
                    required: false,
                    include: [
                        {
                            model: models.m_pengadaan,
                            include: [
                                {
                                    model: models.customer,
                                },
                            ],
                        },
                        {
                            model: models.alamat,
                            as: "muat",
                            required: false,
                            include: [
                                {
                                    model: models.m_wil_kota,
                                    as: "kotaMuat",
                                },
                            ],
                        },
                        {
                            model: models.alamat,
                            as: "bongkar",
                            required: true,
                            include: [
                                {
                                    model: models.m_wil_kota,
                                    as: "kotaBongkar",
                                },
                            ],
                        },
                        // {
                        //     model: models.kendaraan,
                        //     as: 'kendaraanUnit'
                        // },
                        // {
                        //     model: models.m_driver
                        // }
                    ],
                },
            ],
        });
        // const getKendaraanStatus = await models.kendaraanstatus.findAll(
        //     {
        //         where:{
        //             id_pengemudi:req.query.id_supir
        //         }
        //     }
        // )

        if (getData) {
            let no = getData.length > 0 ? (req.query.page - 1) * req.query.limit + 1 : 0;
            const result = getData.map((item) => {
                return {
                    no: no++,
                    id: item.id_msm,
                    sm: item.msm,
                    sp: item.m_pengadaan_detail?.m_pengadaan?.msp,
                    customer:
                        item.m_pengadaan_detail?.m_pengadaan?.customer.nama_perusahaan,
                    muat:
                        item.m_pengadaan_detail == null
                            ? item.m_pengadaan_detail?.muat?.kota
                            : item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota == null
                            ? "-"
                            : item.m_pengadaan_detail === null
                            ? item.m_pengadaan_detail?.muat?.kota
                            : item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota, ///// TESTING KOTA MUAT
                    tujuan:
                        item.m_pengadaan_detail?.bongkar?.kota == null
                            ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar
                                  ?.nama_kota
                            : item.m_pengadaan_detail?.bongkar?.kota,
                    tonase:
                        item.m_pengadaan_detail?.m_pengadaan?.overtonase == null
                            ? "0"
                            : item.m_pengadaan_detail?.m_pengadaan?.overtonase,
                    tglPickup:
                        core.moment(item.tgl_muat).format("YYYY-MM-DD HH:mm:ss") == null
                            ? "-"
                            : core.moment(item.tgl_muat).format("YYYY-MM-DD HH:mm:ss"),
                    // kapal: item.nama_kapal,
                    // destinoation2: item.m_pengadaan_detail?.bongkar?.kota == null ? item.m_pengadaan_detail?.bongkar?.kota?.kotaBongkar?.nama_kota : item.m_pengadaan_detail?.bongkar?.kota,
                    // muat: item.m_pengadaan_detail == null ? item.m_pengadaan_detail?.muat?.kota : (item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota) == null ? "-" : item.m_pengadaan_detail === null ? item.m_pengadaan_detail?.muat?.kota : (item.m_pengadaan_detail.muat?.kotaMuat?.nama_kota),  ///// TESTING KOTA MUAT
                    // bongkar: item.m_pengadaan_detail === null ? item.m_pengadaan_detail?.bongkar?.kota : (item.m_pengadaan_detail?.bongkar?.kotaBongkar?.nama_kota) == null ? "-" : item.m_pengadaan_detail === null ? item.m_pengadaan_detail?.bongkar?.kota : (item.m_pengadaan_detail?.bongkar?.kotaBongkar?.nama_kota),  ////TESTING KOTA BONGKAR
                    // vendor: item.m_pengadaan_detail === null ? "-" : item.m_pengadaan_detail.kendaraanUnit === null ? "-" : item.m_pengadaan_detail.kendaraanUnit.vendor,
                    // "###PickUpMitra": "------------------------------------------",
                    idKendaraanStatus: item.kendaraanstatuses
                        .map((i) => i.id)
                        .reverse()[0],
                    kendaraan:
                        item.pickup_kendaraan == null || item.pickup_kendaraan == 0
                            ? "-"
                            : item.pickup_kendaraan,
                    status: item.kendaraanstatuses.map((i) => i.empty_load).reverse()[0],
                    keterangan: item.kendaraanstatuses
                        .map((i) => i.keterangan)
                        .reverse()[0],
                    memo:
                        item.memo == null && item.empty_load != "Success"
                            ? "-"
                            : item.memo,
                };
            });

            output = {
                status: {
                    code: 200,
                    message: "Success get Data",
                },
                data: {
                    totalData: getData.length,
                    totalPage: Math.ceil(getData.length / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    order: req.query.id_supir ? result : {},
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
exports.getOptionStatus = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        const getStatus = await models.m_status_master.findAll({
            where: {
                id_status: [0, 1, 2, 3, 5, 7, 9, 10, 11, 15, 16, 17, 18, 19],
            },
        });
        if (getStatus) {
            output = {
                status: {
                    code: 200,
                    message: "succes get data",
                },
                data: getStatus.map((i) => {
                    return {
                        statusId: i.id_status,
                        status: i.status_name,
                        keterangan: i.remark,
                    };
                }),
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
exports.DriverPosition = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )

        // if (getUser) {
        const addPosition = await models.kendaraanstatus.create({
            id_kendaraan: req.body.id_kendaraan,
            no_polisi: req.body.no_polisi,
            id_pengemudi: req.body.id_pengemudi,
            nama_driver: req.body.nama_driver,
            id_msm: req.body.id_msm,
            kondisi_kendaraan: "no ready",
            action: req.body.action,
            empty_load: req.body.empty_load,
            keterangan: req.body.keterangan,
            memo: null,
            customer: req.body.customer,
            posisi: req.body.posisi,
            longitude: req.body.longitude,
            latitude: req.body.latitude,
            tujuan: req.body.tujuan,
            tgl_update: Date.now(),
            id_user: 1,
            tgl_create: Date.now(),
        });
        // if()
        // const updStatus = await models.m_sm.update(
        //     {
        //         status_perubahan:req.body.action
        //     },
        //     {
        //         where:{

        //         }
        //     }
        // )
        if (addPosition) {
            if (addPosition.empty_load == "Success") {
                const addPoint = await models.reward.create({
                    id_driver: req.body.id_pengemudi,
                    id_msm: req.body.id_msm,
                    point: 10,
                    keterangan: "berhasil mendapatkan 10 point",
                });
                if (addPoint) {
                    const getPoint = await models.m_driver.findOne({
                        where: {
                            id: req.body.id_pengemudi,
                        },
                    });
                    const pointBefore =
                        getPoint.total_point == null ? 0 : getPoint.total_point;
                    const countPoint = await models.m_driver.update(
                        {
                            total_point: Number(pointBefore + addPoint.point),
                        },
                        {
                            where: {
                                id: req.body.id_pengemudi,
                            },
                        }
                    );
                    if (countPoint) {
                        output = {
                            status: {
                                code: 200,
                                message:
                                    "status berhasil dirubah menjadi " +
                                    addPosition.empty_load,
                            },
                        };
                    }
                }
            } else {
                output = {
                    status: {
                        code: 200,
                        message:
                            "status berhasil dirubah menjadi " + addPosition.empty_load,
                    },
                };
            }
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
exports.DriverPositionMobile = async (req, res) => {
    try {
        if (!req.file) {
            const addPosition = await models.kendaraanstatus.create({
                id_kendaraan: req.body.id_kendaraan,
                no_polisi: req.body.no_polisi,
                id_pengemudi: req.body.id_pengemudi,
                nama_driver: req.body.nama_driver,
                id_msm: req.body.id_msm,
                kondisi_kendaraan: "no ready",
                action: req.body.action,
                empty_load: req.body.empty_load,
                keterangan: req.body.keterangan,
                memo: req.body.memo,
                customer: req.body.customer,
                posisi: req.body.posisi,
                longitude: req.body.longitude,
                latitude: req.body.latitude,
                tujuan: req.body.tujuan,
                tgl_update: Date.now(),
                id_user: 1,
                tgl_create: Date.now(),
                foto: null,
            });

            if (addPosition) {
                output = {
                    status: {
                        code: 200,
                        message:
                            "status berhasil dirubah menjadi " + addPosition.empty_load,
                    },
                };
            } else {
                output = {
                    status: {
                        code: 402,
                        message:
                            "status berhasil dirubah menjadi " + addPosition.empty_load,
                    },
                };
            }
        } else {
            const addPosition = await models.kendaraanstatus.create({
                id_kendaraan: req.body.id_kendaraan,
                no_polisi: req.body.no_polisi,
                id_pengemudi: req.body.id_pengemudi,
                nama_driver: req.body.nama_driver,
                id_msm: req.body.id_msm,
                kondisi_kendaraan: "no ready",
                action: req.body.action,
                empty_load: req.body.empty_load,
                keterangan: req.body.keterangan,
                memo: req.body.memo,
                customer: req.body.customer,
                posisi: req.body.posisi,
                longitude: req.body.longitude,
                latitude: req.body.latitude,
                tujuan: req.body.tujuan,
                tgl_update: Date.now(),
                id_user: 1,
                tgl_create: Date.now(),
                foto: req.file.filename,
            });

            if (addPosition) {
                output = {
                    status: {
                        code: 200,
                        message:
                            "status berhasil dirubah menjadi " + addPosition.empty_load,
                    },
                };
            }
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
exports.updateMemo = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        const updateData = await models.kendaraanstatus.update(
            {
                memo: req.body.memo,
            },
            {
                where: {
                    id: req.body.id,
                    // empty_load: 'Success'
                },
            }
        );
        if (updateData) {
            output = {
                status: {
                    code: 200,
                    message: "succes update memo",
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
exports.updatePhoto = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        const upldFoto = await models.kendaraanstatus.update(
            {
                foto: req.file.filename,
            },
            {
                where: {
                    id: req.body.id,
                },
            }
        );
        if (upldFoto) {
            output = {
                status: {
                    code: 200,
                    message: "Berhasil Upload foto",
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
exports.historyReward = async (req, res) => {
    try {
        models.reward.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });
        models.reward.belongsTo(models.m_sm, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });
        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getHistory = await models.reward.findAndCountAll({
                ...(req.query.id_driver
                    ? {
                          where: {
                              id_driver: req.query.id_driver,
                          },
                      }
                    : {}),
                limit: limit,
                offset: offset,
                include: [
                    {
                        model: models.m_driver,
                    },
                    {
                        model: models.m_sm,
                    },
                ],
            });
            if (getHistory.rows) {
                let no =
                    getHistory.count > 0 ? (req.query.page - 1) * req.query.limit + 1 : 0;
                const result = getHistory.rows.map((item) => {
                    return {
                        no: no++,
                        sm: item.m_sm.msm,
                        keterangan: item.keterangan,
                        date: core.moment(item.createdAt).format("YYYY-MM-DD HH:mm:ss"),
                    };
                });
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    data: {
                        totalData: getHistory.count,
                        totalPage: Math.ceil(getHistory.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        order: req.query.id_driver ? result : {},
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
exports.updatelongLat = async (req, res) => {
    try {
        const getUser = await models.m_driver.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const updateData = await models.alamat.update(
                {
                    lat: req.body.lat_new,
                    lon: req.body.lon_new,
                },
                {
                    where: {
                        id: req.body.id_alamat,
                    },
                }
            );

            if (updateData) {
                const updateHistory = await models.history_pengiriman.create({
                    history_pengiriman: req.body.history_pengiriman,
                    id_alamat: req.body.id_alamat,
                    id_driver: req.user.id,
                    lat_old: req.body.lat_old,
                    lon_old: req.body.lon_old,
                    lat_new: req.body.lat_new,
                    lon_new: req.body.lon_new,
                    status: 1,
                });
                if (updateHistory) {
                    output = {
                        status: {
                            code: 200,
                            message: "Success update Data",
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
//alamat

exports.getListAlamat = async (req, res) => {
    try {
        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );
        models.alamat.belongsTo(models.m_wil_provinsi, {
            targetKey: "id_provinsi",
            foreignKey: "id_provinsi",
        });
        models.alamat.belongsTo(models.m_wil_kota, {
            targetKey: "id_kota",
            foreignKey: "id_kota",
        });
        models.alamat.belongsTo(models.m_wil_kecamatan, {
            targetKey: "id_kecamatan",
            foreignKey: "id_kecamatan",
        });

        const getlistSekolah = await models.alamat.findAndCountAll({
            limit: limit,
            offset: offset,
            order: [["id", "desc"]],
            include: [
                {
                    model: models.m_wil_provinsi,
                },
                {
                    model: models.m_wil_kota,
                },
                {
                    model: models.m_wil_kecamatan,
                },
            ],
            where: {
                id_customer: 1,
                jabatan: "Sales Erlangga",
                ...(req.query.keyword
                    ? {
                          [Op.or]: [
                              {
                                  pic: {
                                      [Op.like]: `%${req.query.keyword}%`,
                                  },
                              },
                          ],
                      }
                    : {}),
            },
        });
        if (getlistSekolah) {
            const currentPage = Number(req.query.page) || 1; // Halaman saat ini
            const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
            const startIndex = (currentPage - 1) * itemsPerPage + 1;
            const result = getlistSekolah.rows.map((item, index) => {
                return {
                    no: startIndex + index,
                    id: item.id,
                    sekolah: item.pic,
                    alamat: item.alamat,
                    kecamatan: item.kecamatan,
                    provinsi:
                        item.m_wil_provinsi == null
                            ? "-"
                            : item.m_wil_provinsi.nama_provinsi,
                    // kota1: item.m_wil_kota == null ? "-" : item.m_wil_kota.nama_kota,
                    kota: item.kota,
                    kodeWilayah: item.kode_wilayah,
                    lat: item.lat,
                    long: item.lon,
                };
            });
            output = {
                status: {
                    code: 200,
                    message: "Success get Data",
                },
                data: {
                    totalData: getlistSekolah.count,
                    totalPage: Math.ceil(getlistSekolah.count / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    order: result,
                },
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
exports.AlamatDetail = async (req, res) => {
    try {
        // const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));
        models.alamat.belongsTo(models.m_wil_provinsi, {
            targetKey: "id_provinsi",
            foreignKey: "id_provinsi",
        });

        const getlistSekolah = await models.alamat.findOne({
            order: [["id", "desc"]],
            where: {
                id_customer: 1,
                jabatan: "Sales Erlangga",
                id: req.query.id,
            },
            include: [
                {
                    model: models.m_wil_provinsi,
                },
            ],
        });
        const getHistory = await models.history_pengiriman.findAll({
            order: [["id", "desc"]],
            where: {
                id_alamat: getlistSekolah.id,
            },
        });
        if (getlistSekolah) {
            output = {
                status: {
                    code: 200,
                    message: "Success get Data",
                },
                id: getlistSekolah.id,
                sekolah: getlistSekolah.pic,
                alamat: getlistSekolah.alamat,
                kecamatan: getlistSekolah.kecamatan,
                provinsi:
                    getlistSekolah.m_wil_provinsi == null
                        ? "-"
                        : getlistSekolah.m_wil_provinsi.nama_provinsi,
                kota: getlistSekolah.kota,
                kodeWilayah: getlistSekolah.kode_wilayah,
                lat: getlistSekolah.lat,
                lon: getlistSekolah.lon,
                history: await Promise.all(
                    getHistory.map(async (item) => {
                        if (item.id_user == null && item.id_driver != null) {
                            const getDriver = await models.m_driver.findOne({
                                // limit:1,
                                where: {
                                    id: item.id_driver,
                                },
                            });
                            if (getDriver) {
                                return {
                                    // sekolah: getDataAlamat.pic,
                                    massage: item.history_pengiriman,
                                    user: getDriver.nama,
                                    tanggal: core
                                        .moment(item.createdAt)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                    lat_old: item.lat_old,
                                    lon_old: item.lon_old,
                                    lat_new: item.lat_new,
                                    lon_new: item.lon_new,
                                };
                            }
                        } else {
                            const getUser = await models.users.findOne({
                                where: {
                                    id: item.id_user,
                                },
                            });
                            if (getUser) {
                                return {
                                    // sekolah: getDataAlamat.pic,
                                    massage: item.history_pengiriman,
                                    user: getUser.nama_lengkap,
                                    lat_old: item.lat_old,
                                    lon_old: item.lon_old,
                                    lat_new: item.lat_new,
                                    lon_new: item.lon_new,

                                    tanggal: core
                                        .moment(item.createdAt)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                };
                            }
                        }
                    })
                ),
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
exports.getSelectAlamat = async (req, res) => {
    try {
        const getDataProvinsi = await models.m_wil_provinsi.findAll({});
        const getDataKota = await models.m_wil_kota.findAll({
            ...(req.query.id_provinsi
                ? {
                      where: {
                          id_provinsi: req.query.id_provinsi,
                      },
                  }
                : {}),
        });
        const getDataKecamatan = await models.m_wil_kecamatan.findAll({
            ...(req.query.id_kota
                ? {
                      where: {
                          id_kota: req.query.id_kota,
                      },
                  }
                : {}),
        });

        if (getDataProvinsi && getDataKecamatan && getDataKota) {
            output = {
                status: {
                    code: 200,
                    message: "Succes Get Data",
                },
                provinsi: getDataProvinsi.map((i) => {
                    return {
                        id_provinsi: i.id_provinsi,
                        provinsi: i.nama_provinsi,
                    };
                }),
                kota: req.query.id_provinsi
                    ? getDataKota.map((i) => {
                          return {
                              id_kota: i.id_kota,
                              kota: i.nama_kota,
                          };
                      })
                    : {},
                kecamatan: req.query.id_kota
                    ? getDataKecamatan.map((i) => {
                          return {
                              id_kecamatan: i.id_kecamatan,
                              kecamatan: i.nama_kecamatan,
                          };
                      })
                    : {},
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
exports.createAlamat = async (req, res) => {
    try {
        const getDataSekolah = await models.alamat.findOne({
            where: {
                pic: {
                    [Op.like]: `%${req.body.sekolah}%`,
                },
            },
        });
        if (!getDataSekolah) {
            const createData = await models.alamat.create({
                id_customer: 1,
                jabatan: "Sales Erlangga",
                hp: 0,
                email: "",
                foto: "",
                pic: req.body.sekolah,
                alamat: req.body.alamat,
                alamat_detail: req.body.alamat,
                id_kecamatan: req.body.id_kecamatan,
                id_kota: req.body.id_kota,
                id_provinsi: req.body.id_provinsi,
                kecamatan: req.body.kecamatan,
                kota: req.body.kota,
                kode_wilayah: req.body.kode_wilayah,
                kode_provinsi: "",
                ritase: 0.0,
                lat: req.body.lat,
                lon: req.body.lon,
            });

            if (createData) {
                output = {
                    status: {
                        code: 200,
                        message: "Success create Sekolah",
                    },
                };
            }
        } else {
            output = {
                status: {
                    code: 402,
                    message: "Nama Sekolah sudah terdaftar",
                },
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
exports.updateAlamat = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const updateData = await models.alamat.update(
                {
                    pic: req.body.sekolah,
                    alamat: req.body.alamat,
                    alamat_detail: req.body.alamat,
                    id_kota: req.body.id_kota,
                    id_provinsi: req.body.id_provinis,
                    kecamatan: req.body.kecamatan,
                    kecamatan: req.body.kecamatan,
                    kota: req.body.kota,
                    kode_wilayah: req.body.kode_wilayah,
                    lat: req.body.lat_new,
                    lon: req.body.lon_new,
                },
                {
                    where: {
                        id: req.body.id,
                    },
                }
            );

            if (updateData) {
                const updateHistory = await models.history_pengiriman.create({
                    history_pengiriman: req.body.history_pengiriman,
                    id_alamat: req.body.id,
                    id_user: req.user.id,
                    lat_old: req.body.lat_old,
                    lon_old: req.body.lon_old,
                    lat_new: req.body.lat_new,
                    lon_new: req.body.lon_new,
                    status: 1,
                });
                if (updateHistory) {
                    output = {
                        status: {
                            code: 200,
                            message: "Success update Data",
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
exports.histotyPerubahanAlamat = async (req, res) => {
    try {
        // models.history_pengiriman.belongsTo(models.alamat, { targetKey: 'id', foreignKey: 'id_alamat' });
        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getData = await models.history_pengiriman.findAndCountAll({
                order: [["id", "desc"]],
                limit: limit,
                offset: offset,
            });
            if (getData.rows) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;

                const result = await Promise.all(
                    getData.rows.map(async (item, index) => {
                        const getDataAlamat = await models.alamat.findOne({
                            // limit:1,
                            where: {
                                id: item.id_alamat,
                            },
                        });
                        if (item.id_user == null && item.id_driver != null) {
                            const getDriver = await models.m_driver.findOne({
                                // limit:1,
                                where: {
                                    id: item.id_driver,
                                },
                            });
                            if (getDriver) {
                                return {
                                    no: startIndex + index,
                                    sekolah: getDataAlamat.pic,
                                    massage: item.history_pengiriman,
                                    user: getDriver.nama,
                                    lat_old: item.lat_old,
                                    lon_old: item.lon_old,
                                    lat_new: item.lat_new,
                                    lon_new: item.lon_new,
                                    tanggal: core
                                        .moment(item.createdAt)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                };
                            }
                        } else {
                            const getUser = await models.users.findOne({
                                where: {
                                    id: item.id_user,
                                },
                            });
                            if (getUser) {
                                return {
                                    no: startIndex + index,
                                    sekolah: getDataAlamat.pic,
                                    massage: item.history_pengiriman,
                                    user: getUser.nama_lengkap,
                                    lat_old: item.lat_old,
                                    lon_old: item.lon_old,
                                    lat_new: item.lat_new,
                                    lon_new: item.lon_new,
                                    tanggal: core
                                        .moment(item.createdAt)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                };
                            }
                        }
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    totalData: getData.count,
                    totalPage: Math.ceil(getData.count / req.query.limit),
                    limit: Number(req.query.limit),
                    currentPage: Number(req.query.page),
                    order: result,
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
// monitoring
exports.MonitoringSJ = async (req, res) => {
    try {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        // models.m_sm.hasMany(models.kendaraanstatus, { targetKey: 'id_msm', foreignKey: 'id_msm' });
        models.m_sm.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });
        if (!models.m_sm.associations.unit) {
            models.m_sm.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit",
            });
        }
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_albongkar",
        });
        models.m_sm.hasMany(models.kendaraanstatus, {
            targetKey: "id_msm",
            foreignKey: "id_msm",
        });

        models.m_pengadaan.belongsTo(models.customer, {
            targetKey: "id_customer",
            foreignKey: "id_customer",
        });
        models.m_pengadaan.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_customer",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            //     var caabangRace;
            //     switch (req.user.buBrench) {
            //         case "Race Jakarta":
            //             caabangRace = ['JKT', 'DKID', 'JKT2', 'DKIR', 'BKS', 'JKT5', 'BNT', 'BGR'];
            //             break;
            //         case "Race Yogyakarta":
            //             caabangRace = "YGY";
            //             break;
            //         case "Race Surabaya":
            //             caabangRace = ['SBY', 'SBY1', 'SBY2'];
            //             break;
            //         case "Race Semarang":
            //             caabangRace = ['SMG', 'SMG2'];
            //             break;
            //         case "Race Pekanbaru":
            //             caabangRace = 'PKB';
            //             break;
            //         case "Race Medan":
            //             caabangRace = ['MDN', 'MDN1', 'MDN2'];
            //             break;
            //         case "Race Malang":
            //             caabangRace = 'MLG';
            //             break;
            //         case "Race Makassar":
            //             caabangRace = 'SLW';
            //             break;
            //         case "Race Madiun":
            //             caabangRace = 'MDU';
            //             break;
            //         case "Race Bandung":
            //             caabangRace = ['BDG', 'BDG1', 'BDG2']
            //             break;
            //         case "Race Bali":
            //             caabangRace = 'BLI';
            //             break;
            //         case "Race Padang":
            //             caabangRace = 'PDG';
            //             break;
            //         case "Race Aceh":
            //             caabangRace = 'NAD';
            //             break;
            //         case "Race Lampung":
            //             caabangRace = 'LMP';
            //             break;
            //         case "Race Samarinda":
            //             caabangRace = 'KLM';
            //             break;
            //         case "Race Cirebon":
            //             caabangRace = "CRB";
            //             break;
            //         case "Race Palembang":
            //             caabangRace = ["SBS","PLM"];
            //             break;
            //         case "Race Pontianak":
            //             caabangRace = "PTK";
            //             break;

            //         default:
            //             caabangRace = ''; // Set a default value or handle it according to your requirements
            //     }
            // }

            const options = {
                pagination: {
                    limit: limit,
                    offset: offset,
                },
                result: {
                    // distinct: true,
                    // raw:true,
                    order: [["tgl_muat", "desc"]],
                    where: {
                        id_bu_brench: req.user.buBrenchid,
                        // tgl_update: {
                        //     [Op.between]: ['2022-12-01', Date()] // Replace '2022-01-01' with your start date
                        // },
                        is_deleted: 0,
                        id_bu: 21,
                        msm: {
                            [Op.like]: `${"21-SJ-"}%`,
                        },
                        ...(req.query.tgl
                            ? {
                                  tgl_muat: {
                                      [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tglSm is a valid date string
                                      [Op.lt]: new Date(
                                          new Date(req.query.tgl).getTime() +
                                              24 * 60 * 60 * 1000
                                      ),
                                  },
                              }
                            : {}),
                        ...(req.query.keyword
                            ? {
                                  [Op.or]: [
                                      {
                                          msm: {
                                              [Op.like]: `%${req.query.keyword}%`,
                                          },
                                      },
                                  ],
                              }
                            : {}),
                            ...(req.query.cabang
                                ? {
                                      [Op.or]: [
                                          {
                                              id_bu_brench: {
                                                  [Op.like]: `%${req.query.cabang}%`,
                                              },
                                          },
                                      ],
                                  }
                                : {}),
                        ...(req.query.sekolahTujuan
                            ? {
                                  "$m_pengadaan_detail.alamat.pic$": {
                                      [Op.like]: `%${req.query.sekolahTujuan}%`,
                                  },
                              }
                            : {}),
                        // ...(req.query.tgl
                        //     ? {
                        //         '$m_pengadaan_detail.m_pengadaan.mp_ref $': {
                        //             [Op.like]: `%${req.query.tgl}%`
                        //         }
                        //     }
                        //     : {}),
                    },
                    limit: limit,
                    offset: offset,
                    attributes: ["msm", "tgl_muat", "tgl_update", "id_msm", "id_mpd"],
                    include: [
                        {
                            model: models.m_pengadaan_detail,
                            include: [
                                {
                                    model: models.alamat,
                                },
                                {
                                    model: models.m_pengadaan,
                                    include: [
                                        {
                                            model: models.customer,
                                        },
                                        {
                                            model: models.alamat,
                                        },
                                    ],
                                },
                            ],
                        },
                        {
                            model: models.m_driver,
                        },
                        {
                            model: models.kendaraan,
                            as: "unit",
                        },
                        {
                            model: models.kendaraanstatus,
                            attributes: ["id_msm", "empty_load", "id"],

                            where: {
                                empty_load: {
                                    [Op.like]: `%${req.query.status || ""}%`,
                                },
                            },
                        },
                        // {
                        //     model: models.kendaraanstatus,
                        // },
                    ],
                },
            };
            const [total, getData] = await Promise.all([
                models.m_sm.findAll({ ...options.result }),
                models.m_sm.findAll({ ...options.pagination, ...options.result }),
            ]);

            const totalData = await models.m_sm.findAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                    tgl_update: {
                        [Op.between]: ["2022-12-01", Date()], // Replace '2022-01-01' with your start date
                    },
                    is_deleted: 0,
                    id_bu: 21,
                    msm: {
                        [Op.like]: `${"21-SJ-"}%`,
                    },
                    ...(req.query.tgl
                        ? {
                              tgl_muat: {
                                  [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tglSm is a valid date string
                                  [Op.lt]: new Date(
                                      new Date(req.query.tgl).getTime() +
                                          24 * 60 * 60 * 1000
                                  ),
                              },
                          }
                        : {}),
                    ...(req.query.keyword
                        ? {
                              [Op.or]: [
                                  {
                                      msm: {
                                          [Op.like]: `%${req.query.keyword}%`,
                                      },
                                  },
                              ],
                          }
                        : {}),
                    ...(req.query.sekolahTujuan
                        ? {
                              "$m_pengadaan_detail.alamat.pic$": {
                                  [Op.like]: `%${req.query.sekolahTujuan}%`,
                              },
                          }
                        : {}),
                    // ...(req.query.tgl
                    //     ? {
                    //         '$m_pengadaan_detail.m_pengadaan.tgl_pickup$': {
                    //             [Op.like]: `%${req.query.tgl}%`
                    //         }
                    //     }
                    //     : {}),
                },
                // limit: limit,
                // offset: offset,
                attributes: ["msm", "tgl_muat", "tgl_update", "id_msm", "id_mpd"],
                // include: [

                //     {
                //         model: models.m_pengadaan_detail,
                //         include: [
                //             {
                //                 model: models.alamat
                //             },
                //             {
                //                 model: models.m_pengadaan,
                //                 include: [
                //                     {
                //                         model: models.customer
                //                     }
                //                 ]
                //             },
                //         ]
                //     },
                //     {
                //         model: models.m_driver
                //     },
                //     {
                //         model: models.kendaraan,
                //         as: 'unit'
                //     },
                //     {
                //         model: models.kendaraanstatus,
                //         attributes: ['id_msm', 'empty_load'],

                //         where: {
                //             empty_load: {
                //                 [Op.like]: `%${req.query.status || ''}%`
                //             }
                //         }
                //     }
                //     // {
                //     //     model: models.kendaraanstatus,
                //     // },
                // ]
            });

            if (getData) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;

                const result = await Promise.all(
                    getData.map(async (item, index) => {
                        var destinationMuat;
                        switch (
                            item.m_pengadaan_detail.m_pengadaan == null
                                ? "DKIR"
                                : item.m_pengadaan_detail.m_pengadaan.mp_ref
                        ) {
                            case "JKT":
                            case "DKID":
                            case "JKT2":
                            case "DKIR":
                            case "BKS":
                            case "JKT5":
                            case "BNT":
                            case "BES":
                                destinationMuat = "Jakarta";
                                break;

                            case "SBY":
                            case "SBY1":
                            case "SBY2":
                            case "SUB":
                                destinationMuat = "Surabaya";
                                break;

                            case "SMG":
                            case "SMG2":
                                destinationMuat = "Semarang";
                                break;

                            case "BDG":
                            case "BDG1":
                            case "BDG2":
                                destinationMuat = "Bandung";
                                break;

                            case "MDN":
                            case "MDN1":
                            case "MDN2":
                            case "SNT":
                                destinationMuat = "Medan";
                                break;

                            case "NAD":
                                destinationMuat = "Aceh";
                                break;

                            case "SLW":
                                destinationMuat = "Sulawesi";
                                break;

                            case "PKB":
                            case "PKU":
                                destinationMuat = "Pekanbaru";
                                break;

                            case "KLM":
                                destinationMuat = "Kalimantan";
                                break;

                            case "YGY":
                            case "JOG":
                                destinationMuat = "Yogyakarta";
                                break;

                            case "BLI":
                                destinationMuat = "Bali";
                                break;

                            case "PTK":
                                destinationMuat = "Pontianak";
                                break;
                            case "SKA":
                                destinationMuat = "Surakarta";
                                break;
                            case "MDO":
                                destinationMuat = "Manado";
                                break;

                            case "MDU":
                                destinationMuat = "Madiun";
                                break;
                            case "":
                                destinationMuat = "Jakarta";
                                break;

                            default:
                                destinationMuat = "Jakarta"; // Set a default value or handle it according to your requirements
                        }

                        var destinationBongkar =
                            item.m_pengadaan_detail.alamat == null
                                ? "-"
                                : item.m_pengadaan_detail.alamat.kota;

                        const reversedStatuses = item.kendaraanstatuses
                            ? item.kendaraanstatuses.reverse()
                            : [];
                        const emptyLoadValue =
                            reversedStatuses.length > 0
                                ? reversedStatuses[0].empty_load
                                : null;
                        const getKendaraanStatus = await models.kendaraanstatus.findAll({
                            attributes: ["empty_load", "tgl_create", "foto", "id_msm"],
                            where: {
                                id_msm: item.id_msm,
                            },
                        });
                        return {
                            no: startIndex + index,
                            idMsm: item.id_msm,
                            sm: item.msm,
                            sp: item.m_pengadaan_detail?.m_pengadaan?.msp,
                            service: item.m_pengadaan_detail?.m_pengadaan?.service,
                            alamatMuat:
                                item.m_pengadaan_detail.m_pengadaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                            alamatBongkar:
                                item.m_pengadaan_detail.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.alamat.alamat,
                            sekolahTujuan:
                                item.m_pengadaan_detail.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.alamat.pic,
                            salesErl:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.ph,
                            pickupDate: core.moment(item.tgl_muat).format("YYYY-MM-DD"),
                            destination: destinationMuat + " -> " + destinationBongkar,
                            driverId: item.m_driver == null ? "-" : item.m_driver.id,
                            driver: item.m_driver == null ? "-" : item.m_driver.nama,
                            idkendaraan: item.unit == null ? "-" : item.unit.id,
                            nopol: item.unit == null ? "-" : item.unit.no_polisi,
                            jenis_kendaraan:
                                item.unit == null ? "-" : item.unit.jenis_kendaraan,
                            customer:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.alamat.pic,
                            // tgl_pickup: core.moment(item.m_pengadaan_detail.m_pengadaan.tgl_pickup).format('YYYY-MM-DD'),
                            idKendaraanStatus: item.kendaraanstatuses
                                .map((i) => i.id)
                                .reverse()[0],
                            // idKendaraanStatus: item,
                            onProcess: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Procees")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            onPickup: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Pickup")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            memoOnpickUp: (() => {
                                const memopickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Pickup")
                                    .map((item) => item.memo);

                                return memopickups.length > 0 ? memopickups[0] : "-";
                            })(),

                            onDelivery: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "on Delivery")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            unloading: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "unloading")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            imageunloading: (() => {
                                const photoUnloading = getKendaraanStatus
                                    .filter((item) => item.empty_load === "unloading")
                                    .map((item) =>
                                        item.foto == null || item.foto == ""
                                            ? "-"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              item.foto
                                    );

                                return photoUnloading.length > 0 ||
                                    item.foto == null ||
                                    item.foto
                                    ? photoUnloading[0]
                                    : "-";
                            })(),
                            SuccesBongkar: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Success")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            imageSuccesBongkar: (() => {
                                const photoBongkar = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Success")
                                    .map((item) =>
                                        item.foto == null || item.foto == ""
                                            ? "-"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              item.foto
                                    );

                                return photoBongkar.length > 0 ? photoBongkar[0] : "-";
                            })(),
                            DocumentComplete: (() => {
                                const pickups = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Doc Complete")
                                    .map((item) =>
                                        core
                                            .moment(item.tgl_create)
                                            .format("YYYY-MM-DD HH:mm:ss")
                                    );

                                return pickups.length > 0 ? pickups[0] : "-";
                            })(),
                            imageDocumentComplete: (() => {
                                const phootoDoc = getKendaraanStatus
                                    .filter((item) => item.empty_load === "Doc Complete")
                                    .map((item) =>
                                        item.foto == null || item.foto == ""
                                            ? "-"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              item.foto
                                    );

                                return phootoDoc.length > 0 ? phootoDoc[0] : "-";
                            })(),
                            // statusKiriman: emptyLoadValue
                            // data: item

                            // data: item
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    data: {
                        totalData: totalData.length,
                        totalPage: Math.ceil(totalData.length / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        canLoadMore:
                            Math.ceil(totalData.length / req.query.limit) <=
                            Number(req.query.page)
                                ? false
                                : true,
                        order: result,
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

exports.getReportKiriman = async (req, res) => {
    try {
        const { limit } = core.getPagination(Number(req.query.limit));

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        const getData1 = await models.m_sm.findAll({
            attributes: [
                [Sequelize.fn("COUNT", Sequelize.col("id_msm")), "totalData"], // Menghitung jumlah data
            ],
            where: {
                tgl_update: {
                    [Op.between]: ["2022-12-01", Date()],
                },
                is_deleted: 0,
                id_bu: 21,
                ...(req.query.tahun
                    ? {
                          tgl_update: {
                              [Op.gte]: new Date(req.query.tahun),
                              [Op.lt]: new Date(
                                  new Date(req.query.tahun).getTime() +
                                      24 * 60 * 60 * 1000
                              ),
                          },
                      }
                    : {}),
            },
            raw: true, // Mengembalikan hasil langsung sebagai objek biasa, bukan instance model Sequelize
        });
        if (getUser) {
            const totalData = getData1.totalData; //

            const getData = await models.m_sm.findAll({
                order: [["id_msm", "desc"]],
                // attributes: [
                //     [Sequelize.fn('COUNT', Sequelize.col('tgl_update')), 'totalData'], // Menghitung jumlah data
                // ],
                // attributes: [

                //     /* add other attributes you may need from your table */
                //     [Sequelize.fn('DATE', Sequelize.col('tgl_update')), 'Date']
                // ],
                group: [Sequelize.fn("DATE", Sequelize.col("tgl_update"))],
                where: {
                    tgl_update: {
                        [Op.between]: ["2022-12-01", Date()], // Replace '2022-01-01' with your start date
                    },
                    is_deleted: 0,
                    id_bu: 21,

                    ...(req.query.tahun
                        ? {
                              tgl_update: {
                                  [Op.gte]: new Date(req.query.tahun), // Assuming req.query.tahun is a valid date string
                                  [Op.lt]: new Date(
                                      new Date(req.query.tahun).getTime() +
                                          24 * 60 * 60 * 1000
                                  ), // Add 24 hours to cover the entire day
                              },
                          }
                        : {}),
                },
                limit: limit,

                // offset: offset
            });
            if (getData) {
                // const totalData = getData.totalData;
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;
                const result = await Promise.all(
                    getData.map(async (item, index) => {
                        const formattedDateOnly = core
                            .moment(item.tgl_update)
                            .format("YYYY-MM-DD");

                        const getKendaraanStatus = await models.kendaraanstatus.findAll({
                            where: Sequelize.literal(
                                `DATE(tgl_update) = '${formattedDateOnly}' AND empty_load LIKE 'Doc Complete'`
                            ),
                        });
                        const getKendaraanPending = await models.kendaraanstatus.findAll({
                            where: Sequelize.literal(
                                `DATE(tgl_update) = '${formattedDateOnly}' AND empty_load LIKE 'Pending Pickup'`
                            ),
                        });
                        const getKendaraanIdle = await models.kendaraanstatus.findAll({
                            where: Sequelize.literal(
                                `DATE(tgl_update) = '${formattedDateOnly}' AND (empty_load NOT LIKE 'Pending Pickup' AND empty_load NOT LIKE 'Doc Complete')`
                            ),
                        });
                        // console.log(getKendaraanStatus)
                        return {
                            no: startIndex + index,
                            tanggal: core.moment(item.tgl_update).format("YYYY-MM-DD"),
                            idle: getKendaraanIdle.length,
                            Sukses: getKendaraanStatus.length,
                            pending: getKendaraanPending.length,
                        };
                    })
                );
                // const totalPage = Math.ceil(totalData / itemsPerPage);

                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    data: {
                        totalData: totalData,
                        // totalPage: Math.ceil(getData.length / req.query.limit),
                        // limit: Number(req.query.limit),
                        // currentPage: Number(req.query.page),
                        order: result,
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

exports.reportKirimanDriver = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const { limit, offset } = core.getPagination(
                Number(req.query.limit),
                Number(req.query.page)
            );

            const options = {
                pagination: {
                    limit: limit,
                    offset: offset,
                },
                result: {
                    group: [["id_driver"]],
                    where: {
                        id_bu_brench: req.user.buBrenchid,
                        msm: {
                            [Op.like]: `${"21-"}%`,
                        },
                        id_driver: { [Op.ne]: 0 },
                        is_deleted: 0,
                        id_bu: 21,
                        ...(req.query.tgl
                            ? {
                                  tgl_muat: {
                                      [Op.gte]: new Date(
                                          new Date(req.query.tgl).setHours(0, 0, 0, 0)
                                      ),
                                      [Op.lt]: new Date(
                                          new Date(req.query.tgl).setHours(
                                              23,
                                              59,
                                              59,
                                              999
                                          )
                                      ),
                                  },
                              }
                            : {}),
                    },
                },
            };

            const [total, getSm] = await Promise.all([
                models.m_sm.findAll({ ...options.result }),
                models.m_sm.findAll({ ...options.pagination, ...options.result }),
            ]);

            if (getSm) {
                const result = await Promise.all(
                    getSm.map(async (item) => {
                        models.kendaraanstatus.belongsTo(models.m_sm, {
                            targetKey: "id_msm",
                            foreignKey: "id_msm",
                        });
                        models.m_sm.belongsTo(models.m_pengadaan_detail, {
                            targetKey: "id_mpd",
                            foreignKey: "id_mpd",
                        });
                        models.m_pengadaan_detail.belongsTo(models.alamat, {
                            targetKey: "id",
                            foreignKey: "id_albongkar",
                        });

                        const getDriv = await models.m_driver.findOne({
                            where: {
                                id: item.id_driver,
                            },
                        });

                        const getSm2 = await models.m_sm.findAll({
                            where: {
                                id_driver: item.id_driver,
                                ...(req.query.tgl
                                    ? {
                                          tgl_muat: {
                                              [Op.gte]: new Date(
                                                  new Date(req.query.tgl).setHours(
                                                      0,
                                                      0,
                                                      0,
                                                      0
                                                  )
                                              ),
                                              [Op.lt]: new Date(
                                                  new Date(req.query.tgl).setHours(
                                                      23,
                                                      59,
                                                      59,
                                                      999
                                                  )
                                              ),
                                          },
                                      }
                                    : {}),
                            },
                        });

                        const getDetail = await models.kendaraanstatus.findAll({
                            order: [["id", "desc"]],
                            where: {
                                id_msm: getSm2.map((i) => i.id_msm),
                            },
                            include: [
                                {
                                    model: models.m_sm,
                                    attributes: ["id_msm", "msm"],
                                    include: [
                                        {
                                            model: models.m_pengadaan_detail,
                                            include: [
                                                {
                                                    model: models.alamat,
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        });

                        const pengadaanDetail = await models.m_pengadaan_detail.findAll({
                            where: {
                                id_mpd: getSm2.map((i) => i.id_mpd),
                            },
                        });

                        const KendaraanNopol = await models.kendaraan.findAll({
                            where: {
                                id: pengadaanDetail.map((i) => i.id_unit),
                            },
                        });

                        const idReps = getSm2.map((i) => i.id_rep);
                        const allNotNull = idReps.every((id) => id !== null);

                        let getRep;
                        if (allNotNull) {
                            getRep = await models.erl_brench_rep.findAll({
                                where: {
                                    id: idReps,
                                },
                            });
                        } else {
                            getRep = "-";
                        }

                        const getStatusUJ = await models.uang_jalan_race.findAll({
                            where: {
                                id_driver: getDriv.id,
                                created_at: {
                                    [Op.gte]: new Date(req.query.tgl),
                                    [Op.lt]: new Date(
                                        new Date(req.query.tgl).getTime() +
                                            24 * 60 * 60 * 1000
                                    ),
                                },
                            },
                        });

                        const groupedData = Object.values(
                            getDetail.reduce((acc, item) => {
                                const idMsm = item.id_msm;
                                if (!acc[idMsm]) {
                                    acc[idMsm] = {
                                        id_msm: idMsm,
                                        Sj: item.m_sm.msm,
                                        sekolah: item.tujuan,
                                        lat: item.m_sm.m_pengadaan_detail.alamat.lat,
                                        lon: item.m_sm.m_pengadaan_detail.alamat.lon,
                                        status: item.empty_load,
                                    };
                                }
                                return acc;
                            }, {})
                        );

                        return {
                            driverId: getDriv.id,
                            driverName: getDriv.nama,
                            jenisKendaraan: pengadaanDetail.map((i) => i.kendaraan)[0],
                            nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
                            idUnit: KendaraanNopol.map((i) => i.id)[0],
                            sumQty: getSm2.reduce((total, i) => total + i.qty, 0),
                            sumBerat: getSm2.reduce((total, i) => total + i.berat, 0),
                            sumKoli: getSm2.reduce((total, i) => total + i.koli, 0),
                            sumIkat: getSm2.reduce((total, i) => total + i.ikat, 0),
                            rep: getRep,
                            totalSj: groupedData.length,
                            statusUj: getStatusUJ.reduce(
                                (acc, i) => (i.is_sending ? 1 : 0),
                                0
                            ),
                            detail: groupedData,
                        };
                    })
                );

                // Sort the result array based on driverId to ensure consistent ordering
                result.sort((a, b) => a.driverId - b.driverId);

                // Add sequential numbering after sorting, taking pagination into account
                result.forEach((item, index) => {
                    item.no = offset + index + 1; // Adjusted numbering based on offset
                });

                const output = {
                    status: {
                        code: 200,
                        message: "Success Get Data",
                    },
                    data: {
                        totalData: total.length,
                        totalPage: Math.ceil(total.length / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        canLoadMore:
                            Math.ceil(total.length / req.query.limit) >
                            Number(req.query.page),
                        order: result,
                    },
                };

                res.status(output.status.code).send(output);
            } else {
                res.status(402).send({
                    status: {
                        code: 402,
                        message: "failed",
                    },
                });
            }
        }
    } catch (error) {
        res.status(500).send({
            status: {
                code: 500,
                message: error.message,
            },
        });
    }
};

exports.reportKirimanDriverCabang = async (req, res) => {
    try {
        const getUser = await models.emc_customer.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const { limit, offset } = core.getPagination(
                Number(req.query.limit),
                Number(req.query.page)
            );

            const options = {
                pagination: {
                    limit: limit,
                    offset: offset,
                },
                result: {
                    group: [["id_driver"]],
                    // group: [Sequelize.fn('DATE', Sequelize.col('tgl_muat'))],
                    where: {
                        id_bu_brench: req.user.id_bu_brench,
                        msm: {
                            [Op.like]: `${"21-"}%`,
                        },

                        id_driver: { [Op.ne]: 0 },
                        // tgl_update: {
                        //     [Op.between]: ['2022-12-01', Date()] // Replace '2022-01-01' with your start date
                        // },
                        is_deleted: 0,
                        id_bu: 21,
                        ...(req.query.tgl
                            ? {
                                  tgl_muat: {
                                      [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
                                      [Op.lt]: new Date(
                                          new Date(req.query.tgl).getTime() +
                                              24 * 60 * 60 * 1000
                                      ), // Add 24 hours to cover the entire day
                                  },
                              }
                            : {}),
                    },
                },
            };
            const [total, getSm] = await Promise.all([
                models.m_sm.findAll({ ...options.result }),
                models.m_sm.findAll({ ...options.pagination, ...options.result }),
            ]);

            if (getSm) {
                // let no = (getSm.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0

                const result = await Promise.all(
                    getSm.map(async (item) => {
                        models.kendaraanstatus.belongsTo(models.m_sm, {
                            targetKey: "id_msm",
                            foreignKey: "id_msm",
                        });
                        models.m_sm.belongsTo(models.m_pengadaan_detail, {
                            targetKey: "id_mpd",
                            foreignKey: "id_mpd",
                        });
                        models.m_pengadaan_detail.belongsTo(models.alamat, {
                            targetKey: "id",
                            foreignKey: "id_albongkar",
                        });

                        const getDriv = await models.m_driver.findOne({
                            where: {
                                id: item.id_driver,
                            },
                        });
                        const getSm2 = await models.m_sm.findAll({
                            where: {
                                id_driver: item.id_driver,
                                ...(req.query.tgl
                                    ? {
                                          tgl_muat: {
                                              [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
                                              [Op.lt]: new Date(
                                                  new Date(req.query.tgl).getTime() +
                                                      24 * 60 * 60 * 1000
                                              ), // Add 24 hours to cover the entire day
                                          },
                                      }
                                    : {}),
                            },
                        });
                        const getDetail = await models.kendaraanstatus.findAll({
                            order: [["id", "desc"]],
                            // group: [['id_msm']],
                            where: {
                                id_msm: getSm2.map((i) => i.id_msm),
                                ...(req.query.tgl
                                    ? {
                                          // tgl_create: {
                                          //     [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
                                          //     [Op.lt]: new Date(new Date(req.query.tgl).getTime() + 24 * 60 * 60 * 1000) // Add 24 hours to cover the entire day
                                          // },
                                      }
                                    : {}),
                            },
                            include: [
                                {
                                    model: models.m_sm,
                                    attribute: ["id_msm", "msm"],
                                    include: [
                                        {
                                            model: models.m_pengadaan_detail,
                                            include: [
                                                {
                                                    model: models.alamat,
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        });

                        const pengadaanDetail = await models.m_pengadaan_detail.findAll({
                            where: {
                                id_mpd: getSm2.map((i) => i.id_mpd),
                            },
                        });
                        const KendaraanNopol = await models.kendaraan.findAll({
                            where: {
                                id: pengadaanDetail.map((i) => i.id_unit),
                            },
                        });

                        const groupedData = Object.values(
                            getDetail.reduce((acc, item) => {
                                const idMsm = item.id_msm;

                                if (!acc[idMsm]) {
                                    acc[idMsm] = {
                                        id_msm: idMsm,
                                        Sj: item.m_sm.msm,
                                        sekolah: item.tujuan,
                                        lan: item.m_sm.m_pengadaan_detail.alamat.lat,
                                        lon: item.m_sm.m_pengadaan_detail.alamat.lon,
                                        status: item.empty_load, // Hanya mengambil status yang pertama
                                        // count: 1
                                    };
                                }

                                return acc;
                            }, {})
                        );

                        return {
                            // no: no++,
                            driverId: getDriv.id,
                            driverName: getDriv.nama,
                            jenisKendaraan: pengadaanDetail.map((i) => i.kendaraan)[0],
                            nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
                            sumQty: getSm2.reduce((total, i) => total + i.qty, 0),
                            sumBerat: getSm2.reduce((total, i) => total + i.berat, 0),
                            sumKoli: getSm2.reduce((total, i) => total + i.koli, 0),
                            sumIkat: getSm2.reduce((total, i) => total + i.ikat, 0),
                            totalSj: groupedData.length,
                            detail: groupedData,
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success Get Data",
                    },
                    // data: getSm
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
            } else {
                output = {
                    status: {
                        code: 402,
                        message: "failed",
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
exports.optionUangJalan = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            // const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0); // Set jam, menit, detik, dan milidetik ke 0

            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59, 999);
            const options = {
                pagination: {
                    limit: 100,
                    offset: 1,
                },
                result: {
                    group: [["id_driver"]],
                    // group: [Sequelize.fn('DATE', Sequelize.col('tgl_muat'))],
                    where: {
                        id_bu_brench: req.user.buBrenchid,
                        msm: {
                            [Op.like]: `${"21-"}%`,
                        },

                        id_driver: { [Op.ne]: 0 },
                        // tgl_update: {
                        //     [Op.between]: ['2022-12-01', Date()] // Replace '2022-01-01' with your start date
                        // },
                        is_deleted: 0,
                        id_bu: 21,
                        // tgl_muat: new Date(new Date(Date.now()).getTime() + 24 * 60 * 60 * 1000)
                        ...(req.query.tgl
                            ? {
                                  tgl_muat: {
                                      [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
                                      [Op.lt]: new Date(
                                          new Date(req.query.tgl).getTime() +
                                              24 * 60 * 60 * 1000
                                      ), // Add 24 hours to cover the entire day
                                  },
                              }
                            : {
                                  tgl_muat: {
                                      [Op.gte]: todayStart, // Assuming Date.now() is a valid date string
                                      [Op.lt]: todayEnd, // Add 24 hours to cover the entire day
                                  },
                              }),
                    },
                },
            };
            const [total, getSm] = await Promise.all([
                models.m_sm.findAll({ ...options.result }),
                models.m_sm.findAll({ ...options.pagination, ...options.result }),
            ]);

            if (getSm) {
                // let no = (getSm.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0

                const result = await Promise.all(
                    getSm.map(async (item) => {
                        models.kendaraanstatus.belongsTo(models.m_sm, {
                            targetKey: "id_msm",
                            foreignKey: "id_msm",
                        });

                        const getDriv = await models.m_driver.findOne({
                            where: {
                                id: item.id_driver,
                            },
                        });
                        return {
                            driverId: getDriv.id,
                            driverName: getDriv.nama,
                        };
                    })
                );
                const getJenisBbm = await models.bbm_price.findAll({
                    group: [["bbm"]],
                });
                const hargaBBm = await models.bbm_price.findAll({
                    where: {
                        ...(req.query.bbm
                            ? {
                                  bbm: req.query.bbm,
                              }
                            : {}),
                        ...(req.query.idprovinsi
                            ? {
                                  id_provinsi: req.query.idprovinsi,
                              }
                            : {}),
                    },
                });
                const getDriver = await models.m_driver.findAll({
                    // group: [['id_driver']],
                    // order: [['id_msm', 'desc']],
                    where: {
                        jenis_kepemilikan: ["race", "rcn_ocall", "rcn_sewa"],
                    },
                });
                const getProvince = await models.bbm_price.findAll({
                    group: [["provinsi"]],
                });

                const getKendaraan = await models.kendaraan_jenis_race.findAll();

                output = {
                    status: {
                        code: 200,
                        message: "Success Get Data",
                    },
                    // data: getSm
                    Driver: result,
                    jenisBBM: getJenisBbm.map((i) => {
                        return {
                            bbm: i.bbm == "lite" ? "Pertalite" : i.bbm,
                        };
                    }),
                    jenisKendaraan: getKendaraan.map((i) => {
                        return {
                            id_kendaraan_jenis: i.id_kendaraan_jenis,
                            nama_kendaraan_jenis: i.nama_kendaraan_jenis,
                            status: i.status,
                            kode: i.kode,
                            bbm: i.bbm,
                            jarak_liter: i.jarak_liter,
                            kapasitas: i.kapasitas,
                        };
                    }),
                    provisi: getProvince.map((i) => {
                        return {
                            idprovinsi: i.id_provinsi,
                            provinsi: i.provinsi,
                        };
                    }),
                    bbm:
                        hargaBBm == null
                            ? 0
                            : Number(hargaBBm.map((i) => i.harga_bbm).pop()),
                };
            } else {
                output = {
                    status: {
                        code: 402,
                        message: "failed",
                    },
                };
            }
        }

        // const getJenisBbm = await models.bbm_price.findAll(
        //     {
        //         group: [['bbm']]
        //     }
        // )
        // const hargaBBm = await models.bbm_price.findAll(
        //     {

        //         where: {
        //             ...req.query.bbm ? {
        //                 bbm: req.query.bbm,
        //             } : {},
        //             ...req.query.idprovinsi ? {
        //                 id_provinsi: req.query.idprovinsi,

        //             } : {}

        //         }
        //     }
        // )
        // const getDriver = await models.m_driver.findAll(
        //     {
        //         // group: [['id_driver']],
        //         // order: [['id_msm', 'desc']],
        //         where: {
        //             jenis_kepemilikan: ["race", "rcn_ocall", "rcn_sewa"]
        //         }

        //     }
        // )
        // const getProvince = await models.bbm_price.findAll(
        //     {
        //         group: [['provinsi']]
        //     }
        // )

        // const getKendaraan = await models.kendaraan_jenis_race.findAll()

        // if (getJenisBbm && getDriver) {
        //     output = {
        //         status: {
        //             code: 200,
        //             message: 'succes get data'
        //         },
        //         jenisBBM: getJenisBbm.map((i) => {
        //             return {
        //                 bbm: i.bbm
        //             }
        //         }),
        //         jenisKendaraan: getKendaraan.map((i) => {
        //             return {
        //                 id_kendaraan_jenis: i.id_kendaraan_jenis,
        //                 nama_kendaraan_jenis: i.nama_kendaraan_jenis,
        //                 status: i.status,
        //                 kode: i.kode,
        //                 bbm: i.bbm,
        //                 jarak_liter: i.jarak_liter,
        //                 kapasitas: i.kapasitas,
        //             }
        //         }),
        //         provisi: getProvince.map((i) => {
        //             return {
        //                 idprovinsi: i.id_provinsi,
        //                 provinsi: i.provinsi,
        //             }
        //         }),
        //         bbm: hargaBBm == null ? 0 : Number(hargaBBm.map((i) => i.harga_bbm).pop()),
        //         Driver: getDriver.map((i) => {
        //             return {
        //                 id: i.id,
        //                 driver: i.nama
        //             }
        //         })
        //     }
        // }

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
exports.saveUangJalan = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const insertData = await models.uang_jalan_race.create({
                id_msm: req.body.id_msm,
                provinsi: req.body.provinsi,
                jenis_bbm: req.body.jenis_bbm,
                bbm_liter: req.body.bbm_liter,
                distance: req.body.distance,
                id_driver: req.body.id_driver,
                id_unit: req.body.id_unit,
                rek_driver: req.body.no_rek_driver,
                bbm: req.body.bbm,
                makan: req.body.makan,
                parkir: req.body.parkir,
                tol: req.body.tol,
                amount: req.body.amount,
                total_semua: req.body.totalSemua,
                sm: req.body.sm,
                tujuan: req.body.tujuan,
                id_admin: req.user.id,
                is_sending: 0,
            });
            if (insertData) {
                output = {
                    status: {
                        code: 200,
                        message: "Berhasil Mengirim Uang Jalan",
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
exports.getUangJalanAll = async (req, res) => {
    try {
        models.uang_jalan_race.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });
        models.uang_jalan_race.belongsTo(models.kendaraan, {
            targetKey: "id",
            foreignKey: "id_unit",
        });
        models.uang_jalan_race.belongsTo(models.users, {
            targetKey: "id",
            foreignKey: "id_admin",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const currentDate = new Date();

            const startDate = req.query.startDate || currentDate;
            const endDate = req.query.endDate || currentDate;

            const getData = await models.uang_jalan_race.findAndCountAll({
                order: [["id_uang_jalan_race", "desc"]],
                where: {
                    ...(req.query.Driver
                        ? {
                              "$m_driver.nama$": {
                                  [Op.like]: `%${req.query.Driver}%`,
                              },
                          }
                        : {}),
                    ...(startDate && endDate
                        ? {
                              [Op.and]: Sequelize.where(
                                  Sequelize.fn("Date", Sequelize.col("created_at")),
                                  {
                                      [Op.between]: [startDate, endDate],
                                  }
                              ),
                          }
                        : {}),
                    // ...(startDate && endDate
                    //     ? Sequelize.where(
                    //         Sequelize.fn('Timestamp', Sequelize.col('created_at')),
                    //         {
                    //             [Op.between]: [startDate, endDate]
                    //         }
                    //     )
                    //     : {})
                },
                limit: limit,
                offset: offset,
                include: [
                    {
                        model: models.m_driver,
                    },
                    {
                        model: models.kendaraan,
                    },
                    {
                        model: models.users,
                    },
                ],
            });
            // console.log(req.query.tgl)
            if (getData.rows) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;
                const result = await Promise.all(
                    getData.rows.map(async (item, index) => {
                        return {
                            no: startIndex + index,
                            id: item.id_uang_jalan_race,
                            driver: item.m_driver.nama,
                            sm: item.sm,
                            tujuan: item.tujuan,
                            kendaraan: item.kendaraan.jenis_kendaraan,
                            nopol: item.kendaraan.no_polisi,
                            jenisBBM: item.jenis_bbm,
                            bbm_liter: item.bbm_liter,
                            provinsi: item.provinsi,
                            bbm: item.bbm,
                            mel: item.makan,
                            parkir: item.parkir,
                            jarak: item.distance,
                            tol: item.tol,
                            admin: item.user.nama_lengkap,
                            amount: item.amount,
                            totalSemua: item.total_semua,
                            terkirim: item.is_sending,
                            notes: item.notes == null ? "-" : item.notes,
                            tanggal: core
                                .moment(item.createdAt)
                                .format("YYYY-MM-DD HH:mm:ss"),
                            // Do: getDo.length
                            // data: item
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Uang Jalan",
                    },
                    data: {
                        totalData: getData.count,
                        totalPage: Math.ceil(getData.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        order: result,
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
exports.getUangJalanDetail = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getDetail = await models.uang_jalan_race.findOne({
                where: {
                    id_uang_jalan_race: req.query.id,
                },
            });
            if (getDetail) {
                output = {
                    status: {
                        code: 200,
                        message: "Berhasil Mendapatkan Data",
                    },
                    id: getDetail.id_uang_jalan_race,
                    rek_driver: getDetail.rek_driver,
                    bbm: getDetail.bbm,
                    makan: getDetail.makan,
                    parkir: getDetail.parkir,
                    tol: getDetail.tol,
                    jenis_bbm: getDetail.jenis_bbm,
                    harga_bbm: getDetail.bbm_liter,
                    jarak: getDetail.distance,
                    total: getDetail.total_semua,
                    totalSemua: getDetail.amount,
                    sm: getDetail.sm,
                    tujuan: getDetail.tujuan,
                    notes: getDetail.notes == null ? "-" : getDetail.notes,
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
exports.sendUangJalan = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const SendData = await models.uang_jalan_race.update(
                {
                    is_sending: 1,
                    rek_driver: req.body.rek_driver,
                    bbm: req.body.bbm,
                    makan: req.body.makan,
                    parkir: req.body.parkir,
                    tol: req.body.tol,
                    jenis_bbm: req.body.jenis_bbm,
                    bbm_liter: req.body.harga_bbm,
                    distance: req.body.jarak,
                    amount: req.body.total,
                    notes: req.body.notes,
                },
                {
                    where: {
                        id_uang_jalan_race: req.body.id,
                    },
                }
            );
            if (SendData) {
                output = {
                    status: {
                        code: 200,
                        message: "Berhasil Mengirim Uang Jalan",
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

//cabang divisi erlangga
exports.getSm2cabang = async (req, res) => {
    try {
        const getUser = await models.emc_customer.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            models.m_sm.belongsTo(models.m_pengadaan_detail, {
                targetKey: "id_mpd",
                foreignKey: "id_mpd",
            });
            models.m_sm.hasMany(models.kendaraanstatus, {
                targetKey: "id_msm",
                foreignKey: "id_msm",
            });
            models.m_sm.belongsTo(models.m_driver, {
                targetKey: "id",
                foreignKey: "id_driver",
            });
            if (!models.m_sm.associations.unit) {
                models.m_sm.belongsTo(models.kendaraan, {
                    targetKey: "id",
                    foreignKey: "id_unit",
                    as: "unit",
                });
            }
            models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
                targetKey: "id_mp",
                foreignKey: "id_mp",
            });
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
            });

            models.m_pengadaan.belongsTo(models.customer, {
                targetKey: "id_customer",
                foreignKey: "id_customer",
            });

            const { limit, offset } = core.getPagination(
                Number(req.query.limit),
                Number(req.query.page)
            );

            var caabangRace;
            // console.log(req.user.buBrench)
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "JKTD",
                        "JKTR",
                        "BES",
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY","JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY1", "SBY2"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2"];
                    break;

                case "Race Makassar":
                    caabangRace = ["Sulawesi","SLW","MKS"];
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDO";
                    break;

                default:
                    caabangRace = ""; // Set a default value or handle it according to your requirements
            }

            const getData = await models.m_sm.findAndCountAll({
                distinct: true,
                // required: true,
                order: [["id_msm", "desc"]],
                where: {
                    tgl_update: {
                        [Op.between]: ["2022-12-01", Date()], // Replace '2022-01-01' with your start date
                    },
                    ...(req.query.tgl_start && req.query.tgl_end
                        ? {
                              tgl_muat: {
                                  [Op.between]: [
                                      new Date(req.query.tgl_start).setHours(0, 0, 0, 0),
                                      new Date(req.query.tgl_end).setHours(
                                          23,
                                          59,
                                          59,
                                          999
                                      ),
                                  ],
                              },
                          }
                        : {}),

                    is_deleted: 0,
                    id_bu: 21,
                    msm: {
                        [Op.like]: `${21}%`,
                    },
                    ...(req.query.keyword
                        ? {
                              [Op.or]: [
                                  {
                                      msm: {
                                          [Op.like]: `%${req.query.keyword}%`,
                                      },
                                  },
                              ],
                          }
                        : {}),
                },
                limit: limit,
                offset: offset,
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        required: true,
                        as: "m_pengadaan_detail",
                        include: [
                            {
                                model: models.alamat,
                                as: "alamat",
                                // required: true,
                                where: {
                                    pic: {
                                        [Op.like]: `%${req.query.sekolahTujuan || ""}%`,
                                    },
                                },
                            },
                            {
                                model: models.m_pengadaan,
                                as: "m_pengadaan",

                                where: {
                                    id_customer: 1,
                                    mp_ref: req.query.cabang,
                                    ph: {
                                        [Op.like]: `%${req.query.sales || ""}%`,
                                    },
                                },
                                include: [
                                    {
                                        model: models.customer,
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        model: models.m_driver,
                    },
                    {
                        model: models.kendaraan,
                        as: "unit",
                    },
                    {
                        model: models.kendaraanstatus,
                    },
                ],
            });

            // const getSales = await models.m_pengadaan_detail.findAll(
            //     {
            //         where: {

            //             [Op.and]: [
            //                 Sequelize.literal("NOT m_pengadaan.ph REGEXP '[0-9]'")
            //             ]
            //             // '$m_pengadaan.ph$': {

            //             // },

            //         },
            //         include: [
            //             {
            //                 model: models.m_pengadaan,
            //                 group: [['ph']],

            //             }
            //         ]
            //     }
            // )

            // const salesList = getSales.map(i => ({ sales: i.m_pengadaan.ph }));
            // const uniqueSalesList = [...new Set(salesList.map(item => item.sales))];
            // const resultSales = uniqueSalesList.map(sales => ({
            //     sales: sales
            // }));
            // const getSekolah = await models.alamat.findAll(
            //     {
            //         where: {
            //             id_customer: 1,
            //             jabatan: 'Sales Erlangga'
            //         }
            //     }
            // )
            // const uniqueSekolahList = [...new Set(getSekolah.map(item => item.pic))];
            // const resultSekolahh = uniqueSekolahList.map(pic => ({
            //     sekolah: pic
            // }));
            // const totalData = totalDataQuery;
            if (getData.rows) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;

                const result = await Promise.all(
                    getData.rows.map(async (item, index) => {
                        const noFaktur = await models.m_pengadaan_race.findAll({
                            where: {
                                referensi_1: item.m_pengadaan_detail.m_pengadaan.memo,
                            },
                        });

                        var destinationMuat;
                        switch (item.m_pengadaan_detail.m_pengadaan.mp_ref) {
                            case "JKT":
                            case "DKID":
                            case "JKT2":
                            case "DKIR":
                            case "BKS":
                            case "JKT5":
                            case "JKTR":
                            case "JKTD":
                            case "BES":
                                destinationMuat = "Jakarta";
                                break;

                            case "SBY":
                            case "SBY1":
                            case "SBY2":
                            case "SUB":
                                destinationMuat = "Surabaya";
                                break;

                            case "SMG":
                            case "SMG2":
                                destinationMuat = "Semarang";
                                break;

                            case "BDG":
                            case "BDG1":
                            case "BDG2":
                                destinationMuat = "Bandung";
                                break;

                            case "MDN":
                            case "MDN1":
                            case "MDN2":
                                destinationMuat = "Medan";
                                break;

                            case "NAD":
                                destinationMuat = "Aceh";
                                break;

                            case "SLW":
                                destinationMuat = "Sulawesi";
                                break;

                            case "PKB":
                            case "PKU":
                                destinationMuat = "Pekanbaru";
                                break;

                            case "KLM":
                                destinationMuat = "Kalimantan";
                                break;

                            case "YGY":
                            case "JOG":
                                destinationMuat = "Yogyakarta";
                                break;

                            case "BLI":
                                destinationMuat = "Bali";
                                break;

                            case "PTK":
                                destinationMuat = "Pontianak";
                                break;
                            case "SKA":
                                destinationMuat = "Surakarta";
                                break;
                            case "MDO":
                                destinationMuat = "Manado";
                                break;

                            case "MDU":
                                destinationMuat = "Madiun";
                                break;
                            case "":
                                destinationMuat = "Jakarta";
                                break;

                            default:
                                destinationMuat = "Jakarta"; // Set a default value or handle it according to your requirements
                        }

                        var destinationBongkar =
                            item.m_pengadaan_detail.alamat == null
                                ? "-"
                                : item.m_pengadaan_detail.alamat.kota;

                        const reversedStatuses = item.kendaraanstatuses
                            ? item.kendaraanstatuses.reverse()
                            : [];
                        const emptyLoadValue =
                            reversedStatuses.length > 0
                                ? reversedStatuses[0].empty_load
                                : null;
                        return {
                            no: startIndex + index,
                            idMsm: item.id_msm,
                            sm: item.msm,
                            sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
                            fakturErl: noFaktur.map((i) => i.referensi).join(","),
                            sp: item.m_pengadaan_detail?.m_pengadaan?.msp,
                            jenis_kiriman: item.do,
                            keterangan: item.keterangan == null ? "-" : item.keterangan,
                            // customer: item.m_pengadaan_detail?.m_pengadaan?.customer.nama_perusahaan,
                            service: item.m_pengadaan_detail?.m_pengadaan?.service,
                            alamatMuat:
                                item.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                            alamatBongkar:
                                item.m_pengadaan_detail.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.alamat.alamat,
                            sekolahTujuan:
                                item.m_pengadaan_detail.alamat == null
                                    ? "-"
                                    : item.m_pengadaan_detail.alamat.pic,
                            salesErl: item.m_pengadaan_detail.m_pengadaan.ph,
                            cabangErl: item.m_pengadaan_detail.m_pengadaan.mp_ref,
                            pickupDate: core.moment(item.tgl_muat).format("YYYY-MM-DD"),
                            destination: destinationMuat + " -> " + destinationBongkar,
                            driver:
                                item.m_driver == null
                                    ? "-"
                                    : item.m_driver.nama == null
                                    ? "-"
                                    : item.m_driver.nama,
                            nopol: item.unit == null ? "-" : item.unit.no_polisi,
                            jenis_kendaraan:
                                item.unit == null ? "-" : item.unit.jenis_kendaraan,
                            customer:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.customer == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.customer
                                          .nama_perusahaan == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan.customer
                                          .nama_perusahaan,
                            statusKiriman: emptyLoadValue,
                            // data: item

                            // data: item
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    data: {
                        totalData: getData.count,
                        totalPage: Math.ceil(getData.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        // sales: resultSales,
                        // sekolah: resultSekolahh,
                        order: result,
                    },
                };
            }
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
exports.getSmDetailcabang = async (req, res) => {
    try {
        // const getUser = await models.users.findOne(
        //     {
        //         where: {
        //             id: req.user.id
        //         }
        //     }
        // )
        // if (getUser) {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        // models.m_sm.hasMany(models.kendaraanstatus, { targetKey: 'id_msm', foreignKey: 'id_msm' });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        // models.m_pengadaan_detail.belongsTo(models.m_pengadaan_race, { targetKey: 'status_sp', foreignKey: 'id_mpd' });

        const getSm = await models.m_sm.findAll({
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
            where: {
                ...(req.query.msm
                    ? {
                          [Op.or]: [
                              {
                                  msm: {
                                      [Op.like]: `%${req.query.msm}%`,
                                  },
                              },
                              {
                                  // Include the condition for the related model here
                                  "$m_pengadaan_detail.m_pengadaan.memo$": {
                                      [Op.like]: `%${req.query.msm}%`,
                                  },
                              },
                          ],
                      }
                    : {}),
            },
        });
        // const getKendraanStatus =
        if (getSm) {
            output = {
                status: {
                    code: 200,
                    message: "Success Get Data",
                },
                data: await Promise.all(
                    getSm.map(async (item) => {
                        const getPengadaanDetail = await models.m_pengadaan_detail.findOne(
                            {
                                where: {
                                    id_mpd: getSm.map((i) => i.id_mpd),
                                },
                            }
                        );
                        const getPengadaan = await models.m_pengadaan.findOne({
                            where: {
                                id_mp: getPengadaanDetail.id_mp,
                            },
                        });
                        const getPengadaanRace = await models.m_pengadaan_race.findAll({
                            where: {
                                status_sp: getPengadaanDetail.id_mpd,
                            },
                        });
                        const getCustomer = await models.customer.findOne({
                            where: {
                                id_customer: getPengadaan.id_customer,
                            },
                        });
                        const getMuat = await models.alamat.findOne({
                            where: {
                                id: getPengadaanDetail.id_almuat,
                            },
                        });

                        const getBongkar = await models.alamat.findOne({
                            where: {
                                id: getPengadaanDetail.id_albongkar,
                            },
                        });
                        const getKendaraan = await models.kendaraan.findOne({
                            where: {
                                id: getSm.map((i) => i.id_unit),
                            },
                        });
                        const getDriver = await models.m_driver.findOne({
                            where: {
                                id: getSm.map((i) => i.id_driver),
                            },
                        });
                        const getDataKendaraanStatus = await models.kendaraanstatus.findAll(
                            {
                                order: [["tgl_create", "desc"]],
                                where: {
                                    id_msm: item.id_msm,
                                },
                            }
                        );

                        const muat = item.m_pengadaan_detail.m_pengadaan.alamat_invoice;
                        let config1 = {
                            method: "get",
                            maxBodyLength: Infinity,
                            url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${muat}`,
                            headers: {},
                        };
                        const response = await axios.request(config1);
                        const makeJsonData = JSON.stringify(response.data);
                        const resutlData = JSON.parse(makeJsonData);
                        const muatDataAlamat = resutlData.results;

                        // const bongkar = getBongkar == null ? "Jl. H. Baping Raya No. 100 Ciracas Jakarta 13740" : getBongkar.alamat
                        // let config2 = {
                        //     method: 'get',
                        //     maxBodyLength: Infinity,
                        //     url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${bongkar}`,
                        //     headers: {}
                        // };
                        // const response2 = await axios.request(config2)
                        // const makeJsonData2 = JSON.stringify(response2.data)
                        // const resutlData2 = JSON.parse(makeJsonData2)
                        // const bongkarDataAlamat = resutlData2.results

                        // Your web app's Firebase configuration

                        // Initialize Firebase

                        await AmbilPosisiDriver(getDriver.id);

                        return {
                            // data: item,
                            idMsm: item.id_msm,
                            idMpd: item.id_mpd,
                            msm: item.msm,
                            sp: getPengadaan.msp,
                            sjErl: item.m_pengadaan_detail.m_pengadaan.memo,
                            invoiceErl:
                                item.m_pengadaan_detail.m_pengadaan_race == null
                                    ? "-"
                                    : item.m_pengadaan_detail.m_pengadaan_race.refensi,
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
                            customer: getCustomer.nama_perusahaan,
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
                                    date: core
                                        .moment(i.tgl_create)
                                        .format("YYYY-MM-DD HH:mm:ss"),
                                    foto:
                                        i.foto == null || i.foto == ""
                                            ? "https://api.eurekalogistics.co.id/images/no-pictures.png"
                                            : "https://apirace.eurekalogistics.co.id/assets/approvedOrder/" +
                                              i.foto,
                                };
                            }),
                            positionDriverNow:
                                getDataKendaraanStatus.map((i) => i.empty_load)[0] ==
                                "on Procees"
                                    ? {
                                          lat: muatDataAlamat[0].geometry.location.lat,
                                          lon: muatDataAlamat[0].geometry.location.lng,
                                      }
                                    : getDataKendaraanStatus.map(
                                          (i) => i.empty_load
                                      )[0] == "Success" ||
                                      getDataKendaraanStatus.map(
                                          (i) => i.empty_load
                                      )[0] == "Doc Complete"
                                    ? {
                                          lat: getBongkar.lat,
                                          lon: getBongkar.lon,
                                      }
                                    : dataDriverLongLat,
                            alamatMuat: {
                                alamat:
                                    item.m_pengadaan_detail.m_pengadaan.alamat_invoice,

                                lat: muatDataAlamat[0].geometry.location.lat,

                                long: muatDataAlamat[0].geometry.location.lng,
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

exports.getSpListAllcabang = async (req, res) => {
    try {
        models.m_pengadaan.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_albongkar",
        });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.emc_customer.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            // var caabangRace;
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
            //         caabangRace = ["SBS","PLM"];
            //         break;
            //     case "Race Pontianak":
            //         caabangRace = "PTK";
            //         break;

            //     default:
            //         caabangRace = ''; // Set a default value or handle it according to your requirements
            // }
            const getDataSp = await models.m_pengadaan.findAndCountAll({
                order: [["id_mp", "desc"]],
                limit: limit,
                offset: offset,
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        include: [{ model: models.alamat }],
                    },
                ],
                where: {
                    ...(req.query.keyword
                        ? {
                              [Op.or]: [
                                  {
                                      msp: {
                                          [Op.like]: `%${req.query.keyword}%`,
                                      },
                                  },
                              ],
                          }
                        : {}),
                    ...(req.query.tglSp
                        ? {
                              tgl_order: {
                                  [Op.gte]: new Date(req.query.tglSp), // Assuming req.query.tglSp is a valid date string
                                  [Op.lt]: new Date(
                                      new Date(req.query.tglSp).getTime() +
                                          24 * 60 * 60 * 1000
                                  ), // Add 24 hours to cover the entire day
                              },
                          }
                        : {}),
                    // ...req.query.tglSp ? {

                    //     tgl_order: {
                    //         [Op.like]: `%${req.query.tglSp}%`
                    //     },

                    // } : {},
                    [Op.and]: [
                        {
                            mp_ref: {
                                [Op.not]: null,
                            },
                        },
                        req.user.cabang
                            ? {
                                  mp_ref: req.user.cabang,
                              }
                            : { mp_ref: req.user.cabang },
                    ],
                    ...(req.query.sekolahTujuan
                        ? {
                              "$m_pengadaan_detail.alamat.pic$": {
                                  [Op.like]: `%${req.query.sekolahTujuan}%`,
                              },
                          }
                        : {}),
                },
            });
            if (getDataSp.rows) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;
                const result = await Promise.all(
                    getDataSp.rows.map(async (item, index) => {
                        models.m_pengadaan_detail.belongsTo(models.alamat, {
                            targetKey: "id",
                            foreignKey: "id_albongkar",
                        });

                        const getKedaraan = await models.m_pengadaan_detail.findOne({
                            where: {
                                id_mp: item.id_mp,
                            },
                            include: [
                                {
                                    model: models.alamat,
                                },
                            ],
                        });
                        // const getSekolah = await models.alamat.findOne(
                        //     {
                        //         where: {
                        //             id: getKedaraan.id_albongkar

                        //         }

                        //     }
                        // )
                        return {
                            no: startIndex + index,
                            idMp: item.id_mp,
                            so: item.msp,
                            cabang: item.mp_ref,
                            sales: item.ph,
                            SjErlangga: item.memo,
                            kendaraan:
                                getKedaraan == null || "" || 0
                                    ? "-"
                                    : getKedaraan.kendaraan,
                            sekolahtujuan:
                                getKedaraan == null || "" || 0
                                    ? "-"
                                    : getKedaraan.alamat == null
                                    ? "-"
                                    : getKedaraan.alamat.pic,
                            tglSp: core
                                .moment(item.tgl_order)
                                .format("YYYY-MM-DD HH:mm:ss"),
                            // sekolah2: getSekolah.pic
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    data: {
                        totalData: getDataSp.count,
                        totalPage: Math.ceil(getDataSp.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        order: result,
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
exports.getSpListDetailcabang = async (req, res) => {
    try {
        models.m_pengadaan.hasMany(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan_detail.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_supir",
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_albongkar",
        });
        models.m_pengadaan_detail.belongsTo(models.m_sm, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });

        if (!models.m_pengadaan_detail.associations.unit) {
            models.m_pengadaan_detail.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit",
            });
        }

        const getPengadaan = await models.m_pengadaan.findAll({
            where: {
                id_mp: req.query.id_mp,
            },
            // include: [
            //     {
            //         model: models.m_pengadaan_detail,
            //         include: [
            //             {
            //                 model: models.m_driver
            //             },
            //             {
            //                 model: models.kendaraan,
            //                 as: 'unit',

            //             },
            //             {
            //                 model: models.alamat,
            //             },
            //             {
            //                 model: models.m_sm,
            //             }
            //         ]
            //     }
            // ]
        });
        if (getPengadaan) {
            output = {
                status: {
                    code: 200,
                    message: "Succes Get Data",
                },

                data: await Promise.all(
                    getPengadaan.map(async (i) => {
                        const getDetail = await models.m_pengadaan_detail.findAll({
                            where: {
                                id_mp: i.id_mp,
                            },
                            include: [
                                {
                                    model: models.m_driver,
                                },
                                {
                                    model: models.kendaraan,
                                    as: "unit",
                                },
                                {
                                    model: models.alamat,
                                },
                                {
                                    model: models.m_sm,
                                },
                            ],
                        });
                        return {
                            idMp: i.id_mp,
                            cabang: i.mp_ref,
                            sp: i.msp,
                            salesErl: i.ph,
                            sjErl: i.memo,
                            alamatInvoice: i.alamatInvoice,
                            tgl_pickup: core
                                .moment(i.tgl_pickup)
                                .format("YYYY-MM-DD HH:mm:ss"),
                            jenisBarang: i.jenis_barang,
                            detail: getDetail.map((ii) => {
                                return {
                                    idMpd: ii.id_mpd,
                                    sm: ii.m_sm == null ? "-" : ii.m_sm.msm,
                                    sekolahTujuan:
                                        ii.alamat == null ? "-" : ii.alamat.pic,
                                    alamatSekolah:
                                        ii.alamat == null ? "-" : ii.alamat.alamat,
                                    picTelp: ii.alamat == null ? "-" : ii.alamat.hp,
                                    jenisKendaraan:
                                        ii.unit == null ? "-" : ii.unit.jenis_kendaraan,
                                    noPol: ii.unit == null ? "-" : ii.unit.no_polisi,
                                    driver: ii.m_driver == null ? "-" : ii.m_driver.nama,
                                    qty: ii.qty,
                                    koli: ii.koli,
                                    berat: ii.berat,
                                    ikat: ii.ikat,
                                };
                            }),
                            // detail: i.m_pengadaan_details.map((ii) => {
                            //     return {
                            //         idMpd: ii.id_mpd,
                            //         sm: ii.m_sm == null ? "-" : ii.m_sm.msm,
                            //         sekolahTujuan: ii.alamat == null ? "-" : ii.alamat.pic,
                            //         alamatSekolah: ii.alamat == null ? "-" : ii.alamat.alamat,
                            //         picTelp: ii.alamat == null ? "-" : ii.alamat.hp,
                            //         jenisKendaraan: ii.unit == null ? "-" : ii.unit.jenis_kendaraan,
                            //         noPol: ii.unit == null ? "-" : ii.unit.no_polisi,
                            //         driver: ii.m_driver == null ? "-" : ii.m_driver.nama,
                            //         qty: ii.qty,
                            //         koli: ii.koli,
                            //         berat: ii.berat,
                            //         ikat: ii.ikat,

                            //     }

                            // })
                        };
                    })
                ),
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
exports.getCabangErl2 = async (req, res) => {
    try {
        // const getUser = await models.emc_customer.findOne(
        // {
        //     where: {
        //         id: req.user.id
        //     }
        // }
        // )
        // var caabangRace;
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
        //         caabangRace = ["SBS","PLM"];
        //         break;
        //     case "Race Pontianak":
        //         caabangRace = "PTK";
        //         break;

        //     default:
        //         caabangRace = ''; // Set a default value or handle it according to your requirements
        // }

        // if (getUser) {

        let data = new FormData();
        data.append("username", "eureka");
        data.append("password", "EurErlExApi001");

        let config1 = {
            method: "post",
            maxBodyLength: Infinity,
            url: `https://pub.erlangga.id/erl/login/`,
            headers: {
                ...data.getHeaders(),
            },
            data: data,
        };

        const response = await axios.request(config1);
        const makeJsonData = JSON.stringify(response.data);
        const resutlData = JSON.parse(makeJsonData);
        const token = resutlData.token;
        if (token) {
            let config2 = {
                method: "get",
                maxBodyLength: Infinity,
                url: "https://pub.erlangga.id/erl/eureka/cabang",
                headers: {
                    Authorization: "Bearer " + token,
                },
            };

            const response = await axios.request(config2);
            const makeJsonData = JSON.stringify(response.data);
            const resutlData = JSON.parse(makeJsonData);

            // const finalResultData = resutlData.data.filter(item => caabangRace.includes(item.cabangId))

            if (resutlData) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: resutlData.data,
                };
            }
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

//reportt
exports.excelReport = async (req, res) => {
    try {
        // models.m_pengadaan_race.belongsTo(models.m_pengadaan_detail, { targetKey: 'id_mpd', foreignKey: 'status_sp' });
        // models.m_pengadaan_detail.belongsTo(models.m_pengadaan, { targetKey: 'id_mp', foreignKey: 'id_mp' });
        // models.m_pengadaan_detail.belongsTo(models.m_sm, { targetKey: 'id_mpd', foreignKey: 'id_mpd' });

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const startDate = core.moment(req.query.startDate).format("YYYY-MM-DD"); // Make sure startDate is in the correct format
            const endDate = core.moment(req.query.endDate).format("YYYY-MM-DD");
            const getData = await models.m_pengadaan_race.findAndCountAll({
                // limit: 100,
                order: [["id_mpr", "asc"]],
                where: {
                    tgl_sj: {
                        [Op.between]: [startDate + " 00:00:00", endDate + " 23:59:59"], // Replace '2022-01-01' with your start date
                    },
                    ...(req.query.cabang
                        ? {
                              cabangid: req.query.cabang,
                          }
                        : {}),
                },
            });
            if (getData) {
                let currentIndex = 1;

                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;
                const result = await Promise.all(
                    getData.rows.map(async (item, index) => {
                        const getPengadaanDetail = item.status_sp
                            ? await models.m_pengadaan_detail.findOne({
                                  where: {
                                      id_mpd: item.status_sp,
                                  },
                              })
                            : null;
                        const getPengadaan = getPengadaanDetail
                            ? await models.m_pengadaan.findOne({
                                  where: {
                                      id_mp: getPengadaanDetail.id_mp,
                                  },
                              })
                            : null;

                        const getSm = getPengadaanDetail
                            ? await models.m_sm.findOne({
                                  where: {
                                      id_mpd: getPengadaanDetail.id_mpd,
                                  },
                              })
                            : null;

                        const getDriver = getSm
                            ? await models.m_driver.findOne({
                                  where: {
                                      id: getSm.id_driver,
                                  },
                              })
                            : null;

                        const getKendaraan = getSm
                            ? await models.kendaraan.findOne({
                                  where: {
                                      id: getSm.id_unit,
                                  },
                              })
                            : null;

                        const getKendaraanStatus = getSm
                            ? await models.kendaraanstatus.findOne({
                                  order: [["id", "desc"]],
                                  limit: 1,
                                  where: {
                                      id_msm: getSm.id_msm,
                                  },
                              })
                            : null;

                        return {
                            // no: currentIndex++,
                            id_mpr: item.id_mpr,
                            kode_penerima: item.kode_penerima,
                            customer: item.customer,
                            invenlocation: item.invenlocation,
                            cabangid: item.cabangid,
                            pic_nik: item.pic_nik,
                            pic_divisi: item.pic_divisi,
                            tgl_sj: item.tgl_sj,
                            jam_pikcup: item.jam_pirkcup,
                            // item: item.item,
                            cod_amount: item.cod_amount,
                            referensi: item.referensi,
                            referensi_1: item.referensi_1,
                            penerima: item.penerima,
                            pic_penerima: item.pic_penerima,
                            phone_penerima: item.phone_penerima,
                            alamat: item.alamat,
                            provinsi: item.provinsi,
                            kota: item.kota,
                            kecamatan: item.kecamatan,
                            kodepos: item.kodepos,
                            status_sp: item.status_sp,
                            receivedrep: item.receivedrep,
                            receivedrepate: item.receivedrepate,
                            receivedrepuser: item.receivedrepuser,
                            receivedksp: item.receivedksp,
                            receivedkspdate: item.receivedkspdate,
                            receivedksp: item.receivedksp,
                            receivedkspuser: item.receivedrepuser,
                            modeified_date_time: item.modeified_date_time,
                            tgl_sinkron: item.tgl_sinkron,
                            // receivedrepuser: item.receivedrepuser,

                            id_mp: getPengadaan == null ? "-" : getPengadaan.id_mp,
                            msp: getPengadaan == null ? "-" : getPengadaan.msp ?? "-",
                            id_msm: getSm == null ? "-" : getSm.id_msm,
                            msm: getSm == null ? "-" : getSm.msm,
                            tanggal_muat:
                                getPengadaan == null ? "-" : getPengadaan.tgl_pickup,
                            tgl_bongkar:
                                getPengadaan == null ? "-" : getPengadaan.tgl_bongkar,
                            berat: getSm == null ? "-" : getSm.berat,
                            qty: getSm == null ? "-" : getSm.qty,
                            koli: getSm == null ? "-" : getSm.koli,
                            ikat: getSm == null ? "-" : getSm.ikat,
                            no_polisi:
                                getKendaraan == null ? "-" : getKendaraan.no_polisi,
                            jenis_kendaraan:
                                getKendaraan == null ? "-" : getKendaraan.jenis_kendaraan,
                            driver: getDriver == null ? "-" : getDriver.nama,
                            // jenus_kendaraan: getSm.nama ,
                            lastStatus:
                                getKendaraanStatus == null
                                    ? "-"
                                    : getKendaraanStatus.empty_load,
                        };
                    })
                );
                output = {
                    status: {
                        code: 200,
                        message: "Success get Data",
                    },
                    totalData: getData.count,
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

// exports.reportKirimanDriver = async (req, res) => {
//     try {

//         // const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         if (getUser) {
//             const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));

//             const options = {
//                 pagination: {
//                     limit: limit,
//                     offset: offset,
//                 },
//                 result: {
//                     group: [['id_driver']],
//                     // group: [Sequelize.fn('DATE', Sequelize.col('tgl_muat'))],
//                     where: {
//                         id_bu_brench: req.user.buBrenchid,
//                         msm: {
//                             [Op.like]: `${'21-'}%`
//                         },

//                         id_driver: { [Op.ne]: 0 },
//                         // tgl_update: {
//                         //     [Op.between]: ['2022-12-01', Date()] // Replace '2022-01-01' with your start date
//                         // },
//                         is_deleted: 0,
//                         id_bu: 21,
//                         ...req.query.tgl ? {
//                             tgl_muat: {
//                                 [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
//                                 [Op.lt]: new Date(new Date(req.query.tgl).getTime() + 24 * 60 * 60 * 1000) // Add 24 hours to cover the entire day
//                             },
//                         } : {},

//                     },
//                 }
//             }
//             const [total, getSm] = await Promise.all([
//                 models.m_sm.findAll({ ...options.result }),
//                 models.m_sm.findAll({ ...options.pagination, ...options.result })
//             ])

//             if (getSm) {
//                 // let no = (getSm.count > 0) ? (req.query.page - 1) * req.query.limit + 1 : 0

//                 const result = await Promise.all(getSm.map(async (item) => {
//                     models.kendaraanstatus.belongsTo(models.m_sm, { targetKey: 'id_msm', foreignKey: 'id_msm' });
//                     models.m_sm.belongsTo(models.m_pengadaan_detail, { targetKey: 'id_mpd', foreignKey: 'id_mpd' });
//                     models.m_pengadaan_detail.belongsTo(models.alamat, { targetKey: 'id', foreignKey: 'id_albongkar' });
//                     // models.m_sm.belongsTo(models.uang_jalan_race, { targetKey: 'id_msm', foreignKey: 'id_msm' });

//                     const getDriv = await models.m_driver.findOne(
//                         {
//                             where: {
//                                 id: item.id_driver
//                             }
//                         }
//                     )
//                     const getSm2 = await models.m_sm.findAll(
//                         {
//                             where: {
//                                 id_driver: item.id_driver,
//                                 ...req.query.tgl ? {
//                                     tgl_muat: {
//                                         [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
//                                         [Op.lt]: new Date(new Date(req.query.tgl).getTime() + 24 * 60 * 60 * 1000) // Add 24 hours to cover the entire day
//                                     },
//                                 } : {},
//                             }
//                         }
//                     )
//                     const getDetail = await models.kendaraanstatus.findAll(
//                         {
//                             order: [['id', 'desc']],
//                             // group: [['id_msm']],
//                             where: {
//                                 id_msm: getSm2.map((i) => i.id_msm),
//                                 ...req.query.tgl ? {
//                                     // tgl_create: {
//                                     //     [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
//                                     //     [Op.lt]: new Date(new Date(req.query.tgl).getTime() + 24 * 60 * 60 * 1000) // Add 24 hours to cover the entire day
//                                     // },
//                                 } : {},

//                             },
//                             include: [
//                                 {
//                                     model: models.m_sm,
//                                     attribute: ['id_msm', 'msm'],
//                                     include: [
//                                         {
//                                             model: models.m_pengadaan_detail,
//                                             attribute: ['id_msm', 'id_mpd', 'id_albongkar'],
//                                             include: [
//                                                 {
//                                                     model: models.alamat,
//                                                     attribute: ['id', 'lat', 'lon'],

//                                                 }
//                                             ]
//                                         },

//                                     ]
//                                 }
//                             ]
//                         }
//                     )

//                     const pengadaanDetail = await models.m_pengadaan_detail.findAll(
//                         {
//                             where: {
//                                 id_mpd: getSm2.map((i) => i.id_mpd)
//                             }
//                         }
//                     )
//                     const KendaraanNopol = await models.kendaraan.findAll(
//                         {
//                             where: {
//                                 id: pengadaanDetail.map((i) => i.id_unit)
//                             }
//                         }
//                     )
//                     const getStatusUJ = await models.uang_jalan_race.findAll(
//                         {
//                             where: {
//                                 id_driver: getDriv.id,
//                                 created_at: {
//                                     [Op.gte]: new Date(req.query.tgl), // Assuming req.query.tgl is a valid date string
//                                     [Op.lt]: new Date(new Date(req.query.tgl).getTime() + 24 * 60 * 60 * 1000)
//                                 }
//                             }
//                         }
//                     )

//                     const groupedData = Object.values(getDetail.reduce((acc, item) => {
//                         const idMsm = item.id_msm;

//                         if (!acc[idMsm]) {
//                             acc[idMsm] = {
//                                 id_msm: idMsm,
//                                 Sj: item.m_sm.msm,
//                                 sekolah: item.tujuan,
//                                 lat: item.m_sm.m_pengadaan_detail.alamat.lat,
//                                 lon: item.m_sm.m_pengadaan_detail.alamat.lon,
//                                 status: item.empty_load, // Hanya mengambil status yang pertama
//                                 // count: 1
//                             };
//                         }

//                         return acc;
//                     }, {}));

//                     return {
//                         // no: no++,
//                         driverId: getDriv.id,
//                         driverName: getDriv.nama,
//                         jenisKendaraan: pengadaanDetail.map((i) => i.kendaraan)[0],
//                         nopol: KendaraanNopol.map((i) => i.no_polisi)[0],
//                         idUnit: KendaraanNopol.map((i) => i.id)[0],
//                         sumQty: getSm2.reduce((total, i) => total + i.qty, 0),
//                         sumBerat: getSm2.reduce((total, i) => total + i.berat, 0),
//                         sumKoli: getSm2.reduce((total, i) => total + i.koli, 0),
//                         sumIkat: getSm2.reduce((total, i) => total + i.ikat, 0),
//                         totalSj: groupedData.length,
//                         statusUj: getStatusUJ.reduce((acc, i) => i.is_sending ? 1 : 0, 0),
//                         detail: groupedData,

//                     }
//                 }))
//                 output = {
//                     status: {
//                         code: 200,
//                         message: 'Success Get Data'
//                     },
//                     // data: getSm
//                     data: {
//                         totalData: total.length,
//                         totalPage: Math.ceil(total.length / req.query.limit),
//                         limit: Number(req.query.limit),
//                         currentPage: Number(req.query.page),
//                         canLoadMore: Math.ceil(total.length / req.query.limit) <= Number(req.query.page) ? false : true,
//                         order: result
//                     }
//                 }
//             }
//             else {
//                 output = {
//                     status: {
//                         code: 402,
//                         message: 'failed'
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
exports.reportBulanan = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const offset = (page - 1) * limit;

            const startDate = req.query.tglStart; // Ganti dengan tanggal awal yang diinginkan
            const endDate = req.query.tglEnd;
            let whereClause = "";
            if (startDate === endDate) {
                whereClause = `WHERE d.tgl_muat = ?`;
            } else {
                whereClause = `WHERE d.tgl_muat BETWEEN ? AND ?`;
            }

            const data = await db.query(
                `
                SELECT 
                    a.id_mpr,
                    a.kode_penerima,
                    a.customer,
                    a.invenlocation,
                    a.cabangid,
                    a.pic_nik,
                    a.pic_divisi,
                    a.tgl_sj,
                    a.jam_pickup,
                    a.item,
                    a.cod_amount,
                    a.referensi,
                    a.referensi_1,
                    a.penerima,
                    a.pic_penerima,
                    a.phone_penerima,
                    a.alamat,
                    a.provinsi,
                    a.kota,
                    a.kecamatan,
                    a.kodepos,
                    a.status_sp,
                    a.receivedrep,
                    a.receivedrepate,
                    a.receivedrepuser,
                    a.receivedeksp,
                    a.receivedekspdate,
                    a.receivedekpsuser,
                    a.modified_date_time,
                    a.tgl_sinkron,
                    c.id_mp,
                    c.msp,
                    d.id_msm,
                    d.msm,
                    d.tgl_muat,
                    d.tgl_bongkar,
                    d.berat,	
                    d.qty,	
                    d.koli,	
                    d.ikat,
                    f.no_polisi,
                    f.jenis_kendaraan,
                    e.nama,
                    d.pickup_kendaraan,
                    d.tgl_update,
                    (SELECT empty_load
                    FROM kendaraanstatus
                    WHERE id_msm = d.id_msm AND id= (SELECT MAX(id) FROM kendaraanstatus WHERE id_msm = d.id_msm)) AS laststatus
                FROM m_pengadaan_race a
                LEFT JOIN m_pengadaan_detail b ON b.id_mpd = a.status_sp
                LEFT JOIN m_pengadaan c ON c.id_mp = b.id_mp
                LEFT JOIN m_sm d ON d.id_mpd = b.id_mpd
                LEFT JOIN m_driver e ON e.id=d.id_driver
                LEFT JOIN kendaraan f ON f.id=d.id_unit
                ${whereClause}
                GROUP BY a.id_mpr
                LIMIT ? OFFSET ?
            `,
                [startDate, endDate, limit, offset]
            );

            res.status(200).json({
                status: { code: 200, message: "Success get data" },
                data,
            });
        } else {
            res.status(404).json({ status: { code: 404, message: "User not found" } });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getAlamatFromLatLong = async (req, res) => {
    const ApiKeyGoogle = "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M";

    try {
        const latitude = parseFloat(req.query.latitude);
        const longitude = parseFloat(req.query.longitude);

        const response = await axios.get(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${ApiKeyGoogle}`
        );

        if (response.data.status === "OK") {
            const address = response.data.results[0].formatted_address;

            const result = {
                address: address,
                latitude: latitude,
                longitude: longitude,
            };

            res.send(result);
        } else {
            res.status(400).send({ error: "Gagal mengambil data lokasi." });
        }
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).send({ error: "Terjadi kesalahan server." });
    }
};

exports.setPositionSm = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const setPosition = await models.m_sm.update(
                {
                    status_ap: req.body.position,
                },
                {
                    where: {
                        id_msm: req.body.id_msm,
                    },
                }
            );
            if (setPosition) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Set Positon",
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

exports.totalKirimanPerfaktur = async (req, res) => {
    let output = {}; // Deklarasi variabel output di luar blok try-catch
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const Totaldata = await db.query(`
                SELECT 
                    a.cabangid,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 1 THEN 1 END) AS bulan_1,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 2 THEN 1 END) AS bulan_2,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 3 THEN 1 END) AS bulan_3,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 4 THEN 1 END) AS bulan_4,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 5 THEN 1 END) AS bulan_5,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 6 THEN 1 END) AS bulan_6,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 7 THEN 1 END) AS bulan_7,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 8 THEN 1 END) AS bulan_8,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 9 THEN 1 END) AS bulan_9,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 10 THEN 1 END) AS bulan_10,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 11 THEN 1 END) AS bulan_11,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 12 THEN 1 END) AS bulan_12
                FROM m_pengadaan_race a
                LEFT JOIN m_pengadaan_detail b ON b.id_mpd = a.status_sp
                LEFT JOIN m_pengadaan c ON c.id_mp = b.id_mp
                LEFT JOIN m_sm d ON d.id_mpd = b.id_mpd
                LEFT JOIN m_driver e ON e.id = d.id_driver
                WHERE YEAR(d.tgl_muat) = YEAR(NOW())
                GROUP BY a.cabangid
            `);

            const dataSukses = await db.query(`
                SELECT 
                    a.cabangid,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 1 THEN 1 END) AS bulan_1,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 2 THEN 1 END) AS bulan_2,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 3 THEN 1 END) AS bulan_3,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 4 THEN 1 END) AS bulan_4,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 5 THEN 1 END) AS bulan_5,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 6 THEN 1 END) AS bulan_6,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 7 THEN 1 END) AS bulan_7,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 8 THEN 1 END) AS bulan_8,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 9 THEN 1 END) AS bulan_9,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 10 THEN 1 END) AS bulan_10,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 11 THEN 1 END) AS bulan_11,
                    COUNT(CASE WHEN MONTH(d.tgl_muat) = 12 THEN 1 END) AS bulan_12
                FROM m_pengadaan_race a
                LEFT JOIN m_pengadaan_detail b ON b.id_mpd = a.status_sp
                LEFT JOIN m_pengadaan c ON c.id_mp = b.id_mp
                LEFT JOIN m_sm d ON d.id_mpd = b.id_mpd
                LEFT JOIN m_driver e ON e.id = d.id_driver
                LEFT JOIN kendaraanstatus f ON f.id_msm = d.id_msm
                WHERE YEAR(d.tgl_muat) = YEAR(NOW())
                AND f.empty_load = 'Doc Complete' 
                GROUP BY a.cabangid 
            `);

            // Mapping Totaldata dan dataSukses
            const mappedTotaldata = Totaldata.map((item) => ({
                cabangid: item.cabangid,
                bulan_1: item.bulan_1,
                bulan_2: item.bulan_2,
                bulan_3: item.bulan_3,
                bulan_4: item.bulan_4,
                bulan_5: item.bulan_5,
                bulan_6: item.bulan_6,
                bulan_7: item.bulan_7,
                bulan_8: item.bulan_8,
                bulan_9: item.bulan_9,
                bulan_10: item.bulan_10,
                bulan_11: item.bulan_11,
                bulan_12: item.bulan_12,
            }));

            const mappedDataSukses = dataSukses.map((item) => ({
                cabangid: item.cabangid,
                bulan_1: item.bulan_1,
                bulan_2: item.bulan_2,
                bulan_3: item.bulan_3,
                bulan_4: item.bulan_4,
                bulan_5: item.bulan_5,
                bulan_6: item.bulan_6,
                bulan_7: item.bulan_7,
                bulan_8: item.bulan_8,
                bulan_9: item.bulan_9,
                bulan_10: item.bulan_10,
                bulan_11: item.bulan_11,
                bulan_12: item.bulan_12,
            }));

            const combinedData = [];

            // Iterasi melalui salah satu set data (dalam contoh ini, mappedTotaldata)
            mappedTotaldata.forEach((totalItem) => {
                // Temukan item yang sesuai dari set data lainnya berdasarkan cabangid
                const suksesItem = mappedDataSukses.find(
                    (suksesItem) => suksesItem.cabangid === totalItem.cabangid
                );

                // Jika item yang sesuai ditemukan, gabungkan data bulan dari kedua set data
                if (suksesItem) {
                    const combinedItem = {
                        cabangid: totalItem.cabangid,
                        bulan_1: `${totalItem.bulan_1 || 0} / ${suksesItem.bulan_1 || 0}`,
                        bulan_2: `${totalItem.bulan_2 || 0} / ${suksesItem.bulan_2 || 0}`,
                        bulan_3: `${totalItem.bulan_3 || 0} / ${suksesItem.bulan_3 || 0}`,
                        bulan_4: `${totalItem.bulan_4 || 0} / ${suksesItem.bulan_4 || 0}`,
                        bulan_5: `${totalItem.bulan_5 || 0} / ${suksesItem.bulan_5 || 0}`,
                        bulan_6: `${totalItem.bulan_6 || 0} / ${suksesItem.bulan_6 || 0}`,
                        bulan_7: `${totalItem.bulan_7 || 0} / ${suksesItem.bulan_7 || 0}`,
                        bulan_8: `${totalItem.bulan_8 || 0} / ${suksesItem.bulan_8 || 0}`,
                        bulan_9: `${totalItem.bulan_9 || 0} / ${suksesItem.bulan_9 || 0}`,
                        bulan_10: `${totalItem.bulan_10 || 0} / ${
                            suksesItem.bulan_10 || 0
                        }`,
                        bulan_11: `${totalItem.bulan_11 || 0} / ${
                            suksesItem.bulan_11 || 0
                        }`,
                        bulan_12: `${totalItem.bulan_12 || 0} / ${
                            suksesItem.bulan_12 || 0
                        }`,
                    };
                    // Tambahkan item gabungan ke array combinedData
                    combinedData.push(combinedItem);
                }
            });

            // Set output based on data availability
            if (mappedTotaldata.length > 0 && mappedDataSukses.length > 0) {
                output = {
                    status: {
                        code: 200,
                        message: "Success get data",
                    },
                    data: combinedData,
                };
            } else {
                output = {
                    status: {
                        code: 404,
                        message: "Data not found",
                    },
                };
            }
        } else {
            output = {
                status: {
                    code: 404,
                    message: "User not found",
                },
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

exports.getDataSjPerbulan = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (!getUser) {
            return res
                .status(404)
                .json({ status: { code: 404, message: "User not found" } });
        }

        let { startDate, endDate } = req.query;
        let whereClause = "";

        // Validasi apakah startDate dan endDate kosong atau tidak
        // if (!startDate && !endDate) {
        //     whereClause = ''; // Jika kosong, tidak perlu ditambahkan WHERE clause
        // } else if (startDate && endDate) {
        //     whereClause = `AND sm.tgl_muat BETWEEN '${startDate}' AND '${endDate}'`;
        // } else if (startDate) {
        //     whereClause = `AND sm.tgl_muat >= '${startDate}'`;
        // } else if (endDate) {
        //     whereClause = `AND sm.tgl_muat <= '${endDate}'`;
        // }

        const query = `
        WITH LatestStatus AS (
            SELECT 
                ks.id_msm,
                DATE(sm.tgl_muat) AS tgl_muat,
                sm.id_bu_brench,
                bub.name_bu_brench,
                ks.empty_load
            FROM 
                kendaraanstatus ks
            INNER JOIN m_sm sm ON sm.id_msm = ks.id_msm
            INNER JOIN m_bu_brench bub ON bub.id_bu_brench = sm.id_bu_brench
            INNER JOIN (
                SELECT 
                    id_msm,
                    MAX(id) as max_id
                FROM 
                    kendaraanstatus
                GROUP BY 
                    id_msm
            ) latest ON ks.id_msm = latest.id_msm AND ks.id = latest.max_id
            WHERE 
                sm.id_bu = '21'
        )
        SELECT 
            tgl_muat,
            id_bu_brench,
            name_bu_brench,
            COUNT(id_msm) as jumlah,
            SUM(CASE WHEN empty_load = 'on Procees' THEN 1 ELSE 0 END) as on_process,
            SUM(CASE WHEN empty_load = 'on Pickup' THEN 1 ELSE 0 END) as on_Pickup,
            SUM(CASE WHEN empty_load = 'Pending Pickup' THEN 1 ELSE 0 END) as Pending_pickup,
            SUM(CASE WHEN empty_load = 'on Delivery' THEN 1 ELSE 0 END) as on_Delivery,
            SUM(CASE WHEN empty_load = 'unloading' THEN 1 ELSE 0 END) as unloading,
            SUM(CASE WHEN empty_load = 'Failed' THEN 1 ELSE 0 END) as Pending_bongkar,
            SUM(CASE WHEN empty_load = 'Success' THEN 1 ELSE 0 END) as Success,
            SUM(CASE WHEN empty_load = 'Doc Complete' THEN 1 ELSE 0 END) as Doc_Complete,
            SUM(CASE WHEN empty_load = 'Doc Returned' THEN 1 ELSE 0 END) as Doc_return
        FROM 
            LatestStatus
            WHERE 
                tgl_muat = '${req.query.date}'
        GROUP BY 
            tgl_muat, id_bu_brench
        ORDER BY 
            tgl_muat DESC, id_bu_brench;
        `;

        const data = await db.query(query);

        res.status(200).json({
            status: {
                code: 200,
                message: "Success get data",
            },
            data,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.totalKirimanPerfakturComplete = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const data = await db.query(`
            SELECT 
            a.cabangid,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 1 THEN 1 END) AS bulan_1,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 2 THEN 1 END) AS bulan_2,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 3 THEN 1 END) AS bulan_3,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 4 THEN 1 END) AS bulan_4,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 5 THEN 1 END) AS bulan_5,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 6 THEN 1 END) AS bulan_6,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 7 THEN 1 END) AS bulan_7,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 8 THEN 1 END) AS bulan_8,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 9 THEN 1 END) AS bulan_9,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 10 THEN 1 END) AS bulan_10,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 11 THEN 1 END) AS bulan_11,
            COUNT(CASE WHEN MONTH(d.tgl_muat) = 12 THEN 1 END) AS bulan_12
        FROM m_pengadaan_race a
        LEFT JOIN m_pengadaan_detail b ON b.id_mpd = a.status_sp
        LEFT JOIN m_pengadaan c ON c.id_mp = b.id_mp
        LEFT JOIN m_sm d ON d.id_mpd = b.id_mpd
        LEFT JOIN m_driver e ON e.id = d.id_driver
        LEFT JOIN kendaraanstatus f ON f.id_msm = d.id_msm
        WHERE YEAR(d.tgl_muat) = YEAR(NOW())
        AND f.empty_load = 'Doc Complete' 
        GROUP BY a.cabangid 
        
        `);

            res.status(200).json({
                status: { code: 200, message: "Success get data" },
                data,
            });
        } else {
            res.status(404).json({ status: { code: 404, message: "User not found" } });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.totalDataDriver = async (req, res) => {
    try {
        // models.m_bu_brench.hasMany(models.m_driver, { foreignKey: 'id_bu_brench' });

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const getBu = await models.m_bu_brench.findAll({
                where: {
                    id_bu: 21,
                },
            });

            if (getBu) {
                const getTotalData = await Promise.all(
                    getBu.map(async (item, index) => {
                        const getDriver = await models.m_driver.count({
                            where: {
                                id_bu_brench: item.id_bu_brench,
                            },
                        });
                        const getKendaraan = await models.kendaraan.count({
                            where: {
                                id_bu_brench: item.id_bu_brench,
                            },
                        });
                        return {
                            idCabang: item.id_bu_brench,
                            cabang: item.name_bu_brench,
                            driver: getDriver,
                            unit: getKendaraan,
                        };
                    })
                );

                output = {
                    status: {
                        code: 200,
                        message: "Succes get data",
                    },
                    data: getTotalData,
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

exports.getDataReceive = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const limit = parseInt(req.query.limit) || 10; // default limit 10
            const page = parseInt(req.query.page) || 1; // default page 1
            const offset = (page - 1) * limit;

            const cabangid = req.query.cabangid;
            const startDate = req.query.start_date;
            const endDate = req.query.end_date;

            let whereConditions = `a.receivedekspdate = '1899-12-31 23:52:48' AND YEAR(d.tgl_muat) = '2024'`;

            if (cabangid) {
                whereConditions += ` AND a.cabangid = '${cabangid}'`;
            }

            if (startDate && endDate) {
                whereConditions += ` AND DATE(d.tgl_muat) BETWEEN '${startDate}' AND '${endDate}'`;
            } else if (startDate) {
                whereConditions += ` AND DATE(d.tgl_muat) >= '${startDate}'`;
            } else if (endDate) {
                whereConditions += ` AND DATE(d.tgl_muat) <= '${endDate}'`;
            }

            const totalQuery = `SELECT COUNT(DISTINCT a.id_mpr) AS total
            FROM m_pengadaan_race a
            INNER JOIN m_pengadaan_detail b ON b.id_mpd = a.status_sp
            INNER JOIN m_pengadaan c ON c.id_mp = b.id_mp
            INNER JOIN m_sm d ON d.id_mpd = b.id_mpd
            LEFT JOIN m_driver e ON e.id = d.id_driver
            LEFT JOIN kendaraan f ON f.id = d.id_unit
            WHERE ${whereConditions}`;

            const dataQuery = `SELECT 
                a.id_mpr,
                a.referensi,
                a.referensi_1,
                a.customer,
                a.invenlocation,
                a.cabangid,
                a.pic_nik,
                a.pic_divisi,
                a.tgl_sj,
                a.item,
                a.kode_penerima,
                a.penerima,
                a.pic_penerima,
                a.phone_penerima,
                a.alamat,
                a.provinsi,
                a.kota,
                a.kecamatan,
                a.kodepos,
                a.status_sp,
                a.receivedrep,
                a.receivedrepate,
                a.receivedrepuser,
                a.receivedeksp,
                a.receivedekspdate,
                a.receivedekpsuser,
                a.modified_date_time,
                a.tgl_sinkron,
                c.id_mp,
                c.msp,
                d.id_msm,
                d.msm,
                DATE(d.tgl_muat) AS tgl_muat,  
                d.tgl_muat,
                DATEDIFF(NOW(),d.tgl_muat) AS aging,
                d.berat,	
                d.qty,	
                d.koli,	
                d.ikat,
                f.no_polisi,
                f.jenis_kendaraan,
                e.nama,
                d.pickup_kendaraan,
                d.tgl_update,
                (SELECT empty_load
                FROM kendaraanstatus
                WHERE id_msm = d.id_msm AND id= (SELECT MAX(id) FROM kendaraanstatus WHERE id_msm = d.id_msm)) AS laststatus
                FROM m_pengadaan_race a
                INNER JOIN m_pengadaan_detail b ON b.id_mpd = a.status_sp
                INNER JOIN m_pengadaan c ON c.id_mp = b.id_mp
                INNER JOIN m_sm d ON d.id_mpd = b.id_mpd
                LEFT JOIN m_driver e ON e.id=d.id_driver
                LEFT JOIN kendaraan f ON f.id=d.id_unit
                WHERE ${whereConditions}
                GROUP BY a.id_mpr  
                ORDER BY aging DESC
                LIMIT ${limit} OFFSET ${offset}`;

            const [totalResult, dataResult] = await Promise.all([
                db.query(totalQuery),
                db.query(dataQuery),
            ]);

            const total = totalResult[0].total;
            const totalPages = Math.ceil(total / limit);

            res.status(200).json({
                status: {
                    code: 200,
                    message: "Success Get Data",
                },
                data: {
                    totalData: total,
                    totalPage: totalPages,
                    limit: limit,
                    currentPage: page,
                    canLoadMore: page < totalPages,
                    order: dataResult.map((i, index) => {
                        return {
                            no: offset + index + 1,
                            referensi: i.referensi,
                            referensi_1: i.referensi_1,
                            customer: i.customer,
                            invenlocation: i.invenlocation,
                            cabangid: i.cabangid,
                            pic_nik: i.pic_nik,
                            pic_divisi: i.pic_divisi,
                            tgl_sj: i.tgl_sj,
                            item: i.item,
                            kode_penerima: i.kode_penerima,
                            penerima: i.penerima,
                            pic_penerima: i.pic_penerima,
                            phone_penerima: i.phone_penerima,
                            alamat: i.alamat,
                            provinsi: i.provinsi,
                            kota: i.kota,
                            kecamatan: i.kecamatan,
                            kodepos: i.kodepos,
                            status_sp: i.status_sp,
                            receivedrep: i.receivedrep,
                            receivedrepate: i.receivedrepate,
                            receivedrepuser: i.receivedrepuser,
                            receivedeksp: i.receivedeksp,
                            receivedekspdate: i.receivedekspdate,
                            receivedekpsuser: i.receivedekpsuser,
                            modified_date_time: i.modified_date_time,
                            tgl_sinkron: i.tgl_sinkron,
                            id_mp: i.id_mp,
                            msp: i.msp,
                            id_msm: i.id_msm,
                            msm: i.msm,
                            tgl_muat: i.tgl_muat,
                            aging: i.aging,
                            agingValue:
                                i.aging === 0 ||
                                i.aging === 1 ||
                                i.aging === 2 ||
                                i.aging <= 0
                                    ? "A"
                                    : i.aging >= 3 && i.aging <= 7
                                    ? "B"
                                    : i.aging >= 8 && i.aging <= 14
                                    ? "C"
                                    : i.aging >= 15 && i.aging <= 100
                                    ? "D"
                                    : "E",
                            berat: i.berat,
                            qty: i.qty,
                            koli: i.koli,
                            ikat: i.ikat,
                            no_polisi: i.no_polisi,
                            jenis_kendaraan: i.jenis_kendaraan,
                            nama: i.nama,
                            pickup_kendaraan: i.pickup_kendaraan,
                            tgl_update: i.tgl_update,
                            laststatus: i.laststatus,
                        };
                    }),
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

// Fungsi sederhana untuk memperkirakan biaya tol (bisa disesuaikan dengan data riil)
function calculateTollCost(distance) {
    // Misalnya, kita asumsikan biaya tol adalah $0.05 per meter
    const costPerMeter = 0.05;
    return distance * costPerMeter;
}

exports.uangTol = async (req, res) => {
    const { dataawal, destinasi } = req.body;

    const createBody = (origin, waypoints) => ({
        origins: [
            {
                waypoint: {
                    location: {
                        latLng: {
                            latitude: origin.latitude,
                            longitude: origin.longitude,
                        },
                    },
                },
                routeModifiers: {
                    vehicleInfo: {
                        emissionType: "GASOLINE",
                    },
                    tollPasses: ["ID_E_TOLL"],
                },
            },
        ],
        destinations: waypoints.map((waypoint) => ({
            waypoint: {
                location: {
                    latLng: {
                        latitude: waypoint.latitude,
                        longitude: waypoint.longitude,
                    },
                },
            },
        })),
        travelMode: "DRIVE",
        extraComputations: ["TOLLS"],
    });

    const headers = {
        "X-Goog-FieldMask":
            "originIndex,destinationIndex,travel_advisory.tollInfo,duration,distanceMeters,status",
        "X-Goog-Api-Key": "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M",
        "Content-Type": "application/json",
    };

    try {
        // -------------------------------------------- BERANGKAT ------------------------------------------------------------------------------------------------------------//
        const responseBerangkat = await axios.post(
            "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix",
            createBody(dataawal, destinasi),
            { headers }
        );
        const uangTolBerangkat = responseBerangkat.data.reduce(
            (accumulator, currentValue) => {
                if (
                    currentValue.travelAdvisory &&
                    currentValue.travelAdvisory.tollInfo &&
                    currentValue.travelAdvisory.tollInfo.estimatedPrice
                ) {
                    const units = currentValue.travelAdvisory.tollInfo.estimatedPrice.reduce(
                        (acc, curr) => {
                            return acc + parseInt(curr.units || 0);
                        },
                        0
                    );
                    return accumulator + units;
                } else {
                    return accumulator;
                }
            },
            0
        );
        const jarakBerangkat = responseBerangkat.data.reduce(
            (accumulator, currentValue) =>
                accumulator + (currentValue.distanceMeters || 0),
            0
        );
        const durationBerangkat = responseBerangkat.data.reduce(
            (accumulator, currentValue) => {
                if (currentValue.duration) {
                    const durationInSeconds = parseInt(currentValue.duration);
                    return accumulator + durationInSeconds;
                } else {
                    return accumulator;
                }
            },
            0
        );
        const waktuDetik = parseInt(durationBerangkat);
        const jam = Math.floor(waktuDetik / 3600);
        const sisaDetik = waktuDetik % 3600;
        const menit = Math.floor(sisaDetik / 60);
        // const detik = sisaDetik % 60;
        //---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------//
        //----------------------------------------------------------------------------------PULANG-------------------------------------------------------------------------------------------------------------------//

        const originPulang = destinasi[destinasi.length - 1];
        const waypoints = destinasi.slice(0, destinasi.length - 1);
        const responsePulang = await axios.post(
            "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix",
            createBody(originPulang, [dataawal]),
            { headers }
        );
        const uangTolPulang = responsePulang.data.reduce((accumulator, currentValue) => {
            if (
                currentValue.travelAdvisory &&
                currentValue.travelAdvisory.tollInfo &&
                currentValue.travelAdvisory.tollInfo.estimatedPrice
            ) {
                const units = currentValue.travelAdvisory.tollInfo.estimatedPrice.reduce(
                    (acc, curr) => {
                        return acc + parseInt(curr.units || 0);
                    },
                    0
                );
                return accumulator + units;
            } else {
                return accumulator;
            }
        }, 0);
        const jarakPulang = responsePulang.data[0].distanceMeters;
        const waktuDetikPulang = parseInt(responsePulang.data[0].duration);
        const jamPulang = Math.floor(waktuDetikPulang / 3600);
        const sisaDetikPulang = waktuDetikPulang % 3600;
        const menitPulang = Math.floor(sisaDetikPulang / 60);

        //-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------//

        const totalDurataion = Number(
            parseInt(durationBerangkat) + parseInt(responsePulang.data[0].duration)
        );
        const waktuDetiktotal = parseInt(totalDurataion);
        const jamtotal = Math.floor(waktuDetiktotal / 3600);
        const sisaDetiktotal = waktuDetiktotal % 3600;
        const menittotal = Math.floor(sisaDetiktotal / 60);

        res.json({
            tolBerangkat: uangTolBerangkat,
            tolPulang: uangTolPulang,
            totalTol: Number(uangTolBerangkat + uangTolPulang),
            jarakBerangkat: Math.round(Number(jarakBerangkat) / 1000),
            jarakPulang: Math.round(Number(jarakPulang) / 1000),
            totalJarak: Number(
                Math.round(Number(jarakBerangkat) / 1000) +
                    Math.round(Number(jarakPulang) / 1000)
            ),
            waktuBerangkat: jam + " jam " + menit + " menit",
            waktuPulang:
                jamPulang == 0
                    ? menitPulang + " menit"
                    : jamPulang + " jam " + menitPulang + " menit",
            totalWaktu:
                jamtotal == 0
                    ? menittotal + " menit"
                    : jamtotal + " jam " + menittotal + " menit",
            dataPulang: responsePulang.data,
            dataBerangkat: responseBerangkat.data,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message || "Internal Server Error" });
    }
};

exports.uangtol2 = async (req, res) => {
    const { points } = req.body;

    if (!points || points.length < 2) {
        return res
            .status(400)
            .json({ error: "Masukkan minimal dua titik untuk perjalanan" });
    }

    const apiKey = "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M"; // Ganti dengan kunci API Google Maps mu

    try {
        const distances = [];
        for (let i = 0; i < points.length - 1; i++) {
            const origin = points[i];
            const destination = points[i + 1];

            const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin}&destination=${destination}&mode=driving&key=${apiKey}&tollPass=ID_E_TOLL`;

            const response = await axios.get(url);
            const { routes } = response.data;

            if (routes.length > 0) {
                const route = routes[0];
                const legs = route.legs[0];
                const distance = legs.distance.value; // Jarak dalam meter
                const duration = legs.duration.value; // Waktu perjalanan dalam detik

                // Perkiraan biaya tol (contoh sederhana, bisa disesuaikan dengan data riil)
                const tollCost = calculateTollCost(distance);

                distances.push({ origin, destination, distance, duration, tollCost });
            } else {
                distances.push({
                    origin,
                    destination,
                    distance: null,
                    duration: null,
                    tollCost: null,
                });
            }
        }

        res.json(distances);
    } catch (error) {
        console.error("Error fetching data from Google Maps API:", error);
        res.status(500).send("Error fetching data from Google Maps API");
    }
};

exports.uangtol3 = async (req, res) => {
    const { AwalDesti, destinasinya } = req.body;
    // const destinasinya = [
    //     {
    //         latitude: -7.3329293,
    //         longitude: 106.5614329,
    //     },
    //     {
    //         latitude: -7.1307633,
    //         longitude: 106.7041346,
    //     },
    //     {
    //         latitude: -7.3329293,
    //         longitude: 106.5614329,
    //     },
    // ];

    let data = [];
    let totalSemua = [];
    let TotalJarakBerangkat = 0;
    let TotalJarakPulang = 0;
    let TotalWaktuTempuh = 0;
    let TotalBiayaTol = 0;
    let totalJarakSemua = 0;
    async function tembakAPi() {
        const latlotTujuan = {
            latitude: -6.321135,
            longitude: 106.871985,
        };
        // let AwalDesti = latlotTujuan;
        // console.log(`Awal Destinasi: ${JSON.stringify(AwalDesti)}`);
        // console.log(`Jumlah Destinasi: ${destinasinya.length}`);
        const akhirDestiansi = destinasinya[destinasinya.length - 1];
        // console.log(`Akhir Destinasi: ${JSON.stringify(akhirDestiansi)}`);

        for (let i = 0; i < destinasinya.length; i++) {
            let JadiinOrigin = i === 0 ? AwalDesti : destinasinya[i - 1];
            let JadiinDestinasi = destinasinya[i];
            console.log(
                `Menghitung jarak dari ${JSON.stringify(
                    JadiinOrigin
                )} ke ${JSON.stringify(JadiinDestinasi)}`
            );
            await getUangTol(JadiinOrigin, JadiinDestinasi, "berangkat");
        }

        // console.log(
        //     `Menghitung jarak pulang dari ${JSON.stringify(
        //         akhirDestiansi
        //     )} ke ${JSON.stringify(latlotTujuan)}`
        // );
        await getUangTol(akhirDestiansi, AwalDesti, "pulang");

        console.log(`Total Semua: ${JSON.stringify(data)}`);
        console.log(`Total Jarak Berangkat: ${TotalJarakBerangkat} meters`);
        console.log(`Total Jarak Pulang: ${TotalJarakPulang} meters`);
        console.log(`Total Jarak: ${TotalJarakBerangkat + TotalJarakPulang} meters`);
        console.log(`Total Waktu Tempuh: ${TotalWaktuTempuh} seconds`);
        console.log(`Total Biaya Tol: ${TotalBiayaTol} IDR`);
    }

    async function getUangTol(tujuan, destinasinya, perjalanan) {
        const body = {
            origins: [
                {
                    waypoint: {
                        location: {
                            latLng: {
                                latitude: tujuan.latitude,
                                longitude: tujuan.longitude,
                            },
                        },
                    },
                    routeModifiers: {
                        vehicleInfo: {
                            emissionType: "GASOLINE",
                        },
                        tollPasses: ["ID_E_TOLL"],
                    },
                },
            ],
            destinations: [
                {
                    waypoint: {
                        location: {
                            latLng: {
                                latitude: destinasinya.latitude,
                                longitude: destinasinya.longitude,
                            },
                        },
                    },
                },
            ],
            travelMode: "DRIVE",
            extraComputations: ["TOLLS"],
        };

        try {
            const response = await axios.post(
                `https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix`,
                body,
                {
                    headers: {
                        "X-Goog-FieldMask":
                            "originIndex,destinationIndex,travel_advisory.tollInfo,duration,distanceMeters,status",
                        "X-Goog-Api-Key": "AIzaSyCMl-ppZQiP5YTKGQanpSub0oghNck7w_M",
                        "Content-Type": "application/json",
                    },
                }
            );

            const result = response.data[0];
            let responseSemua = {
                // data2: result,
                Jarak: result.distanceMeters,
                WaktuTempuh: parseInt(result.duration),
                Tol: result.travelAdvisory?.tollInfo?.estimatedPrice
                    .map((i) => parseInt(i.units))
                    .reduce((acc, curr) => acc + curr, 0)
                    ? result.travelAdvisory.tollInfo.estimatedPrice
                          .map((i) => parseInt(i.units))
                          .reduce((acc, curr) => acc + curr, 0)
                    : 0,
            };

            if (perjalanan === "berangkat") {
                TotalJarakBerangkat += responseSemua.Jarak;
            } else {
                TotalJarakPulang += responseSemua.Jarak;
            }
            (totalJarakSemua =
                responseSemua.TotalJarakBerangkat + responseSemua.TotalJarakPulang),
                (TotalWaktuTempuh += responseSemua.WaktuTempuh);
            TotalBiayaTol = responseSemua.Tol;

            data.push({ ...responseSemua, Perjalanan: perjalanan });
        } catch (error) {
            console.log(`Error: `, error.response?.data?.error?.message || error.message);
        }
    }

    await tembakAPi();

    if (totalSemua != []) {
        const mapDataSemua = data;
        const totalJarak = mapDataSemua.reduce((accumulator, current) => {
            // Check if the current object has a "Jarak" key
            if (current.Jarak) {
                return accumulator + current.Jarak;
            }
            return accumulator;
        }, 0);
        const totalDurataionSeccond = mapDataSemua.reduce(
            (accumulator, current) => accumulator + current.WaktuTempuh,
            0
        );
        const waktuDetiktotal = parseInt(totalDurataionSeccond);
        const jamtotal = Math.floor(waktuDetiktotal / 3600);
        const sisaDetiktotal = waktuDetiktotal % 3600;
        const menittotal = Math.floor(sisaDetiktotal / 60);

        const hitungTotalTol = (data, jenisPerjalanan) => {
            const tol = data
                .filter((item) => item.Perjalanan === jenisPerjalanan)
                .reduce((total, item) => total + item.Tol, 0);
            return tol;
        };
        const hitungJarak = (data, jenisPerjalanan) => {
            const Jarak = data
                .filter((item) => item.Perjalanan === jenisPerjalanan)
                .reduce((total, item) => total + item.Jarak, 0);
            return Jarak;
        };
        const jarakBer = hitungJarak(data, "berangkat");
        const jarakPul = hitungJarak(data, "pulang");
        const tolBerangkat = hitungTotalTol(data, "berangkat");
        const tolPulang = hitungTotalTol(data, "pulang");
        const totalTol = mapDataSemua.reduce(
            (accumulator, current) => accumulator + current.Tol,
            0
        );
        res.json({
            data,
            totalJarak: Math.round(Number(totalJarak) / 1000),
            berangkatJarak: Math.round(Number(jarakBer) / 1000),
            pulangJarak: Math.round(Number(jarakPul) / 1000),
            totalWaktu: jamtotal + " jam " + menittotal + " menit",
            tolBerangkat: tolBerangkat,
            tolPulang: tolPulang,
            totalbiayaTol: totalTol,
            // data2: mapDataSemua
        });
    } else {
        console.error("Error fetching data from Google Maps API:", error);
        res.status(500).send("Error fetching data from Google Maps API");
    }

    // res.json({
    //     dataJarak,
    //     totalSemua,
    //     // dataBaru:tot
    //     // TotalJarakPulang,
    //     // TotalWaktuTempuh,
    //     // totalJarakSemua
    //     // TotalBiayaTol,
    //     // datawaktu: durationBerangkat
    // });
};

// exports.findSjReceive = async (req, res) => {
//     try {
//         models.m_sm.belongsTo(models.m_pengadaan_detail, { targetKey: 'id_mpd', foreignKey: 'id_mpd' });
//         models.m_pengadaan_detail.belongsTo(models.m_pengadaan, { targetKey: 'id_mp', foreignKey: 'id_mp' });

//         const getUser = await models.users.findOne(
//             {
//                 where: {
//                     id: req.user.id
//                 }
//             }
//         )
//         if (getUser) {
//             const findSJ = await models.m_sm.findOne(
//                 {
//                     where: {
//                         msm: req.query.msm
//                     },
//                     include: [
//                         {
//                             model: models.m_pengadaan_detail,
//                             include: [
//                                 {
//                                     model: models.m_pengadaan
//                                 }
//                             ]
//                         }
//                     ]
//                 }
//             )
//             if (findSJ) {
//                 const getReceive = await models.m_sm_receive.findOne(
//                     {
//                         where: {
//                             id_msm: findSJ.id_msm
//                         }
//                     }
//                 )
//                 if (getReceive === null) {
//                     const getFaktur = await models.m_pengadaan_race.findAll(
//                         {
//                             where: {
//                                 referensi_1: findSJ.m_pengadaan_detail.m_pengadaan.memo
//                             }
//                         }
//                     )
//                     const getDriver = await models.m_driver.findOne(
//                         {
//                             where: {
//                                 id: findSJ.id_driver
//                             }
//                         }
//                     )
//                     const getKendaraan = await models.kendaraan.findOne(
//                         {
//                             where: {
//                                 id: findSJ.id_unit
//                             }
//                         }
//                     )
//                     output = {
//                         status: {
//                             code: 200,
//                             message: 'SJ belum di receive'
//                         },
//                         // data: getReceive,
//                         id_msm: findSJ.id_msm,
//                         Sj: findSJ.msm,
//                         tanggal: findSJ.tgl_muat,
//                         alamat: findSJ.m_pengadaan_detail.m_pengadaan.alamat_invoice,
//                         driver: getDriver.nama,
//                         kendaraan: getKendaraan.jenis_kendaraan,
//                         no_polisi: getKendaraan.no_polisi,
//                         pelanggan: getFaktur.map((i) => i.pic_penerima)[0],
//                         sjErl: findSJ.m_pengadaan_detail.m_pengadaan.memo,
//                         fakturErl: getFaktur.map((i) => i.referensi).join(','),
//                         totalfakturErl: getFaktur.map((i) => i.referensi).length,
//                         koli: findSJ.koli,
//                         qty: findSJ.qty,
//                         ikat: findSJ.ikat

//                     }

//                 }
//                 else {
//                     output = {
//                         status: {
//                             code: 402,
//                             message: 'SJ sudah di receive'
//                         },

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
exports.findSjReceive = async (req, res) => {
    try {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const findSJ = await models.m_sm.findOne({
                where: {
                    [Op.or]: [
                        { "$m_pengadaan_detail.m_pengadaan.msp$": req.query.msm },
                        { msm: req.query.msm },
                    ],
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
            if (findSJ) {
                const getReceive = await models.m_sm_receive.findOne({
                    where: {
                        id_msm: findSJ.id_msm,
                    },
                });
                if (getReceive === null) {
                    const getFaktur = await models.m_pengadaan_race.findAll({
                        where: {
                            referensi_1: findSJ.m_pengadaan_detail.m_pengadaan.memo,
                        },
                    });
                    const getDriver = await models.m_driver.findOne({
                        where: {
                            id: findSJ.id_driver,
                        },
                    });
                    const getKendaraan = await models.kendaraan.findOne({
                        where: {
                            id: findSJ.id_unit,
                        },
                    });
                    output = {
                        status: {
                            code: 200,
                            message: "SJ belum di receive",
                        },
                        // data: getReceive,
                        id_msm: findSJ.id_msm,
                        Sj: findSJ.msm,
                        tanggal: findSJ.tgl_muat,
                        alamat: findSJ.m_pengadaan_detail.m_pengadaan.alamat_invoice,
                        driver: getDriver.nama,
                        kendaraan: getKendaraan.jenis_kendaraan,
                        no_polisi: getKendaraan.no_polisi,
                        pelanggan: getFaktur.map((i) => i.pic_penerima)[0],
                        sjErl: findSJ.m_pengadaan_detail.m_pengadaan.memo,
                        fakturErl: getFaktur.map((i) => i.referensi).join(","),
                        totalfakturErl: getFaktur.map((i) => i.referensi).length,
                        koli: findSJ.koli,
                        qty: findSJ.qty,
                        ikat: findSJ.ikat,
                    };
                } else {
                    output = {
                        status: {
                            code: 402,
                            message: "SJ sudah di receive",
                        },
                    };
                }
            } else {
                output = {
                    status: {
                        code: 402,
                        message: "SJ Belum di mapping",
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

exports.receiveSJ = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const insertData = await models.m_sm_receive.create({
                id_msm: req.body.id_msm,
                divisi: "operasional",
                id_user: req.user.id,
                checklist: "surat_jalan_asli",
                no_invoice_vendor: "",
                status: "receive",
                date_added: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                memo: "",
                kepada: null,
                diserahkan: null,
                diserahkan_group: null,
                tolak_user: null,
                tolak_tgl: null,
            });
            if (insertData) {
                output = {
                    status: {
                        code: 200,
                        message: "berhasil receive SJ",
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

exports.testingData = async (req, res) => {
    try {
        const getCode = await models.m_pengadaan.findOne({
            order: [["msp", "desc"]],
            where: {
                msp: {
                    [Op.like]: `%${21}-SO-%`,
                },
            },
        });
        if (getCode) {
            output = {
                status: {
                    code: 200,
                    message: "berhasil receive SJ",
                },
                data: getCode.msp,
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

exports.getDetailUj = async (req, res) => {
    try {
        models.m_sm.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        models.m_sm.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_driver",
        });
        models.m_pengadaan_detail.belongsTo(models.alamat, {
            targetKey: "id",
            foreignKey: "id_albongkar",
        });
        models.m_pengadaan_detail.belongsTo(models.m_pengadaan, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        // models.m_pengadaan_detail.belongsTo(models.kendaraan, { targetKey: 'id', foreignKey: 'id_unit', as: 'unit' });
        models.kendaraan.belongsTo(models.kendaraan_jenis_race, {
            targetKey: "id_kendaraan_jenis",
            foreignKey: "id_kendaraan_jenis",
        });

        // if (!models.m_pengadaan_detail.associations.muat) {
        //     models.m_pengadaan_detail.belongsTo(models.alamat, { targetKey: 'id', foreignKey: 'id_almuat', as: 'muat' });
        // }
        //kota bongkar
        if (!models.m_pengadaan_detail.associations.bongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "bongkar",
            });
        }
        if (!models.m_pengadaan_detail.associations.unit) {
            models.m_pengadaan_detail.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit",
            });
        }

        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const ids = req.query.ids.split(",").map((id) => parseInt(id, 10));
            const getData = await models.m_sm.findAll({
                attributes: ["id_msm", "msm", "id_driver"],
                where: {
                    id_msm: ids,
                },
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        include: [
                            {
                                model: models.kendaraan,
                                as: "unit",
                                include: [
                                    {
                                        model: models.kendaraan_jenis_race,
                                    },
                                ],
                            },

                            {
                                model: models.alamat,
                                as: "bongkar",
                                attributes: ["id", "pic", "lon", "lat"],
                            },
                            {
                                model: models.m_pengadaan,
                                attributes: ["id_mp", "alamat_invoice"],
                            },
                        ],
                    },
                    {
                        model: models.m_driver,
                        attributes: ["id", "nama", "rekening_norek"],
                    },
                ],
            });

            if (getData) {
                let latMuat;
                let lonMuat;

                const alamatInvoice = getData.map(
                    (i) => i.m_pengadaan_detail.m_pengadaan.alamat_invoice
                )[0];
                let config2 = {
                    method: "get",
                    maxBodyLength: Infinity,
                    url: `https://stagingapi.eurekalogistics.co.id/monitoring/get-latlong?address=${alamatInvoice}`,
                    headers: {},
                };
                if (config2) {
                    const response2 = await axios.request(config2);
                    const makeJsonData2 = JSON.stringify(response2.data);
                    const resutlData2 = JSON.parse(makeJsonData2);
                    const bongkarDataAlamat = resutlData2.results;

                    latMuat =
                        resutlData2.status === "REQUEST_DENIED"
                            ? 0
                            : bongkarDataAlamat[0].geometry.location.lat;
                    lonMuat =
                        resutlData2.status === "REQUEST_DENIED"
                            ? 0
                            : bongkarDataAlamat[0].geometry.location.lng;
                } else {
                    latMuat = -2.9752373;
                    lonMuat = 104.7256797;
                }

                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    data: {
                        idDriver: getData.map((i) => i.m_driver.id)[0],
                        driver: getData.map((i) => i.m_driver.nama)[0],
                        driverRek: getData.map((i) => i.m_driver.rekening_norek)[0],
                        latMuat: latMuat,
                        lonMuat: lonMuat,
                        jenisKendaraan: getData.map(
                            (i) => i.m_pengadaan_detail.kendaraan
                        )[0],
                        bbm: getData.map(
                            (i) => i.m_pengadaan_detail.unit.kendaraan_jenis_race.bbm
                        )[0],
                        rep: [],
                        order: getData.map((i) => {
                            return {
                                idMsm: i.id_msm,
                                idMpd: i.m_pengadaan_detail.id_mpd,
                                sm: i.msm,
                                tujuan: i.m_pengadaan_detail.bongkar.pic,
                                lon: i.m_pengadaan_detail.bongkar.lon,
                                lat: i.m_pengadaan_detail.bongkar.lat,
                            };
                        }),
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

//-------------------------------- Retur Order -----------------------------------------------------------//

exports.getSelectRo = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            var caabangRace;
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
            //     case "Race Malang":
            //         caabangRace = 'MLG';
            //         break;
            //     case "Race Makassar":
            //         caabangRace = 'SLW';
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
            //         caabangRace = "CRB";
            //         break;
            //     case "Race Palembang":
            //         caabangRace = ["SBS","PLM"];
            //         break;
            //     case "Race Pontianak":
            //         caabangRace = "PTK";
            //         break;

            //     default:
            //         caabangRace = ''; // Set a default value or handle it according to your requirements
            // }

            const getSekolah = await models.m_pengadaan_race.findAll({
                where: {
                    // ...req.query.cabang ? {
                    cabangid:
                        req.query.cabang == "JKTD" || req.query.cabang == "DKID"
                            ? ["JKTD", "DKID"]
                            : req.query.cabang == "JKTR" || req.query.cabang == "DKIR"
                            ? ["JKTR", "DKIR"]
                            : req.query.cabang,
                    // } : {},
                },
                group: [["kode_penerima"]],
            });

            const getAlamatBongkar = await models.alamat.findOne({
                where: {
                    kode_provinsi: req.query.cabang,
                },
            });
            if (getSekolah) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data",
                    },
                    sekolah: getSekolah.map((i) => {
                        // const getAlamatBongkar = await models.alamat.findOne(
                        //     {
                        //         where: {
                        //             kode_provinsi: i.cabangid
                        //         }
                        //     }
                        // )
                        return {
                            sekolah: i.penerima,
                            alamat: i.alamat,
                            kecamatan: i.kecamatan,
                            kota: i.kota,
                            cabang: i.cabangid,
                            sales: i.pic_divisi,

                            // alamatBongkar:get

                            // detailAlamat: getAlamatBongkar
                            alamatBongkar: {
                                id: getAlamatBongkar.id,
                                nama: getAlamatBongkar.nama,
                                alamat: getAlamatBongkar.alamat,
                            },
                        };
                    }),
                    // length: getSekolah.length
                    // data: getDataInvoice,
                    // alamatBongkar: getAlamatBongkar.map((i) => {
                    //     return {
                    //         id: i.id,
                    //         nama: i.pic,
                    //         alamat: i.alamat
                    //     }
                    // }),
                    // length: getAlamatBongkar.length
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

exports.createRetur = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            // const statusRetur = await models.m_pengadaan_race.findOne(
            //     {
            //         where: {
            //             referensi: req.body.memo
            //         }
            //     }
            // )
            // if (statusRetur.status_sp != 0) {
            // const getDataInvoice = await models.m_pengadaan_race.findOne(
            //     {
            //         where: {
            //             referensi: req.body.memo
            //         }
            //     }
            // )
            // const getAlamatInvoice = await models.alamat.findOne(
            //     {
            //         where: {
            //             pic: getDataInvoice.penerima
            //         }
            //     }
            // )

            const getPerusahaan = await models.m_bu.findOne({
                where: {
                    id_bu: getUser.id_bu,
                },
            });

            const getCode = await models.m_pengadaan.findOne({
                where: {
                    msp: {
                        [Op.like]: `%${getPerusahaan.id_bu}-RO-%`,
                    },
                },
                order: [["msp", "desc"]],
                lock: true, // Lock
            });

            const dateNow = core.moment(Date.now()).format("YY");

            const kodeCabang = getUser.kode_cabang;

            if (getCode !== null) {
                const getCodeSp = Number(getCode.msp.substring(9, 16));
                const spCode = getCodeSp + 1;

                const getcharacterNumberSp = spCode.toString();

                const getDateSp = getCode.msp.substring(6, 8);

                if (dateNow === getDateSp) {
                    var zeroCodeSp;

                    if (getcharacterNumberSp.length == 1) {
                        var zeroCodeSp = "00000";
                    } else if (getcharacterNumberSp.length == 2) {
                        var zeroCodeSp = "0000";
                    } else if (getcharacterNumberSp.length == 3) {
                        var zeroCodeSp = "000";
                    } else if (getcharacterNumberSp.length == 4) {
                        var zeroCodeSp = "00";
                    } else if (getcharacterNumberSp.length == 5) {
                        var zeroCodeSp = "0";
                    } else if (getcharacterNumberSp.length == 6) {
                        var zeroCodeSp = "";
                    }

                    const createSP = await models.m_pengadaan.create({
                        id_admin: req.user.id,
                        mp_ref: req.body.cabang,
                        ph: req.body.sales,
                        msp:
                            getPerusahaan.id_bu +
                            "-RO-" +
                            dateNow +
                            "-" +
                            zeroCodeSp +
                            spCode,
                        mspk: "",
                        memo: req.body.memo,
                        id_sales: 217,
                        id_gl: "M2001",
                        id_asm: "M2001",
                        id_mgr: "M2001",
                        id_kacab: "K1001",
                        id_amd: "D1001",
                        id_customer: 1,
                        alamat_invoice: req.body.alamatinvoice,
                        top: "",
                        leadtime: "",
                        do: "-",
                        service: "Retail",
                        jenis_barang: "Buku",
                        packing: 1,
                        asuransi: "Y",
                        asuransi_fee: 0,
                        armada: "",
                        transit: "",
                        mitra: "",
                        via: "",
                        kendaraan: "",
                        kendaraan_mitra: "",
                        total_keseluruhan: 0,
                        spk_date: 0,
                        is_tarif_multidrop: 0,
                        foto: "",
                        tgl_pickup: core
                            .moment(req.body.tgl_pickup)
                            .format("YYYY-MM-DD HH:mm:ss"),
                        tgl_estimasi_tiba: 0,
                        tgl_bongkar: core
                            .moment(req.body.tgl_bongkar)
                            .format("YYYY-MM-DD HH:mm:ss"),
                        waktu_muat: core.moment(req.body.tgl_pickup).format("HH:mm:ss"),
                        tgl_update: Date.now(),
                        tgl_order: Date.now(),
                    });
                    if (createSP) {
                        const createStatusOrder = await models.m_status_order.create({
                            id_mp: createSP.id_mp,
                            customer: req.body.id_customer,
                            act_customer: "Y",
                            tgl_act_1: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            sales: req.user.id,
                            act_sales: "Y",
                            tgl_act_2: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            akunting: 25,
                            act_akunting: "Y",
                            tgl_act_3: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            operasional: 0,
                            kendaraan_operasional: "N",
                            tgl_act_4: 0,
                            purchasing: 0,
                            tgl_act_5: 0,
                            tgl_update: 0,
                        });

                        const createPengadaanApprove = await models.m_pengadaan_approve.create(
                            {
                                id_mp: createSP.id_mp,
                                // 'customer': req.body.id_customer,
                                apv_sales: "Y",
                                tgl_apv_sales: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                sales: req.user.id,
                                apv_ops: "N",
                                tgl_apv_ops: 0,
                                operasional: 0,
                                akunting: 0,
                                apv_akunting: "Y",
                                tgl_apv_akt: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                tgl_apv_purch: 0,
                                purchasing: 0,
                                apv_purch: "N",
                                tgl_update: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                            }
                        );

                        const updStatMsg = await models.m_chat.create({
                            id_mp: createSP.id_mp,
                            user: req.user.id,
                            ph: "",
                            tgl_chat: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            chat: req.user.fullname + " membuat SP",
                            baca: "0",
                        });

                        if (createStatusOrder && createPengadaanApprove && updStatMsg) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "Success create SP",
                                },
                                noSP: createSP.msp,
                                noPH: createSP.ph,
                                idmp: createSP.id_mp,
                            };
                        }
                    }
                } else {
                    const createSP = await models.m_pengadaan.create({
                        id_admin: req.user.id,
                        mp_ref: req.body.cabang,
                        ph: req.body.sales,
                        msp: getPerusahaan.id_bu + "-RO-" + dateNow + "-" + "000001",
                        mspk: "",
                        memo: req.body.memo,
                        id_sales: 217,
                        id_gl: "M2001",
                        id_asm: "M2001",
                        id_mgr: "M2001",
                        id_kacab: "K1001",
                        id_amd: "D1001",
                        id_customer: 1,
                        alamat_invoice: req.body.alamatinvoice,
                        top: "",
                        leadtime: "",
                        do: "-",
                        service: "Retail",
                        jenis_barang: "Buku",
                        packing: 1,
                        asuransi: "Y",
                        asuransi_fee: 0,
                        armada: "",
                        transit: "",
                        mitra: "",
                        via: "",
                        kendaraan: "",
                        kendaraan_mitra: "",
                        total_keseluruhan: 0,
                        spk_date: 0,
                        is_tarif_multidrop: 0,
                        foto: "",
                        tgl_pickup: core
                            .moment(req.body.tgl_pickup)
                            .format("YYYY-MM-DD HH:mm:ss"),
                        tgl_estimasi_tiba: 0,
                        tgl_bongkar: core
                            .moment(req.body.tgl_bongkar)
                            .format("YYYY-MM-DD HH:mm:ss"),
                        waktu_muat: core.moment(req.body.tgl_pickup).format("HH:mm:ss"),
                        tgl_update: Date.now(),
                        tgl_order: Date.now(),
                    });
                    if (createSP) {
                        const createStatusOrder = await models.m_status_order.create({
                            id_mp: createSP.id_mp,
                            customer: req.body.id_customer,
                            act_customer: "Y",
                            tgl_act_1: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            sales: req.user.id,
                            act_sales: "Y",
                            tgl_act_2: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            akunting: 25,
                            act_akunting: "Y",
                            tgl_act_3: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            operasional: 0,
                            kendaraan_operasional: "N",
                            tgl_act_4: 0,
                            purchasing: 0,
                            tgl_act_5: 0,
                            tgl_update: 0,
                        });

                        const createPengadaanApprove = await models.m_pengadaan_approve.create(
                            {
                                id_mp: createSP.id_mp,
                                // 'customer': req.body.id_customer,
                                apv_sales: "Y",
                                tgl_apv_sales: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                sales: req.user.id,
                                apv_ops: "N",
                                tgl_apv_ops: 0,
                                operasional: 0,
                                akunting: 0,
                                apv_akunting: "Y",
                                tgl_apv_akt: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                                tgl_apv_purch: 0,
                                purchasing: 0,
                                apv_purch: "N",
                                tgl_update: core
                                    .moment(Date.now())
                                    .format("YYYY-MM-DD HH:mm:ss"),
                            }
                        );

                        const updStatMsg = await models.m_chat.create({
                            id_mp: createSP.id_mp,
                            user: req.user.id,
                            ph: "",
                            tgl_chat: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            chat: req.user.fullname + " membuat SP",
                            baca: "0",
                        });

                        if (createStatusOrder && createPengadaanApprove && updStatMsg) {
                            output = {
                                status: {
                                    code: 200,
                                    message: "Success create SP",
                                },
                                noSP: createSP.msp,
                                noPH: createSP.ph,
                                idmp: createSP.id_mp,
                            };
                        }
                    }
                }
            } else {
                const createSP = await models.m_pengadaan.create({
                    id_admin: req.user.id,
                    mp_ref: req.body.cabang,
                    ph: req.body.sales,
                    msp: getPerusahaan.id_bu + "-RO-" + dateNow + "-" + "000001",
                    mspk: "",
                    memo: req.body.memo,
                    id_sales: 217,
                    id_gl: "M2001",
                    id_asm: "M2001",
                    id_mgr: "M2001",
                    id_kacab: "K1001",
                    id_amd: "D1001",
                    id_customer: 1,
                    alamat_invoice: getAlamatInvoice.alamat,
                    top: "",
                    leadtime: "",
                    do: "-",
                    service: "Retail",
                    jenis_barang: "Buku",
                    packing: 1,
                    asuransi: "Y",
                    asuransi_fee: 0,
                    armada: "",
                    transit: "",
                    mitra: "",
                    via: "",
                    kendaraan: "",
                    kendaraan_mitra: "",
                    total_keseluruhan: 0,
                    spk_date: 0,
                    is_tarif_multidrop: 0,
                    foto: "",
                    tgl_pickup: core
                        .moment(req.body.tgl_pickup)
                        .format("YYYY-MM-DD HH:mm:ss"),
                    tgl_estimasi_tiba: 0,
                    tgl_bongkar: core
                        .moment(req.body.tgl_bongkar)
                        .format("YYYY-MM-DD HH:mm:ss"),
                    waktu_muat: core.moment(req.body.tgl_pickup).format("HH:mm:ss"),
                    tgl_update: Date.now(),
                    tgl_order: Date.now(),
                });
                if (createSP) {
                    const createStatusOrder = await models.m_status_order.create({
                        id_mp: createSP.id_mp,
                        customer: req.body.id_customer,
                        act_customer: "Y",
                        tgl_act_1: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        sales: req.user.id,
                        act_sales: "Y",
                        tgl_act_2: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        akunting: 25,
                        act_akunting: "Y",
                        tgl_act_3: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        operasional: 0,
                        kendaraan_operasional: "N",
                        tgl_act_4: 0,
                        purchasing: 0,
                        tgl_act_5: 0,
                        tgl_update: 0,
                    });

                    const createPengadaanApprove = await models.m_pengadaan_approve.create(
                        {
                            id_mp: createSP.id_mp,
                            // 'customer': req.body.id_customer,
                            apv_sales: "Y",
                            tgl_apv_sales: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            sales: req.user.id,
                            apv_ops: "N",
                            tgl_apv_ops: 0,
                            operasional: 0,
                            akunting: 0,
                            apv_akunting: "Y",
                            tgl_apv_akt: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                            tgl_apv_purch: 0,
                            purchasing: 0,
                            apv_purch: "N",
                            tgl_update: core
                                .moment(Date.now())
                                .format("YYYY-MM-DD HH:mm:ss"),
                        }
                    );

                    const updStatMsg = await models.m_chat.create({
                        id_mp: createSP.id_mp,
                        user: req.user.id,
                        ph: "",
                        tgl_chat: core.moment(Date.now()).format("YYYY-MM-DD HH:mm:ss"),
                        chat: req.user.fullname + " membuat SP",
                        baca: "0",
                    });

                    if (createStatusOrder && createPengadaanApprove && updStatMsg) {
                        output = {
                            status: {
                                code: 200,
                                message: "Success create SP",
                            },
                            noSP: createSP?.msp,
                            noPH: createSP.ph,
                            idmp: createSP.id_mp,
                        };
                    }
                }
            }
        } else {
            output = {
                status: {
                    code: 500,
                    message: "No Faktur Erlangga ini belum dibuat SP",
                },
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

// exports.createReturDetail = async (req, res) => {
//     try {
//         // function formatAddress(address) {
//         //     // Hapus enter (newline) dan gabungkan setiap baris menjadi satu string
//         //     let formattedAddress = address.replace(/\n/g, ' ').replace(/\r/g, '');

//         //     // Hapus spasi berlebih di awal dan akhir string, serta di antara kata-kata
//         //     formattedAddress = formattedAddress.replace(/\s\s+/g, ' ').trim();

//         //     formattedAddress = formattedAddress.toLowerCase();

//         //     return formattedAddress;
//         // }
//         const getUser = await models.users.findOne({
//             where: {
//                 id: req.user.id,
//             },
//         });
//         if (getUser) {
//             const getData = await models.m_pengadaan.findOne({
//                 where: {
//                     id_mp: req.body.idmp,
//                 },
//             });

//             if (getData) {
//                 // const getAlamatRace = await models.m_pengadaan_race.findOne(
//                 //     {
//                 //         where: {
//                 //             referensi: getData.memo,
//                 //             // pic_penerima: req.body.sekolah

//                 //         }
//                 //     }
//                 // )

//                 // console.log(getAlamatRace)

//                 const getAlamat = await models.alamat.findOne({
//                     where: {
//                         pic: req.body.sekolah,
//                         kecamatan: req.body.kecamatan,
//                         kota: req.body.kota,
//                     },
//                 });

//                 const createDetail = await models.m_pengadaan_detail.create({
//                     id_mp: getData.id_mp,
//                     ph: "",
//                     no_sj: "",
//                     do: "",
//                     via: "darat",
//                     shipment: 0,
//                     id_unit: 0,
//                     id_supir: 0,
//                     kendaraan: "",
//                     id_mitra: 0,
//                     kendaraan_mitra: "",
//                     id_almuat: getAlamat.id,
//                     id_albongkar: req.body.bongkarId,
//                     id_kota_muat: 0,
//                     id_kota_bongkar: 0,
//                     nama_barang: "BUKU",
//                     tgl_dropoff: core.moment(Date.now()).format("YYYY-MM-DD"),
//                     waktu_dropoff: "0000:00:00",
//                     berat: req.body.berat,
//                     qty: req.body.qty,
//                     koli: req.body.koli,
//                     volume: 0,
//                     harga_net: 0,
//                     diskon: 0,
//                     harga_type: "",
//                     harga: 0,
//                     total: 0,
//                     harga_muat: 0,
//                     harga_bongkar: 0,
//                     biaya_overtonase: 0,
//                     biaya_multimuat: 0,
//                     biaya_multidrop: 0,
//                     biaya_mel: 0,
//                     biaya_tambahan: 0,
//                     biaya_lain: 0,
//                     // 'biaya_jalan': req.body.biaya_jalan,
//                     max_tonase: 0,
//                     harga_selanjutnya: 0,
//                     id_price_customer: 0,
//                     km: 0,
//                     ikat: req.body.ikat,
//                     diskon: 0,
//                     durasi_lelang: "00:00:00",
//                     harga_lelang: 0,
//                     status: 0,
//                     tgl_update: Date.now(),
//                     tgl_lelang: 0,
//                     end_lelang: 0,
//                 });
//                 if (createDetail) {
//                     output = {
//                         status: {
//                             code: 200,
//                             message: "succes create detailSP",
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

exports.createReturDetail = async (req, res) => {
    let output = {}; // Added to define output variable
    try {
        // function formatAddress(address) {
        //     // Hapus enter (newline) dan gabungkan setiap baris menjadi satu string
        //     let formattedAddress = address.replace(/\n/g, ' ').replace(/\r/g, '');

        //     // Hapus spasi berlebih di awal dan akhir string, serta di antara kata-kata
        //     formattedAddress = formattedAddress.replace(/\s\s+/g, ' ').trim();

        //     formattedAddress = formattedAddress.toLowerCase();

        //     return formattedAddress;
        // }
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (!getUser) {
            throw new Error('User not found');
        }

        const getData = await models.m_pengadaan.findOne({
            where: {
                id_mp: req.body.idmp,
            },
        });

        if (!getData) {
            throw new Error('Pengadaan data not found');
        }

        // const getAlamatRace = await models.m_pengadaan_race.findOne(
        //     {
        //         where: {
        //             referensi: getData.memo,
        //             // pic_penerima: req.body.sekolah

        //         }
        //     }
        // )

        // console.log(getAlamatRace)

        const getAlamat = await models.alamat.findOne({
            where: {
                pic: req.body.sekolah,
                kecamatan: req.body.kecamatan,
                kota: req.body.kota,
            },
        });

        if (!getAlamat) {
            throw new Error('Alamat not found');
        }

        const createDetail = await models.m_pengadaan_detail.create({
            id_mp: getData.id_mp,
            ph: "",
            no_sj: "",
            do: "",
            via: "darat",
            shipment: 0,
            id_unit: 0,
            id_supir: 0,
            kendaraan: "",
            id_mitra: 0,
            kendaraan_mitra: "",
            id_almuat: getAlamat.id,
            id_albongkar: req.body.bongkarId,
            id_kota_muat: 0,
            id_kota_bongkar: 0,
            nama_barang: "BUKU",
            tgl_dropoff: core.moment(Date.now()).format("YYYY-MM-DD"),
            waktu_dropoff: "0000:00:00",
            berat: req.body.berat,
            qty: req.body.qty,
            koli: req.body.koli,
            volume: 0,
            harga_net: 0,
            diskon: 0,
            harga_type: "",
            harga: 0,
            total: 0,
            harga_muat: 0,
            harga_bongkar: 0,
            biaya_overtonase: 0,
            biaya_multimuat: 0,
            biaya_multidrop: 0,
            biaya_mel: 0,
            biaya_tambahan: 0,
            biaya_lain: 0,
            // 'biaya_jalan': req.body.biaya_jalan,
            max_tonase: 0,
            harga_selanjutnya: 0,
            id_price_customer: 0,
            km: 0,
            ikat: req.body.ikat,
            diskon: 0,
            durasi_lelang: "00:00:00",
            harga_lelang: 0,
            status: 0,
            tgl_update: Date.now(),
            tgl_lelang: 0,
            end_lelang: 0,
        });

        if (createDetail) {
            output = {
                status: {
                    code: 200,
                    message: "succes create detailSP",
                },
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

exports.getListRo = async (req, res) => {
    try {
        models.m_pengadaan.belongsTo(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        // models.m_pengadaan_detail.belongsTo(models.alamat, { targetKey: 'id', foreignKey: 'id_albongkar' });
        if (!models.m_pengadaan_detail.associations.alamatMuat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_almuat",
                as: "alamatMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.alamatBongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "alamatBongkar",
            });
        }

        const { limit, offset } = core.getPagination(
            Number(req.query.limit),
            Number(req.query.page)
        );

        const getUser = await models.users.findOne({
            where: { id: req.user.id },
        });

        if (getUser) {
            let caabangRace;
            switch (req.user.buBrench) {
                case "Race Jakarta":
                    caabangRace = [
                        "JKT",
                        "DKID",
                        "JKT2",
                        "DKIR",
                        "BKS",
                        "JKT5",
                        "BNT",
                        "BGR",
                        "JKTR",
                        "JKTD",
                        "BES",
                    ];
                    break;
                case "Race Yogyakarta":
                    caabangRace = ["YGY","JOG"];
                    break;
                case "Race Surabaya":
                    caabangRace = ["SBY", "SBY1", "SBY2","SUB"];
                    break;
                case "Race Semarang":
                    caabangRace = ["SMG", "SMG2"];
                    break;
                case "Race Pekanbaru":
                    caabangRace = ["PKB","PKU"];
                    break;
                case "Race Medan":
                    caabangRace = ["MDN", "MDN1", "MDN2","SNT"];
                    break;
                case "Race Malang":
                    caabangRace = "MLG";
                    break;
                case "Race Makassar":
                    caabangRace = ["SLW","MKS"];
                    break;
                case "Race Madiun":
                    caabangRace = "MDU";
                    break;
                case "Race Bandung":
                    caabangRace = ["BDG", "BDG1", "BDG2"];
                    break;
                case "Race Bali":
                    caabangRace = "BLI";
                    break;
                case "Race Padang":
                    caabangRace = "PDG";
                    break;
                case "Race Aceh":
                    caabangRace = "NAD";
                    break;
                case "Race Lampung":
                    caabangRace = "LMP";
                    break;
                case "Race Samarinda":
                    caabangRace = "KLM";
                    break;
                case "Race Cirebon":
                    caabangRace = "CRB";
                    break;
                case "Race Palembang":
                    caabangRace = ["SBS","PLM"];
                    break;
                case "Race Pontianak":
                    caabangRace = "PTK";
                    break;
                 case "Race Surakarta":
                    caabangRace = "SKA";
                    break;
                case "Race Manado":
                    caabangRace = "MDO";
                    break;
                default:
                    caabangRace = ""; // Set a default value
            }

            const options = {
                limit: limit,
                offset: offset,
                group: [["msp"]],
                order: [["tgl_order", "desc"]],
                include: [
                    {
                        model: models.m_pengadaan_detail,
                        include: [
                            { model: models.alamat, as: "alamatMuat" },
                            { model: models.alamat, as: "alamatBongkar" },
                        ],
                    },
                ],
                where: {
                    msp: { [Op.like]: `%${"21-RO-"}%` },
                    id_customer: 1,
                    ...(req.query.keyword
                        ? {
                              [Op.or]: [{ msp: { [Op.like]: `%${req.query.keyword}%` } }],
                          }
                        : {}),
                    ...(req.query.startDate && req.query.endDate
                        ? {
                              tgl_order: {
                                  [Op.between]: [
                                      new Date(req.query.startDate).setHours(0, 0, 0, 0), // Set ke awal hari startDate
                                      new Date(req.query.endDate).setHours(
                                          23,
                                          59,
                                          59,
                                          999
                                      ), // Set ke akhir hari endDate
                                  ],
                              },
                          }
                        : {}),
                    [Op.and]: [
                        { mp_ref: { [Op.not]: null } },
                        req.query.cabang
                            ? { mp_ref: req.query.cabang }
                            : { mp_ref: caabangRace },
                    ],
                    ...(req.query.sekolahTujuan
                        ? {
                              "$m_pengadaan_detail.alamat.pic$": {
                                  [Op.like]: `%${req.query.sekolahTujuan}%`,
                              },
                          }
                        : {}),
                },
            };

            // Optimizing the use of findAndCountAll
            const { count, rows: getData } = await models.m_pengadaan.findAndCountAll(
                options
            );

            if (getData) {
                const currentPage = Number(req.query.page) || 1;
                const itemsPerPage = Number(req.query.limit) || 10;
                const startIndex = (currentPage - 1) * itemsPerPage + 1;

                // Retrieve all faktur data in one batch
                const memoList = getData.map((item) => item.memo);
                // const getFakturList = await models.m_pengadaan_race.findAll({
                //     where: { referensi: memoList }
                // });

                const result = await Promise.all(
                    getData.map(async (item, index) => {
                        // const getSekolah = await models.alamat.findOne(
                        //     {
                        //         where: {
                        //             id: item.alamatMuat.id_almuat
                        //         }
                        //     }
                        // )
                        // const faktur = getFakturList.filter(f => f.referensi === item.memo);

                        let destinationMuat;
                        switch (item.mp_ref) {
                            case "JKT":
                            case "JKTD":
                            case "JKT2":
                            case "JKTR":
                            case "BKS":
                            case "JKT5":
                            case "DKID":
                            case "DKIR":
                            case "BES":
                                destinationMuat = "Jakarta";
                                break;
                            case "SBY":
                            case "SBY1":
                            case "SBY2":
                            case "SUB":
                                destinationMuat = "Surabaya";
                                break;
                            case "SMG":
                            case "SMG2":
                                destinationMuat = "Semarang";
                                break;
                            case "BDG":
                            case "BDG1":
                            case "BDG2":
                                destinationMuat = "Bandung";
                                break;
                            case "MDN":
                            case "MDN1":
                            case "MDN2":
                                destinationMuat = "Medan";
                                break;
                            case "NAD":
                                destinationMuat = "Aceh";
                                break;
                            case "SLW":
                                destinationMuat = "Sulawesi";
                                break;
                            case "PKB":
                            case "PKU":
                                destinationMuat = "Pekanbaru";
                                break;
                            case "KLM":
                                destinationMuat = "Kalimantan";
                                break;
                            case "YGY":
                            case "JOG":
                                destinationMuat = "Yogyakarta";
                                break;
                            case "BLI":
                                destinationMuat = "Bali";
                                break;
                            case "PTK":
                                destinationMuat = "Pontianak";
                                break;
                            case "SKA":
                                destinationMuat = "Surakarta";
                                break;
                            case "MDO":
                                destinationMuat = "Manado";
                                break;
                            case "MDU":
                                destinationMuat = "Madiun";
                                break;
                            case "":
                                destinationMuat = "Jakarta";
                                break;
                            default:
                                destinationMuat = "Jakarta"; // Default value
                        }

                        let destinationBongkar =
                            item.m_pengadaan_detail?.alamatMuat?.kota;
                        const kendaraanDetail = item.m_pengadaan_detail || {};
                        const alamatDetail = kendaraanDetail.alamat || {};

                        return {
                            no: startIndex + index,
                            idMp: item.id_mp,
                            so: item.msp,
                            cabang: item.mp_ref,
                            sales: item.ph,
                            SjErlangga: item.memo,
                            ikat: kendaraanDetail.ikat || 0,
                            qty: kendaraanDetail.qty || 0,
                            koli: kendaraanDetail.koli || 0,
                            berat: kendaraanDetail.berat || 0,
                            // kecamatan: alamatDetail.kecamatan || "-",
                            kendaraan: kendaraanDetail.kendaraan || "-",
                            // sekolahtujuan: getSekolah.pic || "-",
                            kecamatan: item.m_pengadaan_detail?.alamatMuat?.kecamatan,
                            sekolahtujuan:
                                item.m_pengadaan_detail == null
                                    ? "-"
                                    : item.m_pengadaan_detail?.alamatMuat?.pic,
                            alamat: item.m_pengadaan_detail?.alamatMuat?.alamat,
                            tglSp: core.moment(item.tgl_order).format("YYYY-MM-DD"),
                            tglPickup: core.moment(item.tgl_pickup).format("YYYY-MM-DD"),
                            destination: destinationMuat + " - " + destinationBongkar,
                            // jumlahFaktur: faktur.length
                        };
                    })
                );

                output = {
                    status: { code: 200, message: "Success get Data" },
                    data: {
                        totalData: count.length, // Mengambil total data dari count yang sudah tersedia
                        totalPage: Math.ceil(count.length / limit), // Menghitung jumlah halaman berdasarkan total data
                        limit: limit,
                        currentPage: currentPage,
                        canLoadMore: Math.ceil(count / limit) > currentPage,
                        order: result,
                    },
                };
            }
        }
    } catch (error) {
        output = { status: { code: 500, message: error.message } };
    }

    const errorsFromMiddleware = await customErrorMiddleware(req);

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};
exports.getListRoDetail = async (req, res) => {
    try {
        models.m_pengadaan.hasMany(models.m_pengadaan_detail, {
            targetKey: "id_mp",
            foreignKey: "id_mp",
        });
        models.m_pengadaan_detail.belongsTo(models.m_driver, {
            targetKey: "id",
            foreignKey: "id_supir",
        });
        // models.m_pengadaan_detail.belongsTo(models.alamat, { targetKey: 'id', foreignKey: 'id_albongkar' });
        models.m_pengadaan_detail.belongsTo(models.m_sm, {
            targetKey: "id_mpd",
            foreignKey: "id_mpd",
        });
        if (!models.m_pengadaan_detail.associations.alamatMuat) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_almuat",
                as: "alamatMuat",
            });
        }
        if (!models.m_pengadaan_detail.associations.alamatBongkar) {
            models.m_pengadaan_detail.belongsTo(models.alamat, {
                targetKey: "id",
                foreignKey: "id_albongkar",
                as: "alamatBongkar",
            });
        }

        if (!models.m_pengadaan_detail.associations.unit) {
            models.m_pengadaan_detail.belongsTo(models.kendaraan, {
                targetKey: "id",
                foreignKey: "id_unit",
                as: "unit",
            });
        }

        const getPengadaan = await models.m_pengadaan.findAll({
            where: {
                id_mp: req.query.id_mp,
            },
            // include: [
            //     {
            //         model: models.m_pengadaan_detail,
            //         include: [
            //             {
            //                 model: models.m_driver
            //             },
            //             {
            //                 model: models.kendaraan,
            //                 as: 'unit',

            //             },
            //             {
            //                 model: models.alamat,
            //             },
            //             {
            //                 model: models.m_sm,
            //             }
            //         ]
            //     }
            // ]
        });
        if (getPengadaan) {
            output = {
                status: {
                    code: 200,
                    message: "Succes Get Data",
                },

                data: await Promise.all(
                    getPengadaan.map(async (i) => {
                        const getDetail = await models.m_pengadaan_detail.findAll({
                            where: {
                                id_mp: i.id_mp,
                            },
                            include: [
                                {
                                    model: models.m_driver,
                                },
                                {
                                    model: models.kendaraan,
                                    as: "unit",
                                },
                                {
                                    model: models.alamat,
                                    as: "alamatBongkar",
                                },
                                {
                                    model: models.alamat,
                                    as: "alamatMuat",
                                },
                                {
                                    model: models.m_sm,
                                },
                            ],
                        });
                        return {
                            idMp: i.id_mp,
                            cabang: i.mp_ref,
                            sp: i.msp,
                            salesErl: i.ph,
                            memo: i.memo,
                            alamatInvoice: i.alamatInvoice,
                            tgl_pickup: core
                                .moment(i.tgl_pickup)
                                .format("YYYY-MM-DD HH:mm:ss"),
                            jenisBarang: i.jenis_barang,
                            detail: getDetail.map((ii) => {
                                return {
                                    idMpd: ii.id_mpd,
                                    sm: ii.m_sm == null ? "-" : ii.m_sm.msm,
                                    kecamatan:
                                        ii.alamatMuat == null
                                            ? "-"
                                            : ii.alamatMuat.kecamatan,
                                    kota:
                                        ii.alamatMuat == null ? "-" : ii.alamatMuat.kota,
                                    sekolahTujuan:
                                        ii.alamatMuat == null ? "-" : ii.alamatMuat.pic,
                                    alamatSekolah:
                                        ii.alamatMuat == null
                                            ? "-"
                                            : ii.alamatMuat.alamat,
                                    tujuanBongkar:
                                        ii.alamatBongkar == null
                                            ? "-"
                                            : ii.alamatBongkar.pic,
                                    tujuanAlamat:
                                        ii.alamatBongkar == null
                                            ? "-"
                                            : ii.alamatBongkar.alamat,
                                    picTelp: ii.alamat == null ? "-" : ii.alamat.hp,
                                    jenisKendaraan:
                                        ii.unit == null ? "-" : ii.unit.jenis_kendaraan,
                                    noPol: ii.unit == null ? "-" : ii.unit.no_polisi,
                                    driver: ii.m_driver == null ? "-" : ii.m_driver.nama,
                                    qty: ii.qty,
                                    koli: ii.koli,
                                    berat: ii.berat,
                                    ikat: ii.ikat,
                                };
                            }),
                            // detail: i.m_pengadaan_details.map((ii) => {
                            //     return {
                            //         idMpd: ii.id_mpd,
                            //         sm: ii.m_sm == null ? "-" : ii.m_sm.msm,
                            //         sekolahTujuan: ii.alamat == null ? "-" : ii.alamat.pic,
                            //         alamatSekolah: ii.alamat == null ? "-" : ii.alamat.alamat,
                            //         picTelp: ii.alamat == null ? "-" : ii.alamat.hp,
                            //         jenisKendaraan: ii.unit == null ? "-" : ii.unit.jenis_kendaraan,
                            //         noPol: ii.unit == null ? "-" : ii.unit.no_polisi,
                            //         driver: ii.m_driver == null ? "-" : ii.m_driver.nama,
                            //         qty: ii.qty,
                            //         koli: ii.koli,
                            //         berat: ii.berat,
                            //         ikat: ii.ikat,

                            //     }

                            // })
                        };
                    })
                ),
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
exports.updateRo = async (req, res) => {
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });
        if (getUser) {
            const updatePengadaan = await models.m_pengadaan.update(
                {
                    mp_ref: req.body.cabang,
                    ph: req.body.sales,
                    memo: req.body.memo,
                    alamat_invoice: req.body.alamatinvoice,
                    tgl_update: Date.now(),
                },
                {
                    where: {
                        id_mp: req.body.idmp,
                    },
                }
            );
            if (updatePengadaan) {
                const getAlamat = await models.alamat.findOne({
                    where: {
                        pic: req.body.sekolah,
                        kecamatan: req.body.kecamatan,
                        kota: req.body.kota,
                    },
                });

                const updateDetail = await models.m_pengadaan_detail.update(
                    {
                        id_almuat: getAlamat.id,
                        id_albongkar: req.body.bongkarId,
                        berat: req.body.berat,
                        qty: req.body.qty,
                        koli: req.body.koli,
                        ikat: req.body.ikat,
                        tgl_update: Date.now(),
                    },
                    {
                        where: {
                            id_mp: req.body.idmp,
                        },
                    }
                );
                if (updateDetail) {
                    output = {
                        status: {
                            code: 200,
                            message: "Succes Update Data",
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

exports.reportDoSraceElogs = async (req, res) => {
    try {
        // Mendapatkan user

        // Query SQL
        // Mendapatkan parameter dari req.query
        const { startDate, endDate, buBrenchId } = req.query;

        // Pastikan nilai startDate, endDate, dan buBrenchId ada
        if (!startDate || !endDate || !buBrenchId) {
            return res.status(400).json({ error: "Missing required query parameters" });
        }

        const query = `
            SELECT * FROM (
                SELECT a.id_msm,
                       f.code_bu_brench,
                       f.name_bu_brench,
                       g.nama_mitra,
                       a.msm,
                       a.tgl_muat AS tanggal_muat,
                       a.berat,
                       a.qty,
                       a.koli,
                       a.ikat,
                       a.id_unit,
                       a.pickup_kendaraan,
                       a.pickup_nopol,
                       c.status,
                       h.kendaraan_operasional,
                       d.nik AS nik_driver,
                       COALESCE(d.nama, a.pickup_supir) AS nama_driver,
                       CASE 
                           WHEN a.msm LIKE '21-SJ-%' THEN 'smartrace'
                           WHEN a.msm LIKE 'RC%' THEN 'elogs'
                       END AS sumber,
                       (SELECT MAX(i.divisi) FROM m_driver_absen i 
                        WHERE i.id_driver = d.id 
                          AND DATE(a.tgl_muat) = i.date_absensi 
                        GROUP BY i.id_driver) as loginas
                FROM m_sm a 
                INNER JOIN m_pengadaan_detail b ON b.id_mpd = a.id_mpd 
                INNER JOIN m_pengadaan c ON c.id_mp = b.id_mp 
                INNER JOIN m_bu_brench f ON f.id_bu_brench = a.id_bu_brench 
                LEFT JOIN mitra g ON g.id_mitra = a.id_mitra 
                LEFT JOIN m_status_order h ON h.id_mp = c.id_mp 
                LEFT JOIN m_driver d ON d.id = a.id_driver 
                WHERE a.id_bu_brench = ?
                  AND (a.tgl_muat >= ? AND a.tgl_muat <= ?) 
                  AND (a.msm LIKE '21-SJ-%' 
                  OR (a.msm LIKE 'RC%' AND c.status != '0' AND h.kendaraan_operasional = 'Y'))
                GROUP BY a.id_msm
            ) AS subquery
            ORDER BY loginas DESC;
        `;

        // Gunakan parameter binding untuk menghindari SQL injection
        const data = await db.query(query, [buBrenchId, startDate, endDate]);

        // res.json(data);

        // Response berhasil
        res.status(200).json({
            status: { code: 200, message: "Success get data" },
            data,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateStatusKpu = async (req, res) => {
    try {
        const type = req.body.type;
        const productid = req.query.id;

        if (type == "dev") {
            let data = JSON.stringify({
                status: req.body.status,
                lat: req.body.lat,
                lon: req.body.lon,
            });

            // Konfigurasi request Axios
            let config = {
                method: "post",
                maxBodyLength: Infinity,
                url: `https://silog-web.kpu.go.id/api/tracking/${productid}`,
                headers: {
                    Authorization:
                        "Bearer 3e1a9d5158305dc1a27ff65d85d15b60837099b19f8b10ae42b975fc8781ad043eb9a8049dac9e119d12f1f8d850a182bed8a5b80203b15341cc49d8bcc98f31",
                    "Content-Type": "application/json",
                },
                data: data,
            };

            // Request data dari API eksternal menggunakan Axios
            const response = await axios.request(config);
            const responseData = response.data;

            if (response) {
                res.status(201).json({
                    status: {
                        code: 200,
                        message: "Success set status",
                    },
                    // responseData
                });
            }
            // res.json({
            //     message: "Data berhasil disimpan ke database",
            //     data: responseData
            // });
        } else if (type == "prod") {
            let data = JSON.stringify({
                status: req.body.status,
                lat: req.body.lat,
                lon: req.body.lon,
            });

            // Konfigurasi request Axios
            let config = {
                method: "post",
                maxBodyLength: Infinity,
                url: `https://silog-pilkada.kpu.go.id/api/tracking/${productid}`,
                headers: {
                    Authorization:
                        "Bearer i5doxeokSfvgJlR0M74xPONaMNMfYfWKvg08Hce5JHqiBQjJ2buDhMkSL8lII2vyAZ54Mhoo9jzd3BXopMIeMt2KjwMwaFIscF4g",
                    "Content-Type": "application/json",
                },
                data: data,
            };

            // Request data dari API eksternal menggunakan Axios
            const response = await axios.request(config);
            const responseData = response.data;

            if (response.status == 200) {
                res.status(201).json({
                    status: {
                        code: 200,
                        message: "Success set status",
                    },
                    // responseData
                });
            } else {
                res.json(response.message);
            }
        } else {
            res.status(400).json({
                status: {
                    code: 400,
                    message: "please input type",
                },
                // responseData
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Terjadi kesalahan saat fetching data atau menyimpan ke database",
            error: error.message,
        });
    }
};

exports.rescheduleSJ = async (req, res) => {
    let output;
    try {
        const getUser = await models.users.findOne({
            where: {
                id: req.user.id,
            },
        });

        if (getUser) {
            const updateData = await models.m_pengadaan_race.update(
                {
                    tgl_sj: req.body.tgl_sj,
                    status_sp: 0,
                },
                {
                    where: {
                        referensi_1: req.body.referensi_1,
                    },
                }
            );

            if (updateData) {
                output = {
                    status: {
                        code: 200,
                        message: "Success update tanggal surat jalan",
                    },
                };
            } else {
                output = {
                    status: {
                        code: 404,
                        message: "Data not found",
                    },
                };
            }
        } else {
            output = {
                status: {
                    code: 401,
                    message: "Unauthorized access",
                },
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
