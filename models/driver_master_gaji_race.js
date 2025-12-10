const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('driver_master_gaji_race', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    CABANG: {
      type: DataTypes.STRING(11),
      allowNull: true
    },
    Jabatan: {
      type: DataTypes.STRING(19),
      allowNull: true
    },
    ' GAJI': {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ' LEMBUR': {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ' HELPER': {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    ' SHIPPER': {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    id_bu_brench: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'driver_master_gaji_race',
    timestamps: false,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id" },
        ]
      },
    ]
  });
};
