const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Favorite = sequelize.define("favorite", {}, {
    timestamps: true
});

module.exports = Favorite;