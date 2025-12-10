const core = require('../../config/core.config')
const models = core.models();
const customErrorMiddleware = require('../../middleware/middleware.result');
const { Op, Sequelize, where, DATE } = require('sequelize');
const { mode } = require('crypto-js');
const e = require('express');
const CryptoJS = core.CryptoJS
const axios = require('axios');
const qs = require('qs');
const { create, includes } = require('lodash');




exports.getProvince = async (req, res) => {
    try {



        const keyRajaOngkir = "bc273bc79dd9157e991bfeb3aba12c99"
        const idProvince = req.query.id


        let config = {
            method: 'get',
            maxBodyLength: Infinity,
            url: `https://pro.rajaongkir.com/api/province?id=${encodeURIComponent(idProvince)}`,
            headers: {
                'key': keyRajaOngkir
            }
        };
        // const getData = await data.data.data
        if (config) {
            const response = await axios.request(config);
            const data = response.data.rajaongkir.results;
            if (data) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data"
                    },
                    data: data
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
exports.getCity = async (req, res) => {
    try {



        const keyRajaOngkir = "bc273bc79dd9157e991bfeb3aba12c99"
        const idProvince = req.query.province
        const idCity = req.query.city


        let config = {
            method: 'get',
            maxBodyLength: Infinity,
            url: `https://pro.rajaongkir.com/api/city?id=${encodeURIComponent(idCity)}&province=${encodeURIComponent(idProvince)}`,
            headers: {
                'key': keyRajaOngkir
            }
        };
        // const getData = await data.data.data
        if (config) {
            const response = await axios.request(config);
            const data = response.data.rajaongkir.results;
            if (data) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data"
                    },
                    data: data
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
exports.getSubsDistrict = async (req, res) => {
    try {



        const keyRajaOngkir = "bc273bc79dd9157e991bfeb3aba12c99"
        // const idProvince = req.query.province
        const idCity = req.query.city


        let config = {
            method: 'get',
            maxBodyLength: Infinity,
            url: `https://pro.rajaongkir.com/api/subdistrict?city=${encodeURIComponent(idCity)}`,
            headers: {
                'key': keyRajaOngkir
            }
        };
        // const getData = await data.data.data
        if (config) {
            const response = await axios.request(config);
            const data = response.data.rajaongkir.results;
            if (data) {
                output = {
                    status: {
                        code: 200,
                        message: req.query.city ? "Succes Get Data" : "city harus diisi"
                    },
                    data: req.query.city ? data : {}
                }
            }
        }
        else {
            output = {
                status: {
                    code: 400,
                    message: "city harus diisi"
                },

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
exports.getCost = async (req, res) => {
    try {


        const keyRajaOngkir = "bc273bc79dd9157e991bfeb3aba12c99"
        // const idProvince = req.query.province
        const muat = req.body.muat
        const bongkar = req.body.bongkar
        const berat = req.body.berat
        const type = req.body.type


        let data = qs.stringify({
            'origin': muat,
            'originType': 'city',
            'destination': bongkar,
            'destinationType': type == 1 ? 'city' : 'subdistrict',
            'weight': berat,
            'courier': 'lion'
        });

        let config = {
            method: 'post',
            maxBodyLength: Infinity,
            url: `https://pro.rajaongkir.com/api/cost`,
            headers: {
                'key': keyRajaOngkir,
                'content-type': 'application/x-www-form-urlencoded'
            },
            data: data
        };
        // console.log(options)

        // const getData = await data.data.data
        if (config) {
            const response = await axios.request(config);
            // console.log(response)
            const price = response.data.rajaongkir.results;
            const asal = response.data.rajaongkir.origin_details;
            const bongkar = response.data.rajaongkir.destination_details;
            if (price) {
                output = {
                    status: {
                        code: 200,
                        message: "Succes Get Data"
                    },
                    asal: asal,
                    bongkar: bongkar,
                    selectPrice: price[0].costs,

                }
            }
        }
        else {
            output = {
                status: {
                    code: 400,
                    message: "city harus diisi"
                },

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
// exports.getWaybill = async (req, res) => {
//     try {
//         const keyRajaOngkir = "bc273bc79dd9157e991bfeb3aba12c99"
//         // const idProvince = req.query.province
//         const Resi = req.body.resi
//         const courier = req.body.courier
//         // const berat = req.body.berat

//         let data = qs.stringify({
//             'waybill': req.body.resi,
//             'courier': 'lion'
//         });

//         let config = {
//             method: 'post',
//             maxBodyLength: Infinity,
//             url: 'https://pro.rajaongkir.com/api/waybill',
//             headers: {
//                 'key': keyRajaOngkir,
//                 'Content-Type': 'application/x-www-form-urlencoded'
//             },
//             data: data
//         };
//         // console.log("haha " + config)
//         if (config) {
//             const response = await axios.request(config);
//             console.log(response.data)
//             // console.log(response)
//             // const price = response.data.rajaongkir.results;
//             // const asal = response.data.rajaongkir.origin_details;
//             // const bongkar = response.data.rajaongkir.destination_details;
//             output = {
//                 status: {
//                     code: 200,
//                     message: "Succes Get Data"
//                 },
//                 data: response.data
//             }
//             // axios.request(config)
//             //     .then((response) => {
//             //         console.log(JSON.stringify(response.data));
//             //     })
//             //     .catch((error) => {
//             //         console.log(error);
//             //     });

//             // if (response) {
//             //     output = {
//             //         status: {
//             //             code: 200,
//             //             message: "Succes Get Data"
//             //         },
//             //         data: JSON.stringify(response.data)                    // asal: asal,
//             //         // bongkar: bongkar,
//             //         // selectPrice: price[0].costs,

//             //     }
//             // }
//         }
//         else {
//             output = {
//                 status: {
//                     code: 400,
//                     message: "city harus diisi"
//                 },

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

// exports.getWaybill = async (req, res) => {
//   try {
//     const apiKey = "wLvMMlUCd4e81c1a149bf9f28To6fzBI";
//     const awb = req.body.resi;
//     const courier = req.body.courier;

//     const data = new URLSearchParams();
//     data.append('awb', awb);
//     data.append('courier', courier);

//     const response = await axios.post(
//       'https://rajaongkir.komerce.id/api/v1/track/waybill',
//       data.toString(),
//       {
//         headers: {
//           'key': apiKey,
//           'Content-Type': 'application/x-www-form-urlencoded'
//         }
//       }
//     );

//     console.log("Response Komerce:", response.data);
//     res.status(200).send({
//       status: { code: 200, message: "Success Get Tracking Data" },
//       data: response.data
//     });

//   } catch (error) {
//     console.log("Komerce Error:", error.response?.data, error.message);
//     res.status(500).send({
//       status: {
//         code: 500,
//         message: error.response?.data?.meta?.message || error.message
//       }
//     });
//   }
// };

exports.getWaybill = async (req, res) => {
  try {
    const apiKey = "wLvMMlUCd4e81c1a149bf9f28To6fzBI";

    // Tetap dukung `resi` atau `awb`
    const awb = req.body.awb || req.body.resi;
    const courier = req.body.courier;
    const lastPhone = req.body.last_phone_number;

    const data = new URLSearchParams();
    data.append('awb', awb);
    data.append('courier', courier);

    // Khusus JNE wajib last_phone_number
    if (courier === 'jne') {
      if (!lastPhone) {
        return res.status(400).send({
          status: { code: 400, message: "JNE requires last_phone_number (last 5 digits of receiver’s phone)" }
        });
      }
      data.append('last_phone_number', lastPhone);
    }

    const response = await axios.post(
      'https://rajaongkir.komerce.id/api/v1/track/waybill',
      data.toString(),
      {
        headers: {
          'key': apiKey,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    res.status(200).send({
      status: { code: 200, message: "Success Get Tracking Data" },
      data: response.data
    });

  } catch (error) {
    res.status(500).send({
      status: {
        code: 500,
        message: error.response?.data?.meta?.message || error.message
      }
    });
  }
};
