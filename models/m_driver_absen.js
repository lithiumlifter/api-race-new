const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('m_driver_absen', {
    id_absen: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    id_absen_harian: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    id_driver: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    divisi: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    jenis_absen: {
      type: DataTypes.ENUM('lapangan','kantor'),
      allowNull: true
    },
    no_hp: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    absen: {
      type: DataTypes.ENUM('in','out'),
      allowNull: false
    },
    lon: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    lat: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    id_bu_brench: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    foto: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    approve_pusat: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    date_absensi: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    date_added: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.Sequelize.fn('current_timestamp')
    }
  }, {
    sequelize,
    tableName: 'm_driver_absen',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_absen" },
        ]
      },
    ]
  });
};
