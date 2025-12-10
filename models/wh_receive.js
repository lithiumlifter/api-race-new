const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('wh_receive', {
    id_receive: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    receive_code: {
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
    receive_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    received_by: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Pending','Completed','Cancelled'),
      allowNull: false
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    sequelize,
    tableName: 'wh_receive',
    timestamps: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id_receive" },
        ]
      },
    ]
  });
};
