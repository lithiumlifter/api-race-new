const ExcelJS = require('exceljs');
const { query } = require('../../config/db.config');

exports.exportExcel = async (req, res) => {
  const bu = req.query.bu || null;
  const brench = req.query.brench || null;
  const mulai = req.query.mulai;
  const selesai = req.query.selesai;

  if (!mulai || !selesai) {
    return res.status(400).json({ message: "Parameter 'mulai' dan 'selesai' wajib diisi." });
  }

  let sql = `SELECT 
    a.id_msm, a.msm, DATE(a.tgl_muat) AS tgl_muat,
    b.id_unit, b.id_mpd, b.id_mp, c.msp, c.service,
    d.kota as muat, e.kota as bongkar, f.id_mitra, c.id_sales, c.top,
    a.id_bu, a.tgl_terima_inv, f.nama_mitra as pickup, a.pickup_nopol, a.pickup_supir,
    h.jenis_kepemilikan, h.jenis_kendaraan, m.nama_mitra as mitra_1, a.nopol, a.supir,
    n.nama_mitra as mitra_2, a.nopol_2, a.supir_2, s.code_bu_brench,
    b.harga, b.harga_muat, b.harga_bongkar, b.total, b.kendaraan,
    k.total_tagihan, l.no_invoice_ar, l.tgl_create as inv_create_date,
    p.tgl_terima_invoice, p.receivesj_ops, p.no_invoice_ap, p.tgl_invoice_ap as ap_create_date,
    p.no_invoice_mitra, u.nama_perusahaan, x.kendaraan_operasional, 
    v.nama_lengkap as penginput_ar, o.subtotal as total_ap, 
    t.nama_lengkap as nama_sales, y.lead_time, ms.shipment,
    MAX(IF (r.divisi = 'operasional', r.date_added, 0)) AS date_ops,
    MAX(IF (r.divisi = 'ap', r.date_added, 0)) AS date_ap,
    MAX(IF (r.divisi = 'ar', r.date_added, 0)) AS date_ar,
    MAX(IF (r.tolak_user IS NOT NULL, r.tolak_tgl, 0)) AS date_ar_tolak,
    MAX(IF (r.divisi = 'operasional', r.diserahkan, 0)) AS sjsendops,
    MAX(IF (w.action = 1, w.tgl_update, 0)) AS tgl_1,
    MAX(IF (w.action = 2, w.tgl_update, 0)) AS tgl_2,
    MAX(IF (w.action = 3, w.tgl_update, 0)) AS tgl_3,
    MAX(IF (w.action = 5, w.tgl_update, 0)) AS tgl_5,
    MAX(IF (w.action = 9, w.tgl_update, 0)) AS tgl_9,
    a.berat, a.qty, a.koli
  FROM m_sm a
  INNER JOIN m_pengadaan_detail b ON b.id_mpd = a.id_mpd
  INNER JOIN m_pengadaan c ON c.id_mp = b.id_mp AND c.status IN (1,2)
  INNER JOIN m_status_order x ON x.id_mp = c.id_mp AND x.kendaraan_purchasing = 'Y'
  INNER JOIN customer u ON u.id_customer = c.id_customer
  LEFT JOIN alamat d ON d.id = b.id_almuat
  LEFT JOIN alamat e ON e.id = b.id_albongkar
  LEFT JOIN mitra f ON f.id_mitra = a.id_mitra_pickup
  LEFT JOIN mitra m ON m.id_mitra = a.id_mitra
  LEFT JOIN mitra n ON n.id_mitra = a.id_mitra_2
  LEFT JOIN m_driver g ON g.id = b.id_supir
  LEFT JOIN kendaraan h ON h.id = a.id_unit
  LEFT JOIN m_ar_detail k ON k.id_msm = a.id_msm
  LEFT JOIN m_ar l ON l.id_ar = k.id_ar
  LEFT JOIN m_ap_detail o ON o.id_msm = a.id_msm
  LEFT JOIN m_ap p ON p.id_ap = o.id_ap
  LEFT JOIN users t ON t.id = c.id_sales
  LEFT JOIN m_bu q ON q.id_bu = t.id_bu
  LEFT JOIN m_bu_brench s ON s.id_bu_brench = t.id_bu_brench
  LEFT JOIN m_sm_receive r ON r.id_msm = a.id_msm
  LEFT JOIN users v ON v.id = l.id_admin
  LEFT JOIN kendaraanstatus w ON w.id_msm = a.id_msm AND w.action = '9'
  LEFT JOIN m_tarif_customer z ON z.id_tarif_customer = b.id_price_customer
  LEFT JOIN m_tarif_eureka y ON y.id_tarif_eureka = z.id_tarif_eureka
  LEFT JOIN m_shipment ms ON ms.id = b.shipment
  WHERE a.status_pembatalan = 0 AND a.is_deleted = 0
    AND (a.tgl_muat BETWEEN ? AND ?)`;

  const params = [mulai, selesai];

  if (bu !== null) {
    sql += " AND q.id_bu = ?";
    params.push(bu);
  }

  if (brench !== null) {
    sql += " AND s.id_bu_brench = ?";
    params.push(brench);
  }

  try {
    const rows = await query(sql, params);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Monitoring');

    if (rows.length === 0) {
      worksheet.addRow(['Tidak ada data ditemukan untuk filter tersebut.']);
    } else {
      const headers = Object.keys(rows[0]);
      worksheet.addRow(headers);

      rows.forEach(row => {
        worksheet.addRow(headers.map(h => row[h]));
      });
    }

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${new Date().toISOString().split('T')[0]}_monitoring_bysm.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('❌ Error saat export Excel:', err.message);
    res.status(500).json({ message: 'Gagal mengekspor data', error: err.message });
  }
}