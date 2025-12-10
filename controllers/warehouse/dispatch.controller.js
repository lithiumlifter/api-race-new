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
// DATA DISPATCH ALL
exports.getDispatch = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.wh_dispatch.belongsTo(models.warehouse, {
        foreignKey: "id_warehouse",
    })

    models.wh_dispatch.belongsTo(models.users, {
        foreignKey: "dispatched_by",
        targetKey: "id"
    })

    models.wh_dispatch.hasMany(models.wh_dispatch_detail, {
        foreignKey: "id_dispatch"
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
            } = await models.wh_dispatch.findAndCountAll({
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
                    id: i.id_dispatch,
                    code: i.dispatch_code,
                    reference_no: i.reference_no,
                    dispatch_date: i.dispatch_date,
                    status: i.status,
                    created_at: i.created_at,
                    updated_at: i.updated_at,
                    dispatched_by: {
                        id: i.dispatched_by,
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
exports.getDispatchID = async (req, res) => {
    const errorsFromMiddleware = await customErrorMiddleware(req);

    models.wh_dispatch.belongsTo(models.warehouse, {
        foreignKey: "id_warehouse",
    });
    
    models.wh_dispatch.hasMany(models.wh_dispatch_detail, {
        foreignKey: "id_dispatch"
    });

    models.wh_dispatch_detail.belongsTo(models.wh_dispatch, {
        foreignKey: "id_dispatch"
    });

    models.wh_dispatch_detail.belongsTo(models.wh_storage, {
        foreignKey: "id_storage"
    });

    models.wh_dispatch.belongsTo(models.users, {
        foreignKey: "dispatched_by",
        targetKey: "id" // Fixed typo from targetKet to targetKey
    });

    try {
        const dataDispatchID = await models.wh_dispatch.findOne({
            where: {
                id_dispatch: req.query.id_dispatch,
            },
            include: [
                {
                    model: models.warehouse,
                    required: false,
                },
                {
                    model: models.wh_dispatch_detail,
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

        // Map the details to an array with wh_storage data included
        const details = dataDispatchID.wh_dispatch_details ? 
            dataDispatchID.wh_dispatch_details.map(detail => ({
                id: detail.id_dispatch_detail,
                id_msm: detail.id_msm,
                batch_no: detail.batch_no,
                expiry_date: detail.expiry_date,
                quantity: detail.quantity,
                condition: detail.condition,
                remarks: detail.remarks,
                created_at: detail.created_at,
                updated_at: detail.updated_at,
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
            id: dataDispatchID.id_dispatch,
            code: dataDispatchID.dispatch_code,
            reference_no: dataDispatchID.reference_no,
            dispatch_date: dataDispatchID.dispatch_date,
            dispatched_by: dataDispatchID.dispatched_by,
            status: dataDispatchID.status,
            remarks: dataDispatchID.remarks,
            created_at: dataDispatchID.created_at,
            updated_at: dataDispatchID.updated_at,
            dispatch_by: {
                id: dataDispatchID.user?.id || null,
                name: dataDispatchID.user?.nama_lengkap || null,
                email: dataDispatchID.user?.email || null,
                phone: dataDispatchID.user?.no_telp || null,
                level: dataDispatchID.user?.level || null,
                divisi: dataDispatchID.user?.divisi || null,
            },
            warehouse: {
                id: dataDispatchID.warehouse?.id_warehouse || null,
                name: dataDispatchID.warehouse?.warehouse_name || null,
                code: dataDispatchID.warehouse?.warehouse_code || null,
                type: dataDispatchID.warehouse?.warehouse_type || null,
                status: dataDispatchID.warehouse?.status || null,
                address: dataDispatchID.warehouse?.address || null,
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
exports.createDispatch = async (req, res) => {
    let output;
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            // Create main dispatch record
            const createDispatch = await models.wh_dispatch.create({
                dispatch_code: req.body.dispatch_code,
                id_warehouse: req.body.id_warehouse,
                reference_no: req.body.reference_no,
                dispatch_date: req.body.dispatch_date,
                dispatched_by: req.user.id,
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
            
            // Create multiple dispatch detail records if details exist
            if (req.body.details && Array.isArray(req.body.details) && req.body.details.length > 0) {
                const detailsData = req.body.details.map(detail => ({
                    id_dispatch: createDispatch.id_dispatch,
                    id_msm: id_msm, // Use the same SM ID for all details
                    id_storage: detail.id_storage,
                    batch_no: detail.batch_no,
                    expiry_date: detail.expiry_date,
                    quantity: detail.quantity,
                    dispatch_condition: detail.dispatch_condition,
                    remarks: detail.remarks || '',
                }));
                
                await models.wh_dispatch_detail.bulkCreate(detailsData);
            }
            
            if (createDispatch) {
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
exports.updateDispatch = async (req, res) => {
    let output;
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            // Update main dispatch record
            const updateDispatch = await models.wh_dispatch.update(
                {
                    dispatch_code: req.body.dispatch_code,
                    id_warehouse: req.body.id_warehouse,
                    reference_no: req.body.reference_no,
                    dispatch_date: req.body.dispatch_date,
                    status: req.body.status,
                    remarks: req.body.remarks,
                    updated_at: new Date()
                },
                {
                    where: {
                        id_dispatch: req.body.id_dispatch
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
            
            // Handle dispatch details update
            if (req.body.details && Array.isArray(req.body.details) && req.body.details.length > 0) {
                // Delete existing details to replace with new ones
                await models.wh_dispatch_detail.destroy({
                    where: {
                        id_dispatch: req.body.id_dispatch
                    }
                });
                
                // Insert new details with the automatically fetched id_msm
                const detailsData = req.body.details.map(detail => ({
                    id_dispatch: req.body.id_dispatch,
                    id_msm: id_msm, // Use the same SM ID for all details from the query
                    id_storage: detail.id_storage,
                    batch_no: detail.batch_no,
                    expiry_date: detail.expiry_date,
                    quantity: detail.quantity,
                    condition: detail.condition || 'Good',
                    remarks: detail.remarks || '',
                    created_at: new Date()
                }));
                
                await models.wh_dispatch_detail.bulkCreate(detailsData);
            }
            
            if (updateDispatch) {
                output = {
                    status: {
                        code: 200,
                        message: "Success updating dispatch"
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

// DELETE
// DELETE DATA WAREHOUSE BY ID
exports.deleteDispatch = async (req, res) => {
    let output;
    const errorsFromMiddleware = await customErrorMiddleware(req);
    
    try {
        if (!errorsFromMiddleware) {
            // First delete related dispatch details
            await models.wh_dispatch_detail.destroy({
                where: {
                    id_dispatch: req.body.id_dispatch
                }
            });
            
            // Then delete the main dispatch record
            const deleteDispatch = await models.wh_dispatch.destroy({
                where: {
                    id_dispatch: req.body.id_dispatch
                }
            });
            
            if (deleteDispatch) {
                output = {
                    status: {
                        code: 200,
                        message: "Success deleting dispatch"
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
