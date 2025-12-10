const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('master_gaji_race', {
    id_master_gaji: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    cabang: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    jabatan: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    gaji: {
      type: DataTypes.STRING(6),
      allowNull: true
    },
    id_bu_brench: {
      type: DataTypes.STRING(4),
      allowNull: true
    },
    lembur: {
      type: DataTypes.STRING(6),
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'master_gaji_race',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_master_gaji" },
        ]
      },
    ]
  });
};
