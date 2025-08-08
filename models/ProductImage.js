const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const ProductImage = sequelize.define("productImage", {
    path: {
        type: DataTypes.STRING,
        allowNull: false
    },
    isMain: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, { timestamps: true });

module.exports = ProductImage;