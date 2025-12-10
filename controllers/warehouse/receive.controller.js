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
// DATA RECEIVE ALL
exports.getReceive = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.wh_receive.belongsTo(models.warehouse, {
        foreignKey: "id_warehouse",
    })

    models.wh_receive.belongsTo(models.users, {
        foreignKey: "received_by",
        targetKey: "id"
    })

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const keyword = req.query.keyword || "";

    try {
        if (!errorsFromMiddleware) {
            const searchCondition = {
                [Op.and]: [keyword ? { reference_no: { [Op.like]: `%${keyword}%` } } : {}],
            };

            const {
                count,
                rows: dataDispatch,
            } = await models.wh_receive.findAndCountAll({
                where: {
                    ...searchCondition,
                },
                include: [
                    {
                        model: models.warehouse,
                    },
                    {
                        model: models.users,
                        attributes: ['id', 'nama_lengkap']
                    }
                ],
                offset: offset,
                limit: limit,
                distinct: true,
            });

            if (dataDispatch.length > 0) {
                const data = dataDispatch.map((i) => ({
                    id: i.id_receive,
                    code: i.receive_code,
                    reference_no: i.reference_no,
                    receive_date: i.receive_date,
                    status: i.status,
                    created_at: i.created_at,
                    updated_at: i.updated_at,
                    received_by: {
                        id: i.received_by,
                        name: i.user?.nama_lengkap || null
                    },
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
// DATA WAREHOUSE DETAIL BY ID
exports.getReceiveID = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.wh_receive.belongsTo(models.warehouse, {
        foreignKey: "id_warehouse",
    });
    
    models.wh_receive.hasMany(models.wh_receive_detail, {
        foreignKey: "id_receive"
    });

    models.wh_receive_detail.belongsTo(models.wh_receive, {
        foreignKey: "id_receive"
    });

    models.wh_receive_detail.belongsTo(models.wh_storage, {
        foreignKey: "id_storage",
    })

    models.wh_receive.belongsTo(models.users, {
        foreignKey: "received_by",
        targetKey: "id"
    })


    try {
        const dataReceiveID = await models.wh_receive.findOne({
            where: {
                id_receive: req.query.id_receive,
            },
            include: [
                {
                    model: models.warehouse,
                    required: false,
                },
                {
                    model: models.wh_receive_detail,
                    required: false,
                    include: [
                        {
                            model: models.wh_storage,
                            required: false,
                        }
                    ]
                },
                {
                    model: models.users,
                    attributes: ["id", "nama_lengkap", "email", "no_telp", "level", "divisi"]
                }
            ],
        });

        // Map the details to an array
        const details = dataReceiveID.wh_receive_details ? 
            dataReceiveID.wh_receive_details.map(detail => ({
                id: detail.id_receive_detail,
                id_msm: detail.id_msm,
                batch_no: detail.batch_no,
                expiry_date: detail.expiry_date,
                quantity: detail.quantity,
                received_condition: detail.received_condition,
                remarks: detail.remarks,
                storage: {
                    id_storage: detail.wh_storage?.id_storage || null,
                    code: detail.wh_storage?.code_storage || null,
                    rack: detail.wh_storage?.rack || null,
                    level: detail.wh_storage?.level || null,
                    postition: detail.wh_storage?.postition || null,
                    status: detail.wh_storage?.status || null,
                    capacity: detail.wh_storage?.capacity || null,
                    uom: detail.wh_storage?.uom || null,
                    is_active: detail.wh_storage?.is_active || null,
                    remarks: detail.wh_storage?.remarks || null,
                }
            })) : [];

        const mapping = {
            id: dataReceiveID.id_receive,
            code: dataReceiveID.receive_code,
            reference_no: dataReceiveID.reference_no,
            receive_date: dataReceiveID.receive_date,
            status: dataReceiveID.status,
            remarks: dataReceiveID.remarks,
            created_at: dataReceiveID.created_at,
            updated_at: dataReceiveID.updated_at,
            received_by: {
                id: dataReceiveID.user?.id || null,
                name: dataReceiveID.user?.nama_lengkap || null,
                email: dataReceiveID.user?.email || null,
                phone: dataReceiveID.user?.no_telp || null,
                level: dataReceiveID.user?.level || null,
                divisi: dataReceiveID.user?.divisi || null,
            },
            warehouse: {
                id: dataReceiveID.warehouse?.id_warehouse || null,
                name: dataReceiveID.warehouse?.warehouse_name || null,
                code: dataReceiveID.warehouse?.warehouse_code || null,
                type: dataReceiveID.warehouse?.warehouse_type || null,
                status: dataReceiveID.warehouse?.status || null,
                address: dataReceiveID.warehouse?.address || null,
            },
            detail: details
        };

        output = {
            status: {
                code: 200,
                message: "SUCCESS GET DATA",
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
exports.createReceive = async (req, res) => {
    let output;
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            // Create main receive record
            const createReceive = await models.wh_receive.create({
                receive_code: req.body.receive_code,
                id_warehouse: req.body.id_warehouse,
                reference_no: req.body.reference_no,
                receive_date: req.body.receive_date,
                received_by: req.user.id,
                status: req.body.status,
                remarks: req.body.remarks || '',
                created_at: new Date()
            });
            
            // Fetch one SM record based on user's buBrenchid
            const smRecord = await models.m_sm.findOne({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                    is_deleted: 0
                }
            });
            
            if (!smRecord) {
                throw new Error("No matching SM record found for this branch");
            }
            
            // Use the same id_msm for all details
            const id_msm = smRecord.id_msm;
            
            // Create multiple receive detail records if details exist
            if (req.body.details && Array.isArray(req.body.details) && req.body.details.length > 0) {
                const detailsData = req.body.details.map(detail => ({
                    id_receive: createReceive.id_receive,
                    id_msm: id_msm, // Use the same SM ID for all details
                    id_storage: detail.id_storage,
                    batch_no: detail.batch_no,
                    expiry_date: detail.expiry_date,
                    quantity: detail.quantity,
                    storage_location: detail.storage_location,
                    remarks: detail.remarks || '',
                }));
                
                await models.wh_receive_detail.bulkCreate(detailsData);
            }
            
            if (createReceive) {
                output = {
                    status: {
                        code: 200,
                        message: "SUCCESS CREATED DATA"
                    },
                };
            }
        }
    } catch (error) {
        output = {
            status: {
                code: 500,
                message: error.message
            }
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
exports.updateReceive = async (req, res) => {
    let output;
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            // Update main receive record
            const updateReceive = await models.wh_receive.update(
                {
                    receive_code: req.body.receive_code,
                    id_warehouse: req.body.id_warehouse,
                    reference_no: req.body.reference_no,
                    received_date: req.body.received_date,
                    status: req.body.status,
                    remarks: req.body.remarks,
                    updated_at: new Date()
                },
                {
                    where: {
                        id_receive: req.body.id_receive
                    }
                }
            );
            
            // Fetch one SM record based on user's buBrenchid
            const smRecord = await models.m_sm.findOne({
                where: {
                    id_bu_brench: req.user.buBrenchid,
                    is_deleted: 0
                }
            });
            
            if (!smRecord) {
                throw new Error("No matching SM record found for this branch");
            }
            
            // Use the same id_msm for all details
            const id_msm = smRecord.id_msm;
            
            // Handle receive details update
            if (req.body.details && Array.isArray(req.body.details) && req.body.details.length > 0) {
                // Delete existing details to replace with new ones
                await models.wh_receive_detail.destroy({
                    where: {
                        id_receive: req.body.id_receive
                    }
                });
                
                // Insert new details with the automatically fetched id_msm
                const detailsData = req.body.details.map(detail => ({
                    id_receive: req.body.id_receive,
                    id_msm: id_msm, // Use the same SM ID for all details from the query
                    id_storage: detail.id_storage,
                    batch_no: detail.batch_no,
                    expiry_date: detail.expiry_date,
                    quantity: detail.quantity,
                    received_condition: detail.received_condition || 'Good',
                    remarks: detail.remarks || '',
                }));
                
                await models.wh_receive_detail.bulkCreate(detailsData);
            }
            
            if (updateReceive) {
                output = {
                    status: {
                        code: 200,
                        message: "Success updating receive"
                    }
                };
            } else {
                output = {
                    status: {
                        code: 404,
                        message: "Receive record not found"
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
exports.deleteReceive = async (req, res) => {
    let output;
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            // First delete related dispatch details
            await models.wh_receive_detail.destroy({
                where: {
                    id_receive: req.body.id_receive
                }
            });
            
            // Then delete the main dispatch record
            const deleteReceive = await models.wh_receive.destroy({
                where: {
                    id_receive: req.body.id_receive
                }
            });
            
            if (deleteReceive) {
                output = {
                    status: {
                        code: 200,
                        message: "Success deleting receive"
                    }
                };
            } else {
                output = {
                    status: {
                        code: 404,
                        message: "Dispatch not found"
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
