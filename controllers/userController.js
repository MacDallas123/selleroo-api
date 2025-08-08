const { User } = require("../models");
const cacheService = require("../services/cacheService");
const fs = require('fs');
const path = require('path');

// get all users
exports.all = async (req, res) => {
    try {
        const users = await User.findAll();
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({
            message : err.message
        });
    }
}

// get any users
exports.get = async (req, res) => {
    const { id } = req.params;
    try {

        const user = await User.findOne({ where: { 'id' : id } });
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({
            message : err.message
        });
    }
}

// create an admin
exports.createAdmin = async (req, res) => {
  try {
    const { fullname, email, phone, password, description } = req.body;

    const newUser = await User.create({ fullname, email, phone, password, description, role: "ADMIN" });

    res.status(201).json({
      message: "Admin créé avec succès",
      user: {
        "id": newUser.id,
        "fullname": newUser.fullname,
        "email": newUser.email,
        "phone": newUser.phone,
        "description": newUser.description,
      }
    });
    
  } catch (err) {
    res.status(400).json({
      message: "Impossible de créé l'admin",
      error: err
    });
  }
}

// create a seller
exports.createSeller = async (req, res) => {
  try {
    const { fullname, email, phone, password, description } = req.body;

    const newUser = await User.create({ fullname, email, phone, password, description, role: "SELLER" });

    res.status(201).json({
      message: "Vendeur créé avec succès",
      user: {
        "id": newUser.id,
        "fullname": newUser.fullname,
        "email": newUser.email,
        "phone": newUser.phone,
        "description": newUser.description,
      }
    });
    
  } catch (err) {
    res.status(400).json({
      message: "Impossible de créé un vendeur",
      error: err
    });
  }
}

// create a delivery person
exports.createDeliverer = async (req, res) => {
  try {
    const { fullname, email, phone, password, description } = req.body;

    let newUser = null;
    if(req.user.role == "SELLER" || req.user.role == "ADMIN")
      newUser = await User.create({ fullname, email, phone, password, description, role: "DELIVERER" });

    res.status(201).json({
      message: "Livreur créé avec succès",
      user: {
        "id": newUser.id,
        "fullname": newUser.fullname,
        "email": newUser.email,
        "phone": newUser.phone,
        "description": newUser.description
      }
    });
    
  } catch (err) {
    res.status(400).json({
      message: "Impossible de créé le livreur",
      error: err
    });
  }
}

// Update user
exports.update = async (req, res) => {

    try {
        const { id } = req.params;
        const { name, email, phone, description } = req.body;
        
        const currentUser = await User.findByPk(id);
        
        if(currentUser != null)
        {
            if(name != null) currentUser.name = name;
            if(email != null) currentUser.email = email;
            if(phone != null) currentUser.phone = phone;
            if(description != null) currentUser.description = description;

            currentUser.save();
            
            res.status(201).json({
              message: "Utilisateur modifié succès",
              user: {
                "id": currentUser.id,
                "name": currentUser.name,
                "email": currentUser.email,
                "phone": currentUser.phone,
                "description": currentUser.description
              }
            });
        } else {
            res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }
  
  
      
    } catch (err) {
      res.status(400).json({
        message: "Impossible de modifier l'utilisateur",
        error: err
      });
    }
}

// Update auth User Profile
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, email, phone, description, address, location, avatar } = req.body;
        
        const currentUser = await User.findByPk(userId);
        
        if(currentUser != null) {
            // Delete previous avatar if exists and new one is provided
            if(avatar && currentUser.avatar) {
                const oldAvatarPath = path.join(__dirname, '../uploads/avatars', currentUser.avatar);
                
                if(fs.existsSync(oldAvatarPath)) {
                    fs.unlinkSync(oldAvatarPath);
                }
            }

            if(name != null) currentUser.name = name;
            if(email != null) currentUser.email = email;
            if(phone != null) currentUser.phone = phone;
            if(description != null) currentUser.description = description;
            if(address != null) currentUser.address = address;
            if(location != null) currentUser.location = location;
            if(avatar != null) currentUser.avatar = avatar;

            await currentUser.save();
            
            res.status(201).json({
                message: "Profil modifié succès",
                user: {
                    "id": currentUser.id,
                    "name": currentUser.name,
                    "email": currentUser.email,
                    "phone": currentUser.phone,
                    "description": currentUser.description,
                    "address": currentUser.address,
                    "location": currentUser.location,
                    "avatar": currentUser.avatar,
                    "role": currentUser.role
                }
            });
        } else {
            res.status(404).json({
                message: "Utilisateur introuvable"
            });
        }
    } catch (err) {
        res.status(400).json({
            message: "Impossible de modifier votre profil",
            error: err
        });
    }
}

// delete any user
exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        const deletedUser = await User.destroy({ where: { 'id' : id } });
        
        if(deletedUser > 0)
        {   
            res.status(200).json({ message: "Utilisateur supprimé avec succès" });
        }
        else res.status(404).json({ message: "utilisateur inexistant" });
    } catch (err) {
        res.status(500).json({
            message : err.message
        });
    }
}

// delete auth user profile
exports.deleteProfile = async (req, res) => {
    const userId = req.user.id;
    try {
        // Get user before deletion to access avatar filename
        const user = await User.findByPk(userId);
        
        if (!user) {
            return res.status(404).json({ message: "Profil inexistant" });
        }

        // Delete avatar file if it exists
        if (user.avatar) {
            const avatarPath = path.join(__dirname, '../uploads/avatars', user.avatar);
            if (fs.existsSync(avatarPath)) {
                fs.unlinkSync(avatarPath);
            }
        }

        // Delete user from database
        const deletedUser = await User.destroy({ where: { 'id': userId } });
        
        if (deletedUser > 0) {   
            res.status(200).json({ message: "Profil supprimé avec succès" });
        }
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
}

exports.changeUserPassword = async (req, res) => {
  try {
        const userId = req.user.id;
        const { password, newPassword } = req.body;
        const user = await User.findOne({ where: { "id": userId } });

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    const isPasswordValid = await user.validPassword(password);
    console.log("PASSWORD", password, "NEWPASSWORD", newPassword, "userId", userId, "VALID", isPasswordValid);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Mot de passe incorrect' });
    }

    if(newPassword != null) user.password = newPassword;

    res.status(200).json({ message: 'Mot de passe modifie avec succes', "user": { "id": user.id, "name": user.name, "email": user.email, "role": user.role } });
  } catch (err) {
    res.status(400).json({ message: "Une erreur innatendue lors de la modification du mot de passe", error: err.message });
  }
}