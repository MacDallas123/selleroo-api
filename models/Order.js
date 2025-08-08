const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Order = sequelize.define("Order", {
    deliveryLocation: {
        type: DataTypes.GEOMETRY('POINT'),
        allowNull: true
    },
    deliveryAddress : {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM("PENDING", "ACCEPTED", "REJECTED", "CANCELLED", "DELIVERED"),
        allowNull: false,
        defaultValue: "PENDING"
    },
    total : {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0
        }
    }
}, {
    timestamps: true
});

module.exports = Order;