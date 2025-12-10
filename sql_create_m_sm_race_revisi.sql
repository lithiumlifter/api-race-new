-- SQL untuk membuat tabel m_sm_race_revisi
-- Tabel untuk menyimpan permintaan revisi mapping SM

CREATE TABLE IF NOT EXISTS `m_sm_race_revisi` (
  `id_revisi` INT(11) NOT NULL AUTO_INCREMENT,
  `id_msm` INT(11) NOT NULL COMMENT 'ID Surat Muat yang akan direvisi',
  `id_mpd` INT(11) NOT NULL COMMENT 'ID Pengadaan Detail',
  
  -- Fields yang bisa direvisi
  `id_driver` INT(11) NULL DEFAULT NULL COMMENT 'ID Driver baru',
  `nama_driver` VARCHAR(100) NULL DEFAULT NULL COMMENT 'Nama Driver baru',
  `id_unit` INT(11) NULL DEFAULT NULL COMMENT 'ID Kendaraan baru',
  `kendaraan` VARCHAR(50) NULL DEFAULT NULL COMMENT 'Nama/Jenis Kendaraan baru',
  `nopol` VARCHAR(20) NULL DEFAULT NULL COMMENT 'Nomor Polisi baru',
  `jenis_kiriman` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Jenis Kiriman baru',
  `id_rep` INT(11) NULL DEFAULT NULL COMMENT 'ID Rep baru',
  `id_helper` INT(11) NULL DEFAULT NULL COMMENT 'ID Helper baru',
  `berat` INT(11) NULL DEFAULT NULL COMMENT 'Berat baru',
  `qty` INT(11) NULL DEFAULT NULL COMMENT 'Quantity baru',
  `koli` INT(11) NULL DEFAULT NULL COMMENT 'Koli baru',
  `ikat` INT(11) NULL DEFAULT NULL COMMENT 'Ikat baru',
  `keterangan` TEXT NULL DEFAULT NULL COMMENT 'Keterangan baru',
  `sekolah` VARCHAR(255) NULL DEFAULT NULL COMMENT 'Sekolah Tujuan',
  
  -- Status dan tracking
  `status_approve` ENUM('new', 'approved', 'rejected') NOT NULL DEFAULT 'new' COMMENT 'Status persetujuan revisi',
  `created_by` INT(11) NOT NULL COMMENT 'User yang membuat revisi',
  `created_at` DATETIME NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Waktu revisi dibuat',
  `approved_by` INT(11) NULL DEFAULT NULL COMMENT 'User yang approve revisi',
  `approved_at` DATETIME NULL DEFAULT NULL COMMENT 'Waktu revisi disetujui',
  `rejected_by` INT(11) NULL DEFAULT NULL COMMENT 'User yang reject revisi',
  `rejected_at` DATETIME NULL DEFAULT NULL COMMENT 'Waktu revisi ditolak',
  `alasan_reject` TEXT NULL DEFAULT NULL COMMENT 'Alasan penolakan revisi',
  
  PRIMARY KEY (`id_revisi`),
  INDEX `id_msm` (`id_msm`) USING BTREE,
  INDEX `status_approve` (`status_approve`) USING BTREE,
  
  CONSTRAINT `fk_revisi_msm` FOREIGN KEY (`id_msm`) REFERENCES `m_sm` (`id_msm`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_revisi_mpd` FOREIGN KEY (`id_mpd`) REFERENCES `m_pengadaan_detail` (`id_mpd`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_revisi_driver` FOREIGN KEY (`id_driver`) REFERENCES `m_driver` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_revisi_unit` FOREIGN KEY (`id_unit`) REFERENCES `kendaraan` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_revisi_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_revisi_approved_by` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_revisi_rejected_by` FOREIGN KEY (`rejected_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel untuk menyimpan permintaan revisi mapping SM';

