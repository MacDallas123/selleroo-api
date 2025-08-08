const { DataTypes } = require("sequelize");
const sequelize = require("../sequelize");
const bcrypt = require("bcrypt");

const User = sequelize.define("user", {
    avatar: {
        type: DataTypes.STRING,
        defaultValue: "/avatar/default.png",
        allowNull: true
    },
    fullname: {
        type: DataTypes.STRING,
        allowNull: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
        validate : {
            isEmail: true
        }
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: true
    },
    role: {
        type: DataTypes.ENUM("DEFAULT", "ADMIN", "SELLER", "DELIVERER"),
        defaultValue: "DEFAULT",
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true
    },
    location: {
        type: DataTypes.GEOMETRY("POINT"),
        allowNull: true
    },
    resetCode : {
        type: DataTypes.STRING,
        allowNull: true
    },
    resetCodeExpiresAt: {
        type: DataTypes.DATE,
        allowNull: true
    }
},
{
    hooks: {
        beforeCreate: async (user) => {
            if(user.password)
            {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        },
        beforeUpdate: async (user) => {
            if(user.password)
            {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        }
    },
    timestamps: true,
    paranoid: true,
    deletedAt: true
});

// Méthode pour valider le mot de passe
User.prototype.validPassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

module.exports = User;