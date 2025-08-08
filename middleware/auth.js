const TokenService = require('../services/tokenService');

module.exports = (req, res, next) => {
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