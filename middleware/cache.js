const cacheService = require('../services/cacheService');

// Middleware pour mettre en cache les réponses
const cacheMiddleware = (ttl = 3600) => {
    return async (req, res, next) => {
        // Ignorer le cache pour les méthodes non-GET
        if (req.method !== 'GET') {
            return next();
        }

        // Générer une clé de cache basée sur l'URL et les paramètres
        const cacheKey = `route:${req.originalUrl}`;
        
        try {
            // Essayer de récupérer depuis le cache
            const cachedData = await cacheService.get(cacheKey);
            
            if (cachedData) {
                console.log(`📦 Cache hit pour: ${req.originalUrl}`);
                return res.json(cachedData);
            }
            
            // Si pas en cache, intercepter la réponse
            const originalSend = res.json;
            res.json = function(data) {
                // Restaurer la méthode originale
                res.json = originalSend;
                
                // Mettre en cache la réponse
                cacheService.setWithTTL(cacheKey, data, ttl)
                    .then(() => console.log(`💾 Cache miss, mis en cache: ${req.originalUrl}`))
                    .catch(err => console.error('Erreur cache:', err));
                
                // Envoyer la réponse
                return originalSend.call(this, data);
            };
            
            next();
        } catch (error) {
            console.error('Erreur middleware cache:', error);
            next();
        }
    };
};

// Middleware pour invalider le cache
const invalidateCache = (pattern) => {
    return async (req, res, next) => {
        try {
            if (pattern) {
                // Invalider le cache selon le pattern
                await cacheService.delete(pattern);
                console.log(`🗑️ Cache invalidé pour pattern: ${pattern}`);
            }
            next();
        } catch (error) {
            console.error('Erreur invalidation cache:', error);
            next();
        }
    };
};

// Middleware pour vérifier le cache sans l'utiliser
const checkCache = () => {
    return async (req, res, next) => {
        const cacheKey = `route:${req.originalUrl}`;
        
        try {
            const exists = await cacheService.keyExists(cacheKey);
            if (exists) {
                console.log(`📦 Cache disponible pour: ${req.originalUrl}`);
            } else {
                console.log(`❌ Pas de cache pour: ${req.originalUrl}`);
            }
            next();
        } catch (error) {
            console.error('Erreur vérification cache:', error);
            next();
        }
    };
};

module.exports = {
    cacheMiddleware,
    invalidateCache,
    checkCache
}; 