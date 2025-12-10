const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('wh_dispatch', {
    id_dispatch: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    dispatch_code: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    id_warehouse: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    reference_no: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    dispatch_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    dispatched_by: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Pending','Shipped','Delivered','Cancelled'),
      allowNull: false
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'wh_dispatch',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_dispatch" },
        ]
      },
    ]
  });
};
