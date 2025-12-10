const core = require('../../config/core.config')
const models = core.models();
const db = require("../../config/db.config");
const customErrorMiddleware = require('../../middleware/middleware.result');
const { Op, Sequelize, where, DATE, fn, literal } = require('sequelize');

exports.getDataStatusRc = async (req, res) => {
   try {
    // Ambil parameter datatable
    const draw = Number.isInteger(+req.query.draw) ? +req.query.draw : 1;
    const start = Number.isInteger(+req.query.start) ? +req.query.start : 0;
    const length = Number.isInteger(+req.query.length) ? +req.query.length : 10;
    const search = typeof req.query.search?.value === 'string' ? req.query.search.value : "";

    const searchQuery = `%${search}%`;

    // Total records tanpa filter
    const [totalData] = await db.query(`
      SELECT COUNT(*) AS total 
      FROM m_sm_retur mr
      LEFT JOIN m_sm msm ON mr.id_msm = msm.id_msm
      LEFT JOIN customer c ON mr.id_customer = c.id_customer
      LEFT JOIN mitra m ON mr.id_mitra = m.id_mitra
      LEFT JOIN kendaraan uk ON mr.id_unit = uk.id
      LEFT JOIN kendaraan_jenis jk ON uk.id_kendaraan_jenis = jk.id_kendaraan_jenis
      LEFT JOIN m_driver d ON mr.id_driver = d.id
    `);

    // Total records dengan filter (search)
    const [totalFiltered] = await db.query(`
      SELECT COUNT(*) AS total 
      FROM m_sm_retur mr
      LEFT JOIN m_sm msm ON mr.id_msm = msm.id_msm
      LEFT JOIN customer c ON mr.id_customer = c.id_customer
      LEFT JOIN mitra m ON mr.id_mitra = m.id_mitra
      LEFT JOIN kendaraan uk ON mr.id_unit = uk.id
      LEFT JOIN kendaraan_jenis jk ON uk.id_kendaraan_jenis = jk.id_kendaraan_jenis
      LEFT JOIN m_driver d ON mr.id_driver = d.id
      WHERE (
        msm.msm LIKE ? OR
        c.nama_perusahaan LIKE ? OR
        m.nama_mitra LIKE ? OR
        uk.no_polisi LIKE ? OR
        d.nama LIKE ?
      )
    `, [searchQuery, searchQuery, searchQuery, searchQuery, searchQuery]);

    // Ambil data sesuai pagination dan filter
    const [data] = await db.query(`
      SELECT
        mr.id_msm_retur,
        mr.no_retur,
        mr.id_msm,
        msm.msm AS msm,
        c.nama_perusahaan AS customer,
        mr.id_mitra,
        m.nama_mitra,
        mr.id_unit,
        uk.no_polisi,
        jk.nama_kendaraan_jenis,
        mr.id_driver,
        d.nama,
        d.no_telp,
        mr.kategori,
        mr.keterangan,
        mr.foto,
        mr.penerima,
        mr.id_pool,
        mr.id_admin,
        mr.date_created
      FROM m_sm_retur mr
      LEFT JOIN m_sm msm ON mr.id_msm = msm.id_msm
      LEFT JOIN customer c ON mr.id_customer = c.id_customer
      LEFT JOIN mitra m ON mr.id_mitra = m.id_mitra
      LEFT JOIN kendaraan uk ON mr.id_unit = uk.id
      LEFT JOIN kendaraan_jenis jk ON uk.id_kendaraan_jenis = jk.id_kendaraan_jenis
      LEFT JOIN m_driver d ON mr.id_driver = d.id
      WHERE (
        msm.msm LIKE ? OR
        c.nama_perusahaan LIKE ? OR
        m.nama_mitra LIKE ? OR
        uk.no_polisi LIKE ? OR
        d.nama LIKE ?
      )
      ORDER BY mr.date_created DESC
      LIMIT ?, ?
    `, [searchQuery, searchQuery, searchQuery, searchQuery, searchQuery, start, length]);

    return res.status(200).json({
      draw,
      recordsTotal: totalData[0]?.total || 0,
      recordsFiltered: totalFiltered[0]?.total || 0,
      data,
    });
  } catch (error) {
    console.error("Error getAllRetur:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

exports.addDataStatus = async (req, res) => {
  try {
    const {
      id_kendaraan,
      no_polisi,
      id_pengemudi,
      nama_driver,
      id_msm,
      kondisi_kendaraan,
      action,
      empty_load,
      keterangan,
      memo,
      customer,
      posisi,
      longitude,
      latitude,
      tujuan,
      foto,
      id_user
    } = req.body;

    if (!id_kendaraan || !id_msm || !action || !keterangan) {
      return res.status(400).json({
        success: false,
        message: 'Field id_kendaraan, id_msm, action, dan keterangan wajib diisi',
      });
    }

    const kendaraanstatus = await models.kendaraanstatus.create({
      id_kendaraan,
      no_polisi,
      id_pengemudi,
      nama_driver,
      id_msm,
      kondisi_kendaraan: kondisi_kendaraan || "No Ready",
      action,
      empty_load,
      keterangan,
      memo,
      customer: customer || "-",
      posisi: posisi || "",
      longitude,
      latitude,
      tujuan,
      foto,
      tgl_update: new Date(),
      id_user: id_user || 0,
      tgl_create: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Data status kendaraan berhasil dibuat',
      data: kendaraanstatus
    });
  } catch (error) {
    console.error('Gagal create kendaraanstatus:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal create kendaraanstatus',
      error: error.message
    });
  }
};

