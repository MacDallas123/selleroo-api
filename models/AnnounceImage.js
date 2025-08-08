const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");

const AnnounceImage = sequelize.define("accounceImage", {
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

module.exports = AnnounceImage;