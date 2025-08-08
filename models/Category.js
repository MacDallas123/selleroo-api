const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Category = sequelize.define("category", {
    name: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    timestamps : true
})

module.exports = Category;