const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const { Op } = require('sequelize');
const { User, RefreshToken } = require('../models');
const TokenService = require('../services/tokenService');

exports.register = async (req, res) => {
  try {
    const { fullname, email, phone, password, description, address, location, role = "DEFAULT" } = req.body;
    
    // Create user data object
    const userData = { 
      fullname, 
      email, 
      phone, 
      password, 
      description,
      address,
      location,/*: {
        type: "Point",
        coordinates: [location.lng, location.lat]
      },*/
      role
    };

    if(role !== "DEFAULT" && role !== "SELLER") {
      return res.status(403).json({ message: 'Vous ne pouvez pas creer ce type de compte' });
    }
    
    // If avatar file was uploaded, add the path to userData
    if (req.file) {
      userData.avatar = req.file.path;
    }

    const newUser = await User.create(userData);

    res.status(201).json({
      message: "Utilisateur créé avec succès",
      user: {
        "id": newUser.id,
        "fullname": newUser.fullname,
        "phone": newUser.phone,
        "email": newUser.email,
        "avatar": newUser.avatar,
        "description": newUser.description,
        "address": newUser.address,
        "location": newUser.location,
        "role": newUser.role
      }
    });
    
  } catch (err) {
    res.status(400).json({
      message: "Impossible de créer l'utilisateur",
      error: err
    });
  }
}

exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const user = await User.findOne({ where: { [Op.or]: [{ email: identifier }, { phone: identifier }] } });

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    const isPasswordValid = await user.validPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Mot de passe incorrect' });
    }

    // Générer les tokens
    const accessToken = TokenService.generateAccessToken(user);
    const refreshToken = await TokenService.createRefreshToken(
      user.id, 
      req.ip, 
      req.get('User-Agent')
    );

    // Définir les cookies
    res.cookie("accessToken", accessToken, {
      maxAge: 15 * 60 * 1000, // 15 minutes
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.cookie("refreshToken", refreshToken.token, {
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.status(200).json({ 
      message: 'Connexion réussie', 
      user: { 
        id: user.id, 
        fullname: user.fullname, 
        email: user.email, 
        phone: user.phone,
        avatar: user.avatar,
        role: user.role 
      },
      accessToken,
      refreshToken: refreshToken.token
    });
  } catch (err) {
    res.status(400).json({ message: "Une erreur s'est produite pendant la connexion", error: err.message });
  }
}

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({ message: 'Token de rafraîchissement requis' });
    }

    // Valider le token de rafraîchissement
    const validRefreshToken = await TokenService.validateRefreshToken(refreshToken);
    
    if (!validRefreshToken) {
      return res.status(401).json({ message: 'Token de rafraîchissement invalide ou expiré' });
    }

    // Générer un nouveau token d'accès
    const newAccessToken = TokenService.generateAccessToken(validRefreshToken.user);

    // Mettre à jour le cookie
    res.cookie("accessToken", newAccessToken, {
      maxAge: 15 * 60 * 1000, // 15 minutes
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.status(200).json({ 
      message: 'Token rafraîchi avec succès',
      accessToken: newAccessToken
    });
  } catch (err) {
    res.status(400).json({ message: "Une erreur s'est produite lors du rafraîchissement", error: err.message });
  }
}

exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    // Révoquer le token de rafraîchissement
    if (refreshToken) {
      await TokenService.revokeRefreshToken(refreshToken);
    }

    // Supprimer les cookies
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.status(200).json({ message: 'Déconnexion réussie' });
  } catch (err) {
    res.status(400).json({ message: "Une erreur s'est produite pendant la déconnexion", error: err.message });
  }
}

exports.logoutAll = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Révoquer tous les tokens de l'utilisateur
    await TokenService.revokeAllUserTokens(userId);

    // Supprimer les cookies
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Strict'
    });

    res.status(200).json({ message: 'Déconnexion de tous les appareils réussie' });
  } catch (err) {
    res.status(400).json({ message: "Une erreur s'est produite", error: err.message });
  }
}

// Configuration Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
  }
});

// Fonction pour générer un code à 10 chiffres
function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Route pour envoyer le code de réinitialisation
exports.sendResetCode = async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
      return res.status(400).json({ error: 'Email requis' });
  }

  try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
          return res.status(404).json({ error: "Cet email n'est associé à aucun compte" });
      }

      const code = generateCode();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Update user with new reset code
      user.resetCode = code;
      user.resetCodeExpiresAt = expiresAt;
      await user.save();

      // Envoyer l'email
      const mailOptions = {
          from: `"${process.env.FROM_EMAIL_NAME}" <${process.env.FROM_EMAIL_ADDRESS}>`,
          to: email,
          subject: 'Réinitialisation de votre mot de passe',
          text: `Votre code de réinitialisation est : ${code}\nCe code expirera dans 15 minutes.`,
          html: `
              <p>Votre code de réinitialisation est :
                <strong>${code}</strong></p>
              <p>Ce code expirera dans 15 minutes.</p>
          `
      };

      await transporter.sendMail(mailOptions);
      
      return res.json({ 
          success: true,
          message: 'Code envoyé avec succès'
      });
  } catch (error) {
      console.error('Erreur:', error);
      res.status(500).json({ error: 'Erreur lors de l\'envoi du code' });
  }
}

// Route pour verifier le code envoye par mail
exports.verifyCode = async (req, res) => {
  const { email, code } = req.body;
  
  if (!email || !code ) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
  }

  try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
          return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      // Check if code is valid and not expired
      if (!user.resetCode || user.resetCode !== code || new Date() > user.resetCodeExpiresAt) {
          return res.status(400).json({ error: 'Code invalide ou expiré' });
      }

      res.json({ 
          success: true,
          message: 'Le code correspond bien a celui attendu'
      });
  } catch (error) {
      console.error('Erreur:', error);
      res.status(500).json({ error: 'Erreur lors de la verification' });
  }
}

// Route pour réinitialiser le mot de passe
exports.resetPassword = async (req, res) => {
  const { email, code, newPassword } = req.body;
  
  if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
  }

  try {
      const user = await User.findOne({ where: { email } });
      if (!user) {
          return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      // Check if code is valid and not expired
      if (!user.resetCode || user.resetCode !== code || new Date() > user.resetCodeExpiresAt) {
          return res.status(400).json({ error: 'Code invalide ou expiré' });
      }

      // Update password and clear reset code fields
      user.password = newPassword;
      user.resetCode = null;
      user.resetCodeExpiresAt = null;
      await user.save();

      // Révoquer tous les tokens de l'utilisateur pour forcer une nouvelle connexion
      await TokenService.revokeAllUserTokens(user.id);

      res.json({ 
          success: true,
          message: 'Mot de passe réinitialisé avec succès'
      });
  } catch (error) {
      console.error('Erreur:', error);
      res.status(500).json({ error: 'Erreur lors de la réinitialisation' });
  }
}