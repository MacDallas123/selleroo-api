const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Announce = sequelize.define("announce", {
    title: {
        type: DataTypes.STRING,
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    expiration: {
        type: DataTypes.DATE,
        allowNull: true
    },
    views: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, { timestamps: true });

module.exports = Announce;