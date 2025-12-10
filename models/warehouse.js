const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('warehouse', {
    id_warehouse: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    warehouse_code: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    warehouse_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    warehouse_type: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    id_bu_brench: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    status: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    city: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    state: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    latitude: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    longitude: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    max_capacity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    warehouse_area: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    rack_count: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'warehouse',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_warehouse" },
        ]
      },
    ]
  });
};
