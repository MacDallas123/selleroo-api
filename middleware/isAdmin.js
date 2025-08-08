/*const jwt = require('jsonwebtoken');

const isAdmin = (req, res, next) => {
  
  try {
    const token = req.headers.authorization.split(' ')[1]; //req.headers['authorization'];
  
    if (!token) {
      return res.status(403).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès refusé. Vous n\'êtes pas un administrateur.' });
    }
    req.userData = { userId: decoded.id, userPhone: decoded.phone, userEmail: decoded.email, role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Jeton d\'accès invalide' });
  }
};*/


const TokenService = require('../services/tokenService');

const isAdmin = (req, res, next) => {
  try {
    // Vérifier le token depuis les headers ou les cookies
    let token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      token = req.cookies?.accessToken;
    }

    if (!token) {
      return res.status(401).json({ error: 'Token d\'accès requis' });
    }

    // Vérifier le token d'accès
    const decodedToken = TokenService.verifyAccessToken(token);
    
    if (!decodedToken) {
      return res.status(401).json({ error: 'Token d\'accès invalide ou expiré' });
    }

    if(decodedToken.role != "ADMIN") {
      return res.status(401).json({ error: "Il vous faut des droits d'administrateurs pour continuer" });
    }
    req.user = {
      id: decodedToken.id,
      email: decodedToken.email,
      phone: decodedToken.phone,
      role: decodedToken.role
    };
    
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Échec de l\'authentification' });
  }
};

module.exports = isAdmin;