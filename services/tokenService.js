const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { RefreshToken } = require('../models');
const redisConfig = require('../redis-config');

class TokenService {
    // Générer un token d'accès
    static generateAccessToken(user) {
        return jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                phone: user.phone, 
                role: user.role 
            },
            process.env.JWT_SECRET,
            { expiresIn: '3h' } // Token d'accès expire en 3 heures // Token d'accès expire en 15 minutes (15m)
        );
    }

    // Générer un token de rafraîchissement
    static generateRefreshToken() {
        return crypto.randomBytes(64).toString('hex');
    }

    // Créer et sauvegarder un token de rafraîchissement
    static async createRefreshToken(userId, ipAddress, userAgent) {
        const token = this.generateRefreshToken();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 jours

        const refreshToken = await RefreshToken.create({
            token,
            userId,
            expiresAt,
            ipAddress,
            userAgent
        });

        return refreshToken;
    }

    // Valider un token de rafraîchissement
    static async validateRefreshToken(token) {
        const refreshToken = await RefreshToken.findOne({
            where: {
                token,
                isRevoked: false,
                expiresAt: {
                    [require('sequelize').Op.gt]: new Date()
                }
            },
            include: ['user']
        });

        return refreshToken;
    }

    // Révoquer un token de rafraîchissement
    static async revokeRefreshToken(token) {
        await RefreshToken.update(
            { isRevoked: true },
            { where: { token } }
        );
        
        // Invalider le cache Redis pour ce token
        try {
            await redisConfig.del(`refresh_token:${token}`);
        } catch (error) {
            console.error('Erreur lors de l\'invalidation du cache Redis:', error);
        }
    }

    // Révoquer tous les tokens d'un utilisateur
    static async revokeAllUserTokens(userId) {
        await RefreshToken.update(
            { isRevoked: true },
            { where: { userId } }
        );
        
        // Invalider le cache Redis pour tous les tokens de cet utilisateur
        try {
            const tokens = await RefreshToken.findAll({ where: { userId } });
            for (const token of tokens) {
                await redisConfig.del(`refresh_token:${token.token}`);
            }
        } catch (error) {
            console.error('Erreur lors de l\'invalidation du cache Redis:', error);
        }
    }

    // Nettoyer les tokens expirés
    static async cleanupExpiredTokens() {
        await RefreshToken.destroy({
            where: {
                expiresAt: {
                    [require('sequelize').Op.lt]: new Date()
                }
            }
        });
    }

    // Vérifier si un token d'accès est valide
    static verifyAccessToken(token) {
        try {
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return null;
        }
    }
}

module.exports = TokenService; 