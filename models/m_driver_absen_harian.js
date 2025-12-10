const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('m_driver_absen_harian', {
    id_absen_harian: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    id_driver: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    driver: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    sale: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    approver_user: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    approved_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    is_lembur: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    date_absensi: {
      type: DataTypes.DATEONLY,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'm_driver_absen_harian',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_absen_harian" },
        ]
      },
    ]
  });
};
