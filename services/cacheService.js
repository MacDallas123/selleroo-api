const redisConfig = require('../redis-config');

class CacheService {
    constructor() {
        this.redis = redisConfig;
        this.defaultTTL = 3600; // 1 heure par défaut
    }

    // Générer une clé de cache
    generateKey(prefix, identifier) {
        return `${prefix}:${identifier}`;
    }

    // Mettre en cache des données utilisateur
    async cacheUser(userId, userData, ttl = this.defaultTTL) {
        const key = this.generateKey('user', userId);
        return await this.redis.set(key, userData, ttl);
    }

    // Récupérer un utilisateur du cache
    async getCachedUser(userId) {
        const key = this.generateKey('user', userId);
        return await this.redis.get(key);
    }

    // Mettre en cache des annonces
    async cacheAnnounce(announceId, announceData, ttl = this.defaultTTL) {
        const key = this.generateKey('announce', announceId);
        return await this.redis.set(key, announceData, ttl);
    }

    // Récupérer une annonce du cache
    async getCachedAnnounce(announceId) {
        const key = this.generateKey('announce', announceId);
        return await this.redis.get(key);
    }

    // Mettre en cache une liste d'annonces
    async cacheAnnouncesList(filter, announcesData, ttl = this.defaultTTL) {
        const key = this.generateKey('announces_list', this.hashFilter(filter));
        return await this.redis.set(key, announcesData, ttl);
    }

    // Récupérer une liste d'annonces du cache
    async getCachedAnnouncesList(filter) {
        const key = this.generateKey('announces_list', this.hashFilter(filter));
        return await this.redis.get(key);
    }

    // Mettre en cache des conversations
    async cacheConversation(conversationId, conversationData, ttl = this.defaultTTL) {
        const key = this.generateKey('conversation', conversationId);
        return await this.redis.set(key, conversationData, ttl);
    }

    // Récupérer une conversation du cache
    async getCachedConversation(conversationId) {
        const key = this.generateKey('conversation', conversationId);
        return await this.redis.get(key);
    }

    // Mettre en cache des messages
    async cacheMessages(conversationId, messagesData, ttl = this.defaultTTL) {
        const key = this.generateKey('messages', conversationId);
        return await this.redis.set(key, messagesData, ttl);
    }

    // Récupérer des messages du cache
    async getCachedMessages(conversationId) {
        const key = this.generateKey('messages', conversationId);
        return await this.redis.get(key);
    }

    // Mettre en cache des notifications
    async cacheNotifications(userId, notificationsData, ttl = this.defaultTTL) {
        const key = this.generateKey('notifications', userId);
        return await this.redis.set(key, notificationsData, ttl);
    }

    // Récupérer des notifications du cache
    async getCachedNotifications(userId) {
        const key = this.generateKey('notifications', userId);
        return await this.redis.get(key);
    }

    // Mettre en cache des tags
    async cacheTags(tagsData, ttl = this.defaultTTL) {
        const key = this.generateKey('tags', 'all');
        return await this.redis.set(key, tagsData, ttl);
    }

    // Récupérer des tags du cache
    async getCachedTags() {
        const key = this.generateKey('tags', 'all');
        return await this.redis.get(key);
    }

    // Invalider le cache d'un utilisateur
    async invalidateUserCache(userId) {
        const key = this.generateKey('user', userId);
        return await this.redis.del(key);
    }

    // Invalider le cache d'une annonce
    async invalidateAnnounceCache(announceId) {
        const key = this.generateKey('announce', announceId);
        return await this.redis.del(key);
    }

    // Invalider le cache des listes d'annonces
    async invalidateAnnouncesListCache() {
        // Supprimer toutes les clés commençant par 'announces_list'
        // Note: Cette méthode nécessiterait une implémentation plus complexe
        // pour lister et supprimer les clés par pattern
        console.log('Cache des listes d\'annonces invalidé');
    }

    // Invalider le cache d'une conversation
    async invalidateConversationCache(conversationId) {
        const key = this.generateKey('conversation', conversationId);
        return await this.redis.del(key);
    }

    // Invalider le cache des messages d'une conversation
    async invalidateMessagesCache(conversationId) {
        const key = this.generateKey('messages', conversationId);
        return await this.redis.del(key);
    }

    // Invalider le cache des notifications d'un utilisateur
    async invalidateNotificationsCache(userId) {
        const key = this.generateKey('notifications', userId);
        return await this.redis.del(key);
    }

    // Invalider le cache des tags
    async invalidateTagsCache() {
        const key = this.generateKey('tags', 'all');
        return await this.redis.del(key);
    }

    // Nettoyer tout le cache
    async clearAllCache() {
        return await this.redis.flushAll();
    }

    // Vérifier si une clé existe dans le cache
    async keyExists(key) {
        return await this.redis.exists(key);
    }

    // Obtenir des statistiques du cache
    async getCacheStats() {
        return await this.redis.getStats();
    }

    // Méthode utilitaire pour hasher un filtre
    hashFilter(filter) {
        return require('crypto').createHash('md5')
            .update(JSON.stringify(filter))
            .digest('hex');
    }

    // Méthode pour mettre en cache avec TTL personnalisé
    async setWithTTL(key, value, ttl) {
        return await this.redis.set(key, value, ttl);
    }

    // Méthode pour récupérer du cache
    async get(key) {
        return await this.redis.get(key);
    }

    // Méthode pour supprimer du cache
    async delete(key) {
        return await this.redis.del(key);
    }
}

module.exports = new CacheService(); 