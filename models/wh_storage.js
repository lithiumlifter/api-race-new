const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('wh_storage', {
    id_storage: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    code_storage: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    id_warehouse: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    storage_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    rack: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    level: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    position: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Empty','Occupied','Reserved','Maintenance'),
      allowNull: false
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    uom: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    is_active: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    remarks: {
      type: DataTypes.STRING(255),
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'wh_storage',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_storage" },
        ]
      },
    ]
  });
};
