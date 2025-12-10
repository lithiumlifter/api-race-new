const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('m_tarif_race', {
    id_tarif: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    kode_tarif: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    id_bu_brench: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_muat_kota: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_tujuan_kota: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_kendaraan_jenis: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    service_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    via: {
      type: DataTypes.ENUM('darat','laut','udara'),
      allowNull: false
    },
    distance: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    jenis_kiriman: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    ritase: {
      type: DataTypes.DECIMAL(1,1),
      allowNull: false
    },
    amount: {
      type: DataTypes.BIGINT,
      allowNull: false
    },
    percent: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    tarif: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Y','N'),
      allowNull: false
    },
    date_created: {
      type: DataTypes.DATE,
      allowNull: false
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'm_tarif_race',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_tarif" },
        ]
      },
    ]
  });
};
