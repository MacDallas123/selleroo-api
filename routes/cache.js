const express = require('express');
const router = express.Router();
const cacheService = require('../services/cacheService');
const isAdmin = require('../middleware/isAdmin');

// Route pour obtenir les statistiques du cache
router.get('/stats', isAdmin, async (req, res) => {
    try {
        const stats = await cacheService.getCacheStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des stats cache:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des statistiques du cache'
        });
    }
});

// Route pour vider tout le cache
router.delete('/clear', isAdmin, async (req, res) => {
    try {
        const result = await cacheService.clearAllCache();
        res.json({
            success: true,
            message: 'Cache vidé avec succès',
            data: result
        });
    } catch (error) {
        console.error('Erreur lors du vidage du cache:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du vidage du cache'
        });
    }
});

// Route pour supprimer une clé spécifique du cache
router.delete('/key/:key', isAdmin, async (req, res) => {
    try {
        const { key } = req.params;
        const result = await cacheService.delete(key);
        
        if (result) {
            res.json({
                success: true,
                message: `Clé "${key}" supprimée du cache`
            });
        } else {
            res.status(404).json({
                success: false,
                message: `Clé "${key}" non trouvée dans le cache`
            });
        }
    } catch (error) {
        console.error('Erreur lors de la suppression de la clé cache:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression de la clé'
        });
    }
});

// Route pour obtenir une valeur du cache
router.get('/key/:key', isAdmin, async (req, res) => {
    try {
        const { key } = req.params;
        const value = await cacheService.get(key);
        
        if (value !== null) {
            res.json({
                success: true,
                data: {
                    key,
                    value,
                    exists: true
                }
            });
        } else {
            res.status(404).json({
                success: false,
                message: `Clé "${key}" non trouvée dans le cache`,
                data: {
                    key,
                    exists: false
                }
            });
        }
    } catch (error) {
        console.error('Erreur lors de la récupération de la clé cache:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de la clé'
        });
    }
});

// Route pour mettre une valeur en cache
router.post('/key/:key', isAdmin, async (req, res) => {
    try {
        const { key } = req.params;
        const { value, ttl = 3600 } = req.body;
        
        if (!value) {
            return res.status(400).json({
                success: false,
                message: 'La valeur est requise'
            });
        }
        
        const result = await cacheService.setWithTTL(key, value, ttl);
        
        if (result) {
            res.json({
                success: true,
                message: `Clé "${key}" mise en cache avec succès`,
                data: {
                    key,
                    ttl
                }
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la mise en cache'
            });
        }
    } catch (error) {
        console.error('Erreur lors de la mise en cache:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise en cache'
        });
    }
});

// Route pour invalider le cache des utilisateurs
router.delete('/users/:userId', isAdmin, async (req, res) => {
    try {
        const { userId } = req.params;
        const result = await cacheService.invalidateUserCache(userId);
        
        res.json({
            success: true,
            message: `Cache utilisateur ${userId} invalidé`,
            data: result
        });
    } catch (error) {
        console.error('Erreur lors de l\'invalidation du cache utilisateur:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'invalidation du cache'
        });
    }
});

// Route pour invalider le cache des annonces
router.delete('/announces/:announceId', isAdmin, async (req, res) => {
    try {
        const { announceId } = req.params;
        const result = await cacheService.invalidateAnnounceCache(announceId);
        
        res.json({
            success: true,
            message: `Cache annonce ${announceId} invalidé`,
            data: result
        });
    } catch (error) {
        console.error('Erreur lors de l\'invalidation du cache annonce:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'invalidation du cache'
        });
    }
});

// Route pour invalider le cache des conversations
router.delete('/conversations/:conversationId', isAdmin, async (req, res) => {
    try {
        const { conversationId } = req.params;
        const result = await cacheService.invalidateConversationCache(conversationId);
        
        res.json({
            success: true,
            message: `Cache conversation ${conversationId} invalidé`,
            data: result
        });
    } catch (error) {
        console.error('Erreur lors de l\'invalidation du cache conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de l\'invalidation du cache'
        });
    }
});

module.exports = router; 