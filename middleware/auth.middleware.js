const core = require('../config/core.config')
const models = core.models()
const { check } = require('express-validator')
const db = require('../config/db.config')

const CryptoJS = core.CryptoJS


exports.validate = (method) => {

    switch (method) {
        case 'login': {
            return [
                check('username', 'Email Tidak Valid').not().isEmpty()
                    .withMessage(`username tidak boleh kosong`),
                check('password')
                    .not().isEmpty()
                    .withMessage(`Password Tidak Boleh Kosong`).custom(async (pass, { req }) => {
                        const { username, password } = req.body

                        let query = await db.query(`SELECT * FROM users WHERE LOWER(username) = '${username}'  AND password = MD5('${password}')`)


                        const validate = Boolean(query.length)

                        // const userLevel = query[0].user_level

                        // console.log("🚀 ~ file: auth.middleware.js:26 ~ .withMessage ~ userLevel:", userLevel)

                        if (!validate) {
                            throw new SyntaxError('Email Atau Password Salah')
                        }
                        // if (query[0].user_level != 8) {
                        //     throw new SyntaxError('Gunakan akun Operational')
                        // }
                    }),
            ]
        }
        case 'loginDriver': {
            return [
                check('username', 'Email Tidak Valid').not().isEmpty().withMessage(`username tidak boleh kosong`),
                check('password').not().isEmpty().withMessage(`Password Tidak Boleh Kosong`)
                    .custom(async (pass, { req }) => {
                        const { username, password } = req.body

                        let query = await db.query(`SELECT * FROM m_driver WHERE  no_telp = '${username}'  AND password = MD5('${password}')`)


                        const validate = Boolean(query.length)

                        if (!validate) {
                            throw new SyntaxError(`Email Atau Password Salah ${username} - ${password}`)
                        }
                    }),
            ]
        }
        case 'loginCustomer': {
            return [
                check('username', 'Email Tidak Valid').not().isEmpty()
                    .withMessage(`username tidak boleh kosong`),
                check('password')
                    .not().isEmpty()
                    .withMessage(`Password Tidak Boleh Kosong`).custom(async (pass, { req }) => {
                        const { username, password } = req.body

                        let query = await db.query(`SELECT * FROM emc_customer WHERE LOWER(username) = '${username}'  AND password = MD5('${password}')`)


                        const validate = Boolean(query.length)

                        // const userLevel = query[0].user_level

                        // console.log("🚀 ~ file: auth.middleware.js:26 ~ .withMessage ~ userLevel:", userLevel)

                        if (!validate) {
                            throw new SyntaxError('Email Atau Password Salah')
                        }
                        // if (query[0].user_level != 8) {
                        //     throw new SyntaxError('Gunakan akun Operational')
                        // }
                    }),
            ]
        }

    }
}