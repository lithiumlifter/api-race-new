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
// const puppeteer = require('puppeteer');
const idprov = [
    {
        "id": 11,
        "province_name": "Prov. Aceh"
    },
    {
        "id": 12,
        "province_name": "Prov. Sumatera Utara"
    },
    {
        "id": 13,
        "province_name": "Prov. Sumatera Barat"
    },
    {
        "id": 14,
        "province_name": "Prov. Riau"
    },
    {
        "id": 21,
        "province_name": "Prov. Kepulauan Riau"
    },
    {
        "id": 15,
        "province_name": "Prov. Jambi"
    },
    {
        "id": 17,
        "province_name": "Prov. Bengkulu"
    },
    {
        "id": 16,
        "province_name": "Prov. Sumatera Selatan"
    },
    {
        "id": 19,
        "province_name": "Prov. Bangka-Belitung"
    },
    {
        "id": 18,
        "province_name": "Prov. Lampung"
    },
    {
        "id": 31,
        "province_name": "Prov. DKI Jakarta"
    },
    {
        "id": 36,
        "province_name": "Prov. Banten"
    },
    {
        "id": 32,
        "province_name": "Prov. Jawa Barat"
    },
    {
        "id": 33,
        "province_name": "Prov. Jawa Tengah"
    },
    {
        "id": 34,
        "province_name": "Prov. DI Yogyakarta"
    },
    {
        "id": 35,
        "province_name": "Prov. Jawa Timur"
    },
    {
        "id": 51,
        "province_name": "Prov. Bali"
    },
    {
        "id": 52,
        "province_name": "Prov. Nusa Tenggara Barat"
    },
    {
        "id": 53,
        "province_name": "Prov. Nusa Tenggara Timur"
    },
    {
        "id": 61,
        "province_name": "Prov. Kalimantan Barat"
    },
    {
        "id": 62,
        "province_name": "Prov. Kalimantan Tengah"
    },
    {
        "id": 63,
        "province_name": "Prov. Kalimantan Selatan"
    },
    {
        "id": 64,
        "province_name": "Prov. Kalimantan Timur"
    },
    {
        "id": 65,
        "province_name": "Prov. Kalimantan Utara"
    },
    {
        "id": 71,
        "province_name": "Prov. Sulawesi Utara"
    },
    {
        "id": 75,
        "province_name": "Prov. Gorontalo"
    },
    {
        "id": 72,
        "province_name": "Prov. Sulawesi Tengah"
    },
    {
        "id": 73,
        "province_name": "Prov. Sulawesi Tenggara"
    },
    {
        "id": 74,
        "province_name": "Prov. Sulawesi Selatan"
    },
    {
        "id": 76,
        "province_name": "Prov. Sulawesi Barat"
    },
    {
        "id": 81,
        "province_name": "Prov. Maluku"
    },
    {
        "id": 82,
        "province_name": "Prov. Maluku Utara"
    },
    {
        "id": 92,
        "province_name": "Prov. Papua"
    },
    {
        "id": 91,
        "province_name": "Prov. Papua Barat"
    },
    {
        "id": 93,
        "province_name": "Prov. Papua Selatan"
    },
    {
        "id": 94,
        "province_name": "Prov. Papua Pegunungan"
    },
    {
        "id": 95,
        "province_name": "Prov. Papua Tengah"
    },
    {
        "id": 96,
        "province_name": "Prov. Papua Barat Daya"
    }
]
exports.getDataScrap = async (req, res) => {

    let browser;

    try {
        // browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.goto('https://mypertamina.id/fuels-harga', { waitUntil: 'networkidle2' });

        // Evaluate the page to extract the necessary information
        const data = await page.evaluate(() => {
            let results = [];

            const cards = document.querySelectorAll('#priceSlider > div > div > div');

            cards.forEach((card, index) => {
                const tgl_update = card.querySelector('div > div.text-center.mb-3 > p')?.textContent.trim();
                const allContent = card.textContent.trim();
                const gambar = card.querySelector('div > div.text-center.mb-3 > img')?.getAttribute('src');
                let nama_bbm = gambar.split('/').pop().split('.').shift();

                // Updated regex to capture '-' as a price
                const regex = /Prov\..+?(?=\s+Rp|\s+-)(\s+Rp[\d.,]+|\s+-)/g;

                //subsidi atau engga
                const resultText = tgl_update.match(/2024\*\*(.+)\s*(Non Subsidi)/);
                const subsidi = resultText ? resultText[2].trim() : "Subsidi";

                //masa berlaku
                const matchResult = tgl_update.match(/^(.*?)\*\*/);
                const masaBerlaku = matchResult ? matchResult[1].trim() : tgl_update;


                let data = [];
                let matches;


                while ((matches = regex.exec(allContent)) !== null) {
                    let [fullMatch, price] = matches;
                    let provinsi = fullMatch.replace(price, '').trim();
                    price = price.trim().replace('Rp', '').replace(/[.,]/g, '').replace(/-/g, '0').trim();
                    data.push({ no: index + 1, nama_bbm, tgl_update, gambar, provinsi, harga: price, subsidi, masaBerlaku });
                }

                results.push({ data });
                // console.log("hahahaha" + price)
            });

            return results;
        });

        const dataDenganId = data.map(item => {
            item.data = item.data.map(provinsiData => {
                const provinsiItem = idprov.find(p => p.province_name.includes(provinsiData.provinsi));
                return { ...provinsiData, id: provinsiItem ? provinsiItem.id : null };
            });
            return item;
        });
        const dataMapping = [].concat(...dataDenganId.map(result => result.data));
        // console.log(dataMapping)

        // res.json(dataMapping)
        // Menyimpan hasil operasi insert
        const insertResults = await Promise.all(

            dataMapping.map(async (item) => {
                const existingData = await models.bbm_price.findOne({
                    where: {
                        bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
                        harga_bbm: item.harga,
                        // masa_berlaku: item.tgl_update


                    }
                });
                if (!existingData) {
                    await models.bbm_price.findOrCreate({
                        where: {
                            bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
                            id_provinsi: item.id,
                            masa_berlaku: item.masaBerlaku,

                        },
                        defaults: {
                            bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
                            harga_bbm: item.harga,
                            provinsi: item.provinsi,
                            jenis: item.subsidi,
                            id_provinsi: item.id,
                            gambar: item.gambar,
                            masa_berlaku: item.masaBerlaku,
                        },
                    });

                    res.json('data berhasil di tambahkan')

                }
                else {
                    await models.bbm_price.update({
                        // bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
                        harga_bbm: item.harga,
                    },
                        {
                            where: {
                                bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
                                provinsi: item.provinsi,
                                id_provinsi: item.id,
                            }
                        });
                    res.json('data berhasil di update')
                }

            })
        );

        // Memeriksa hasil operasi insert
        // const isInsertSuccessful = insertResults.every(result => result);

        // Mengirimkan respon berdasarkan hasil operasi insert
        // if (isInsertSuccessful) {
        //     res.json({
        //         sukse: "yes",
        //         message: [].concat(...dataDenganId.map(result => result.data))
        //     });
        // } else {
        //     res.json({
        //         sukse: "no",
        //         message: [].concat(...dataDenganId.map(result => result.data))
        //     });
        // }
        // const flattenedData = [].concat(...dataDenganId);

        // res.json({ message: [].concat(...dataDenganId.map(result => result.data)) })




        // return dataDenganId;

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: "Error saat mengambil" });
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}
exports.getBBm = async (req, res) => {

    let browser;

    try {
        // browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.goto('https://mypertamina.id/fuels-harga', { waitUntil: 'networkidle2' });

        // Evaluate the page to extract the necessary information
        const data = await page.evaluate(() => {
            let results = [];

            const cards = document.querySelectorAll('#priceSlider > div > div > div');

            cards.forEach((card, index) => {
                const tgl_update = card.querySelector('div > div.text-center.mb-3 > p')?.textContent.trim();
                const allContent = card.textContent.trim();
                const gambar = card.querySelector('div > div.text-center.mb-3 > img')?.getAttribute('src');
                let nama_bbm = gambar.split('/').pop().split('.').shift();

                // Updated regex to capture '-' as a price
                const regex = /Prov\..+?(?=\s+Rp|\s+-)(\s+Rp[\d.,]+|\s+-)/g;

                //subsidi atau engga
                const resultText = tgl_update.match(/2024\*\*(.+)\s*(Non Subsidi)/);
                const subsidi = resultText ? resultText[2].trim() : "Subsidi";

                //masa berlaku
                const matchResult = tgl_update.match(/^(.*?)\*\*/);
                const masaBerlaku = matchResult ? matchResult[1].trim() : "";


                let data = [];
                let matches;


                while ((matches = regex.exec(allContent)) !== null) {
                    let [fullMatch, price] = matches;
                    let provinsi = fullMatch.replace(price, '').trim();
                    price = price.trim().replace('Rp', '').replace(/[.,]/g, '').replace(/-/g, '0').trim();
                    data.push({ no: index + 1, nama_bbm, tgl_update, gambar, provinsi, harga: price, subsidi, masaBerlaku });
                }

                results.push({ data });
                // console.log("hahahaha" + price)
            });

            return results;
        });

        const dataDenganId = data.map(item => {
            item.data = item.data.map(provinsiData => {
                const provinsiItem = idprov.find(p => p.province_name.includes(provinsiData.provinsi));
                return { ...provinsiData, id: provinsiItem ? provinsiItem.id : null };
            });
            return item;
        });
        const dataMapping = [].concat(...dataDenganId.map(result => result.data));
        // console.log(dataMapping)
        res.json(dataMapping)

        // res.json(dataMapping)
        // Menyimpan hasil operasi insert
        // const insertResults = await Promise.all(

        //     dataMapping.map(async (item) => {
        //         const existingData = await models.bbm_price.findOne({
        //             where: {
        //                 bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
        //                 harga_bbm: item.harga,
        //                 // masa_berlaku: item.tgl_update


        //             }
        //         });
        //         if (!existingData) {
        //             await models.bbm_price.create({
        //                 bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
        //                 harga_bbm: item.harga,
        //                 provinsi: item.provinsi,
        //                 id_provinsi: item.id,
        //                 gambar: item.gambar,
        //                 masa_berlaku: item.tgl_update,

        //             });
        //             res.json('data berhasil di tambahkan')

        //         }
        //         else {
        //             await models.bbm_price.update({
        //                 // bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
        //                 harga_bbm: item.harga,
        //             },
        //                 {
        //                     where: {
        //                         bbm: item.nama_bbm == 1 ? "pertamax" : item.nama_bbm,
        //                         provinsi: item.provinsi,
        //                         id_provinsi: item.id,
        //                     }
        //                 });
        //             res.json('data berhasil di update')
        //         }

        //     })
        // );

        // Memeriksa hasil operasi insert
        // const isInsertSuccessful = insertResults.every(result => result);

        // Mengirimkan respon berdasarkan hasil operasi insert
        // if (isInsertSuccessful) {
        //     res.json({
        //         sukse: "yes",
        //         message: [].concat(...dataDenganId.map(result => result.data))
        //     });
        // } else {
        //     res.json({
        //         sukse: "no",
        //         message: [].concat(...dataDenganId.map(result => result.data))
        //     });
        // }
        // const flattenedData = [].concat(...dataDenganId);

        // res.json({ message: [].concat(...dataDenganId.map(result => result.data)) })




        // return dataDenganId;

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ error: "Error saat mengambil" });
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}


exports.getListBbmRace = async (req, res) => {
    try {

        const { limit, offset } = core.getPagination(Number(req.query.limit), Number(req.query.page));


        const getUser = await models.users.findOne(
            {
                where: {
                    id: req.user.id
                }
            }
        )
        if (getUser) {
            const getData = await models.bbm_price.findAndCountAll(
                {
                    where: {
                        ...req.query.provinsi ? {
                            id_provinsi: req.query.provinsi
                        } : {},
                        ...req.query.bbm ? {
                            bbm: req.query.bbm
                        } : {},
                        ...req.query.jenis ? {
                            jenis: req.query.jenis
                        } : {}
                    },
                    order: [['id_bbm_price', 'desc']],
                    limit: limit,
                    offset: offset
                },

            )
            if (getData.rows) {
                const currentPage = Number(req.query.page) || 1; // Halaman saat ini
                const itemsPerPage = Number(req.query.limit) || 10; // Jumlah item per halaman
                const startIndex = (currentPage - 1) * itemsPerPage + 1;

                const result = await Promise.all(getData.rows.map(async (item, index) => {



                    return {
                        no: startIndex + index,
                        bbm: item.bbm,
                        jenisBBm: item.jenis,
                        harga: item.harga_bbm,
                        provinsi: item.provinsi,
                        masaBerlaku: item.masa_berlaku


                    };
                }));

                output = {
                    status: {
                        code: 200,
                        message: 'Success get Data'
                    },
                    data: {
                        totalData: getData.count,
                        totalPage: Math.ceil(getData.count / req.query.limit),
                        limit: Number(req.query.limit),
                        currentPage: Number(req.query.page),
                        canLoadMore: Math.ceil(getData.count / req.query.limit) <= Number(req.query.page) ? false : true,
                        order: result
                    }
                };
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



