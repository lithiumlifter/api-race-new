const core = require("../../config/core.config");
const models = core.models();
const customErrorMiddleware = require("../../middleware/middleware.result");
const { Op, Sequelize, where, DATE } = require("sequelize");
const { mode } = require("crypto-js");
const e = require("express");
const CryptoJS = core.CryptoJS;
const axios = require("axios");

// Single-device enforcement persisted in DB via `m_driver.device_id`.
// This is preferred for multi-instance environments. If you prefer a
// shared cache approach, replace DB usage with Redis.

// exports.login = async (req, res) => {
//     models.users.belongsTo(models.m_bu_brench, {
//         targetKey: "id_bu_brench",
//         foreignKey: "id_bu_brench",
//     });
//     models.users.belongsTo(models.erl_brench, {
//         targetKey: "id_bu_brench",
//         foreignKey: "id_bu_brench",
//     });

//     const errorsFromMiddleware = await customErrorMiddleware(req);
//     try {
//         if (!errorsFromMiddleware) {
//             const user = await models.users.findOne({
//                 where: {
//                     username: req.body.username,
//                     password: CryptoJS.MD5(req.body.password).toString(),
//                     status: 1,        // hanya user dengan status aktif
//                     aktif: "Y",       // hanya user dengan aktif = Y
//                 },
//                 include: [
//                     {
//                         model: models.m_bu_brench,
//                     },
//                     {
//                         model: models.erl_brench,
//                     },
//                 ],
//             });

//             if (user) {
//                 let payload = {
//                     id: user.id,
//                     username: user.username,
//                     fullname: user.nama_lengkap,
//                     jobdesk: user.level,
//                     buBrenchid: user.id_bu_brench,
//                     buBrench: user.m_bu_brench.name_bu_brench,
//                     cabangDefault: user.erl_brench.code_erl_brench,
//                 };
//                 const token = core.jwt.sign(payload, core.env.TOKEN_KEY, {
//                     expiresIn: "1d",
//                 });
//                 if (token) {
//                     output = {
//                         status: {
//                             code: 200,
//                             message: "Login success",
//                         },
//                         data: {
//                             token: "Bearer " + token,
//                             id: user.id,
//                             username: user.username,
//                             fullname: user.nama_lengkap,
//                             jobdesk: user.divisi,
//                             cabang: user.kode_cabang,
//                             loginBu: "Race",
//                             buBrenchid: user.id_bu_brench,
//                             buBrench: user.m_bu_brench.name_bu_brench,
//                             cabangDefault: user.erl_brench.code_erl_brench,

//                             // result:result
//                         },
//                     };
//                 }
//             } else {
//                 output = {
//                     status: {
//                         code: 402,
//                         message: "username atau password salah",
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

//     if (!errorsFromMiddleware) {
//         res.status(output.status.code).send(output);
//     } else {
//         res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
//     }
// };

exports.login = async (req, res) => {
    models.users.belongsTo(models.m_bu_brench, {
        targetKey: "id_bu_brench",
        foreignKey: "id_bu_brench",
    });
    models.users.belongsTo(models.erl_brench, {
        targetKey: "id_bu_brench",
        foreignKey: "id_bu_brench",
    });

    const errorsFromMiddleware = await customErrorMiddleware(req);
    let output = {};

    try {
        if (!errorsFromMiddleware) {
            const user = await models.users.findOne({
                where: {
                    username: req.body.username,
                    password: CryptoJS.MD5(req.body.password).toString(),
                },
                include: [
                    { model: models.m_bu_brench },
                    { model: models.erl_brench },
                ],
            });

            if (user) {
                // 🔍 cek apakah user nonaktif
                if (user.status === 0 || user.aktif === "N") {
                    output = {
                        status: {
                            code: 403,
                            message: "Akun sudah tidak aktif",
                        },
                    };
                } else {
                    // ✅ user aktif → generate token
                    let payload = {
                        id: user.id,
                        username: user.username,
                        fullname: user.nama_lengkap,
                        jobdesk: user.level,
                        buBrenchid: user.id_bu_brench,
                        buBrench: user.m_bu_brench?.name_bu_brench || null,
                        cabangDefault: user.erl_brench?.code_erl_brench || null,
                    };

                    const token = core.jwt.sign(payload, core.env.TOKEN_KEY, {
                        expiresIn: "1d",
                    });

                    output = {
                        status: {
                            code: 200,
                            message: "Login success",
                        },
                        data: {
                            token: "Bearer " + token,
                            id: user.id,
                            username: user.username,
                            fullname: user.nama_lengkap,
                            jobdesk: user.divisi,
                            cabang: user.kode_cabang,
                            loginBu: "Race",
                            buBrenchid: user.id_bu_brench,
                            buBrench: user.m_bu_brench?.name_bu_brench || null,
                            cabangDefault: user.erl_brench?.code_erl_brench || null,
                        },
                    };
                }
            } else {
                // ❌ username / password salah
                output = {
                    status: {
                        code: 402,
                        message: "username atau password salah",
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

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

exports.loginDriver = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    let output = {};
    try {
        if (!errorsFromMiddleware) {
            // Require device_id from client
            const deviceId = req.body.device_id || req.body.deviceId || req.body.fcm_token || null;
            if (!deviceId) {
                output = {
                    status: {
                        code: 400,
                        message: "device_id wajib diisi",
                    },
                };
                return res.status(output.status.code).send(output);
            }
            const user = await models.m_driver.findOne({
                where: {
                    no_telp: req.body.username,
                    password: CryptoJS.MD5(req.body.password).toString(),
                },
            });

            if (user) {
                if (user.status === 0) {
                    output = {
                        status: {
                            code: 400,
                            message: "Akun Tidak Aktif",
                        },
                    };
                } else {
                    // Enforce single-device login per driver using DB-persisted `device_id`.
                    // deviceId already validated above and present in `deviceId` variable.
                    const deviceId = req.body.device_id || req.body.deviceId || req.body.fcm_token;

                    // If DB has a device_id already and it's different, reject login
                    if (user.device_id && user.device_id !== deviceId) {
                        output = {
                            status: {
                                code: 409,
                                message: "Akun sudah login di device lain",
                            },
                        };
                        return res.status(output.status.code).send(output);
                    }

                    // persist current device_id to DB
                    try {
                        await user.update({ device_id: deviceId });
                    } catch (e) {
                        console.error('Failed to persist device_id for driver', user.id, e.message || e);
                    }

                    let payload = {
                        id: user.id,
                        username: user.no_telp,
                        fullname: user.nama,
                        jobdesk: user.nik,
                        id_bu_brench: user.id_bu_brench,
                    };
                    const getKendaraan = await models.kendaraan.findOne({
                        where: {
                            id_driver: user.id,
                        },
                    });
                    const token = core.jwt.sign(payload, core.env.TOKEN_KEY, {
                        expiresIn: "7d",
                    });
                    if (token && getKendaraan) {
                        output = {
                            status: {
                                code: 200,
                                message: "Success get Data",
                            },
                            success: 1,
                            token: "Bearer " + token,
                            id_kurir: user.id,
                            id_admin: user.id,
                            jenisKepemilikan: user.jenis_kepemilikan,
                            nopol: getKendaraan.no_polisi,
                            kodeKendaraan:
                                getKendaraan == null ? "-" : getKendaraan.kode_kendaraan,
                            kendaraanId: getKendaraan.id,
                            username: user.nama,
                            nama: user.nama,
                            kode_kurir: user.nik,
                            foto: user.foto,
                            telepon: user.no_telp,
                            id_origin: "1",
                            ktp_id: user.no_ktp,
                            sim_id: user.no_sim,
                            sim_type: user.jenis_sim,
                            vehicle_type: user.vehicle_type,
                            address: user.alamat,
                            tgl_lahir: user.tgl_lahir,
                            agama: user.agama,
                            ritase: "'" + user.ritase + "'",
                            point: "'" + user.point + "'",
                            deposit: "'" + user.deposit + "'",
                            wilayah: user.wilayah,
                            id_bu_brench: user.id_bu_brench,
                        };
                    } else {
                        output = {
                            status: {
                                code: 200,
                                message: "Success get Data",
                            },
                            success: 1,
                            token: "Bearer " + token,
                            id_kurir: user.id,
                            id_admin: user.id,
                            jenisKepemilikan: user.jenis_kepemilikan,
                            nopol: "-",
                            kodeKendaraan: "-",
                            kendaraanId: "-",
                            username: user.nama,
                            nama: user.nama,
                            kode_kurir: user.nik,
                            foto: user.foto,
                            telepon: user.no_telp,
                            id_origin: "1",
                            ktp_id: user.no_ktp,
                            sim_id: user.no_sim,
                            sim_type: user.jenis_sim,
                            vehicle_type: user.vehicle_type,
                            address: user.alamat,
                            tgl_lahir: user.tgl_lahir,
                            agama: user.agama,
                            ritase: "'" + user.ritase + "'",
                            point: "'" + user.point + "'",
                            deposit: "'" + user.deposit + "'",
                            wilayah: user.wilayah,
                        };
                    }
                }
            } else {
                output = {
                    status: {
                        code: 400,
                        message: "Nomor atau Password tidak valid",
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

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

exports.getProfile = async (req, res) => {
    try {


        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id,

                }
            }
        )
        if (getUser) {
            output = {
                status: {
                    code: 200,
                    message: 'success get data'
                },
                data: getUser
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

const sanitizeInput = (input) => {
    // Hanya izinkan huruf, angka, titik, underscore, dan strip
    const regex = /^[a-zA-Z0-9._-]+$/;
    return regex.test(input);
};

exports.loginCustomer = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    try {
        const { username, password, captchaValue } = req.body;

        // Sanitize username & password
        if (!sanitizeInput(username) || !sanitizeInput(password)) {
            return res.status(400).send({
                status: {
                    code: 400,
                    message: "Invalid characters in username or password.",
                },
            });
        }

        const secretKey = "6LfxogsqAAAAANLPnLizXZcrNGWe4jxXCrEjqgwp";
        const verificationUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${captchaValue}`;

        const response = await axios.post(verificationUrl);
        const success = response.data;

        if (!errorsFromMiddleware && success.success === true) {
            const user = await models.emc_customer.findOne({
                where: {
                    username: username,
                    // Pastikan password juga diperiksa di sini jika diperlukan (misalnya dengan hashing)
                },
            });
        
            if (user) {
                // Ambil data id_rep berdasarkan id user
                const getUser = await models.emc_customer.findOne({
                    where: {
                        id: user.id,
                    },
                    attributes: ['id', 'id_rep'],  // Ambil id dan id_rep saja
                    raw: true,  // Menghasilkan hasil sebagai objek biasa
                });
        
                // Jika data user dan id_rep berhasil diambil
                if (getUser) {
                    let payload = {
                        id: getUser.id,
                        username: user.username,
                        email: user.email,
                        cabang: user.company,
                        divisi: user.divisi,
                        id_bu_brench: user.id_bu_brench,
                        id_rep: getUser.id_rep,  // Masukkan id_rep dari query tambahan
                    };
        
                    const token = core.jwt.sign(payload, core.env.TOKEN_KEY, {
                        expiresIn: "1d",
                    });
        
                    output = {
                        status: {
                            code: 200,
                            message: "Login success",
                        },
                        data: {
                            token: "Bearer " + token,
                            username: user.username,
                            email: user.email,
                            cabang: user.company,
                            divisi: user.divisi,
                            loginBu: "RaceCabang",
                            id_bu_brench: user.id_bu_brench,
                            id_rep: getUser.id_rep,  // Masukkan id_rep dalam response
                        },
                    };
                } else {
                    output = {
                        status: {
                            code: 500,
                            message: "Failed to retrieve user data",
                        },
                    };
                }
            } else {
                output = {
                    status: {
                        code: 401,
                        message: "User not found or wrong credentials",
                    },
                };
            }
        }         else {
            output = {
                status: {
                    code: 402,
                    message: "error captcha",
                },
                data: success,
            };
        }
    } catch (error) {
        console.error("Login Error:", error);
        output = {
            status: {
                code: 500,
                message: "Internal server error",
            },
        };
    }

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

exports.checkVersion = async (req, res) => {
    try {
        const getVersionReal = "2.34.52";

        const getVersionMobile = req.body.version;

        if (getVersionMobile == getVersionReal) {
            output = {
                status: {
                    code: 200,
                    message: "versi sudah terbaru",
                },
            };
        } else {
            output = {
                status: {
                    code: 400,
                    message:
                        "Silahkan Update applikasi Race anda, ada versi terbaru yang lebih bagus",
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
