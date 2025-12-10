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
// DATA WAREHOUSE ALL
exports.getWarehouse = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.warehouse.belongsTo(models.m_bu_brench, {
        foreignKey: "id_bu_brench",
    });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const keyword = req.query.keyword || "";

    try {
        if (!errorsFromMiddleware) {
            const searchCondition = {
                [Op.and]: [keyword ? { warehouse_name: { [Op.like]: `%${keyword}%` } } : {}],
            };

            const {
                count,
                rows: dataWarehouse,
            } = await models.warehouse.findAndCountAll({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                    ...searchCondition
                },
                include: [
                    {
                        model: models.m_bu_brench,
                        required: false,
                    },
                ],
                offset: offset,
                limit: limit,
                distinct: true,
            });

            if (dataWarehouse.length > 0) {
                const data = dataWarehouse.map((i) => ({
                    id: i.id_warehouse,
                    code: i.warehouse_code,
                    name: i.warehouse_name,
                    type: i.warehouse_type,
                    created_at: i.created_at,
                    updated_at: i.updated_at,
                    status: i.status,
                    size_warehouse: {
                        max_capacity: i.max_capacity,
                        area: i.warehouse_area,
                        rack_count: i.rack_count
                    },
                    address: {
                        full_address: i.address,
                        city: i.city,
                        state: i.state,
                        latitude: i.latitude,
                        longitude: i.longitude,
                    },
                    brench: {
                        id_bu_brench: i.id_bu_brench,
                        code: i.m_bu_brench?.code_bu_brench,
                        name: i.m_bu_brench?.name_bu_brench,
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
// DATA WAREHOUSE DETAIL BY ID
exports.getWarehouseID = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.warehouse.belongsTo(models.m_bu_brench, {
        foreignKey: "id_bu_brench",
    });

    try {
        const dataWarehouseID = await models.warehouse.findOne({
            where: {
                id_warehouse: req.query.id_warehouse,
            },
            include: [
                {
                    model: models.m_bu_brench
                },
            ],
        });

        const mapping = {
                    id: dataWarehouseID.id_warehouse,
                    code: dataWarehouseID.warehouse_code,
                    name: dataWarehouseID.warehouse_name,
                    type: dataWarehouseID.warehouse_type,
                    status: dataWarehouseID.status,
                    created_at: dataWarehouseID.created_at,
                    updated_at: dataWarehouseID.updated_at,
                    size_warehouse: {
                        max_capacity: dataWarehouseID.max_capacity,
                        area: dataWarehouseID.warehouse_area,
                        rack_count: dataWarehouseID.rack_count
                    },
                    address: {
                        full_address: dataWarehouseID.address,
                        city: dataWarehouseID.city,
                        state: dataWarehouseID.state,
                        latitude: dataWarehouseID.latitude,
                        longitude: dataWarehouseID.longitude,
                    },
                    brench: {
                        id_bu_brench: dataWarehouseID.id_bu_brench,
                        code: dataWarehouseID.m_bu_brench?.code_bu_brench || null,
                        name: dataWarehouseID.m_bu_brench?.name_bu_brench || null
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
// CREATE DATA WAREHOUSE COMPROd
exports.createWarehouse = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    try {
        if (!errorsFromMiddleware) {
            const createWarehouse = await models.warehouse.create({
                warehouse_code: req.body.code,
                warehouse_name: req.body.name,
                warehouse_type: req.body.type,
                id_bu_brench: req.user.buBrenchid,
                address: req.body.address,
                city: req.body.city,
                state: req.body.state,
                latitude: req.body.latitude,
                longitude: req.body.longitude,
                max_capacity: req.body.max_capacity,
                warehouse_area: req.body.area,
                rack_count: req.body.rack_count,
                status: 1,
                created_at: new Date(),
            });

            if (createWarehouse) {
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
// UPDATE DATA WAREHOUSE BY ID
exports.updateWarehouse = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    try {
        if (!errorsFromMiddleware) {
            const dataWarehouse = await models.warehouse.findOne({
                where: {
                    id_warehouse: req.body.id_warehouse,
                },
            });

            if (!dataWarehouse) {
                throw new Error("WAREHOUSE DATA NOT FOUND");
            }

            // Update data
            dataWarehouse.warehouse_code = req.body.code;
            dataWarehouse.warehouse_name = req.body.name;
            dataWarehouse.warehouse_type = req.body.type;
            dataWarehouse.id_bu_brench = req.user.buBrenchid;
            dataWarehouse.address = req.body.address;
            dataWarehouse.city = req.body.city;
            dataWarehouse.state = req.body.state;
            dataWarehouse.latitude = req.body.latitude;
            dataWarehouse.longitude = req.body.longitude;
            dataWarehouse.max_capacity = req.body.max_capacity;
            dataWarehouse.warehouse_area = req.body.area;
            dataWarehouse.rack_count = req.body.rack_count;
            dataWarehouse.status = req.body.status;
            dataWarehouse.updated_at = new Date();

            await dataWarehouse.save();

            output = {
                status: {
                    code: 200,
                    message: "SUCCESS UPDATE WAREHOUSE",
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
// DELETE DATA WAREHOUSE BY ID
exports.deleteWarehouse = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            const warehouseData = await models.warehouse.findOne({
                where: {
                    id_warehouse: req.body.id_warehouse,
                },
            });
            
            if (!warehouseData) {
                throw new Error("WAREHOUSE DATA NOT FOUND");
            }

            const deleteWarehouse = await models.warehouse.destroy({
                where: {
                    id_warehouse: req.body.id_warehouse,
                },
            });

            if (deleteWarehouse) {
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
};

// GET
// SELECT WAREHOUSE 
exports.getSelectWarehouse = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);
    let output;

    try {
        const queryOptions = {
            where: {
                status: 1,
            },
            attributes: [
                ["id_warehouse", "value"],
                ["warehouse_name", "label"],
            ],
            order: [["warehouse_name", "ASC"]],
        };

        if (req.query.keyword) {
            queryOptions.where = {
                ...queryOptions.where,
                warehouse_name: {
                    [Op.like]: `%${req.query.keyword}%`,
                },
            };
        }

        const dataWarehouse = await models.warehouse.findAll(queryOptions);

        if (dataWarehouse && dataWarehouse.length > 0) {
            output = {
                status: {
                    code: 200,
                    message: "SUCCESS GET DATA",
                },
                data: {
                    options: dataWarehouse.map((gudang) => ({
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
