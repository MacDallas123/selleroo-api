const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Tag = sequelize.define("tag", {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    }
}, { timestamps: true });

module.exports = Tag;