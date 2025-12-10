const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('m_driver_gaji', {
    id_driver_gaji: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    tgl_start: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    tgl_end: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'm_driver_gaji',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_driver_gaji" },
        ]
      },
    ]
  });
};
