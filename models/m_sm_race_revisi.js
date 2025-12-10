const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('m_sm_race_revisi', {
    id_revisi: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    id_msm: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_mpd: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    // Fields yang bisa direvisi
    id_driver: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    nama_driver: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    id_unit: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    kendaraan: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    nopol: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    jenis_kiriman: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    id_rep: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    id_helper: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    berat: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    qty: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    koli: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ikat: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    keterangan: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    sekolah: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    // Status dan tracking
    status_approve: {
      type: DataTypes.ENUM('new', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'new'
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW
    },
    approved_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    rejected_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    rejected_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    alasan_reject: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'm_sm_race_revisi',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_revisi" },
        ]
      },
      {
        name: "id_msm",
        using: "BTREE",
        fields: [
          { name: "id_msm" },
        ]
      },
      {
        name: "status_approve",
        using: "BTREE",
        fields: [
          { name: "status_approve" },
        ]
      },
    ]
  });
};
