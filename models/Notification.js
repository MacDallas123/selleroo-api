const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const Notification = sequelize.define("notification", {
    type: {
        type: DataTypes.ENUM("APP", "EMAIL", "SMS"),
        allowNull: false
    },
    data: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    readAt: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, { timestamps: true });

module.exports = Notification;