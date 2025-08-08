const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Cart = sequelize.define("cart", {
    status: {
        type: DataTypes.ENUM("LOADING", "COMPLETED"),
        allowNull: false,
        defaultValue: "LOADING"
    },
    total: {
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

module.exports = Cart;