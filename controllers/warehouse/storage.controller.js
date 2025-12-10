// MODELS DATABASE
const core = require("../../config/core.config");
const models = core.models();
// ------

const { Op } = require("sequelize");
// ------

// MIDDLEWARE
const customErrorMiddleware = require("../../middleware/middleware.result");
// ------

// ================= DATA DI BAWAH SUDAH FUNGSI API  ==============================
// ================== ========= Vvv vvV =========  ================================

// GET
// DATA STORAGE ALL
exports.getStorage = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const keyword = req.query.keyword || "";

    models.wh_storage.belongsTo(models.warehouse, {
        foreignKey: "id_warehouse"
    })

    try {
        if (!errorsFromMiddleware) {
            const searchCondition = {
                [Op.and]: [keyword ? { storage_name: { [Op.like]: `%${keyword}%` } } : {}],
            };

            const {
                count,
                rows: dataStorage,
            } = await models.wh_storage.findAndCountAll({
                where: {
                    ...searchCondition
                },
                include: [
                    {
                        model: models.warehouse,
                        required: false,
                    },
                ],
                offset: offset,
                limit: limit,
                distinct: true,
            });

            if (dataStorage.length > 0) {
                const data = dataStorage.map((i) => ({
                    id: i.id_storage,
                    code: i.code_storage,
                    name: i.storage_name,
                    rack: i.rack,
                    level: i.level,
                    position: i.position,
                    status: i.status,
                    capacity: i.capacity,
                    uom: i.uom,
                    is_active: i.is_active,
                    remarks: i.remarks,
                    created_at: i.created_at,
                    updated_at: i.updated_at,
                    warehouse: {
                        id: i.warehouse?.id_warehouse || null,
                        name: i.warehouse?.warehouse_name || null
                    }
                }));

                output = {
                    status: {
                        code: 200,
                        message: "SUCCESS GET DATA",
                    },
                    data: {
                        pagination: {
                            total_items: count,
                            total_pages: Math.ceil(count / limit),
                            current_page: page,
                            items_per_page: limit,
                        },
                        data: data,
                    },
                };
            } else {
                output = {
                    status: {
                        code: 404,
                        message: "DATA NOT FOUND",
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

// GET
// DATA STORAGE DETAIL BY ID
exports.getStorageID = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.wh_storage.belongsTo(models.warehouse, {
        foreignKey: "id_warehouse",
    });

    try {
        const dataStorageID = await models.wh_storage.findOne({
            where: {
                id_storage: req.query.id_storage,
            },
            include: [
                {
                    model: models.warehouse
                },
            ],
        });

        const mapping = {
                    id: dataStorageID.id_storage,
                    code: dataStorageID.code_storage,
                    name: dataStorageID.storage_name,
                    rack: dataStorageID.rack,
                    level: dataStorageID.level,
                    position: dataStorageID.position,
                    status: dataStorageID.status,
                    capacity: dataStorageID.capacity,
                    uom: dataStorageID.uom,
                    is_active: dataStorageID.is_active,
                    remarks: dataStorageID.remarks,
                    created_at: dataStorageID.created_at,
                    updated_at: dataStorageID.updated_at,
                    warehouse: {
                        id: dataStorageID.warehouse?.id_warehouse || null,
                        name: dataStorageID.warehouse?.warehouse_name || null,
                        code: dataStorageID.warehouse?.warehouse_code || null,
                        type: dataStorageID.warehouse?.warehouse_type || null,
                        status: dataStorageID.warehouse?.status || null,
                    }
        };

        output = {
            status: {
                code: 200,
                message: "SUCCES GET DATA",
            },
            data: mapping,
        };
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

// POST
// CREATE DATA STORAGE COMPROd
exports.createStorage = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    try {
        if (!errorsFromMiddleware) {
            const createStorage = await models.wh_storage.create({
                code_storage: req.body.code,
                id_warehouse: req.body.id_warehouse,
                storage_name: req.body.name,
                rack: req.body.rack,
                level: req.body.level,
                position: req.body.position,
                status: req.body.status,
                capacity: req.body.capacity,
                uom: req.body.uom,
                is_active: 1,
                remarks: req.body.remarks,
                created_at: new Date(),
            });

            if (createStorage) {
                output = {
                    status: {
                        code: 200,
                        message: "SUCCESS ADD NEW DATA ",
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

// PUT
// UPDATE DATA STORAGE BY ID
exports.updateStorage = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    try {
        if (!errorsFromMiddleware) {
            const updateStorage = await models.wh_storage.findOne({
                where: {
                    id_storage: req.body.id_storage,
                },
            });

            if (!updateStorage) {
                throw new Error("STORAGE DATA NOT FOUND");
            }

            // Update data
            updateStorage.code_storage = req.body.code;
            updateStorage.id_warehouse = req.body.id_warehouse;
            updateStorage.storage_name = req.body.name;
            updateStorage.rack = req.body.rack;
            updateStorage.level = req.body.level;
            updateStorage.position = req.body.position;
            updateStorage.status = req.body.status;
            updateStorage.capacity = req.body.capacity;
            updateStorage.uom = req.body.uom;
            updateStorage.is_active = req.body.is_active;
            updateStorage.remarks = req.body.remarks;
            updateStorage.updated_at = new Date();

            await updateStorage.save();

            output = {
                status: {
                    code: 200,
                    message: "SUCCESS UPDATE STORAGE",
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

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

// DELETE
// DELETE DATA STORAGE BY ID
exports.deleteStorage = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            const warehouseData = await models.wh_storage.findOne({
                where: {
                    id_storage: req.body.id_storage,
                },
            });
            
            if (!warehouseData) {
                throw new Error("STORAGE DATA NOT FOUND");
            }

            const deleteStorage = await models.wh_storage.destroy({
                where: {
                    id_storage: req.body.id_storage,
                },
            });

            if (deleteStorage) {
                output = {
                    status: {
                        code: 200,
                        message: "SUCCESS DELETED DATA",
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
}

exports.getSelectStorage = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    let output;

    try {
        const queryOptions = {
            where: {
                status: 1,
            },
            attributes: [
                ["id_storage", "value"],
                ["storage_name", "label"],
            ],
            order: [["storage_name", "ASC"]],
        };

        if (req.query.keyword) {
            queryOptions.where = {
                ...queryOptions.where,
                storage_name: {
                    [Op.like]: `%${req.query.keyword}%`,
                },
            };
        }

        const dataStorage = await models.wh_storage.findAll(queryOptions);

        if (dataStorage && dataStorage.length > 0) {
            output = {
                status: {
                    code: 200,
                    message: "SUCCESS GET DATA",
                },
                data: {
                    options: dataStorage.map((gudang) => ({
                        value: gudang.dataValues.value,
                        label: gudang.dataValues.label,
                    })),
                },
            };
        } else {
            output = {
                status: {
                    code: 404,
                    message: "NO DATA FOUND",
                },
                data: {
                    options: [],
                },
            };
        }
    } catch (error) {
        output = {
            status: {
                code: 500,
                message: error.message || "INTERNAL SERVER ERROR",
            },
        };
    }

    if (!errorsFromMiddleware) {
        res.status(output.status.code).send(output);
    } else {
        res.status(errorsFromMiddleware.status.code).send(errorsFromMiddleware);
    }
};

// ================= DATA DI DIATAS SUDAH FUNGSI API  ==============================
// ================== ========= ^^^ ^^^ =========  =================================
