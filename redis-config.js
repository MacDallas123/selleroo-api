const redis = require('redis');
require('dotenv').config();

class RedisConfig {
    constructor() {
        this.client = null;
        this.isConnected = false;
    }

    // Initialiser la connexion Redis
    async connect() {
        try {
            // Configuration Redis avec options de reconnexion
            this.client = redis.createClient({
                url: process.env.REDIS_URL || 'redis://localhost:6379',
                socket: {
                    reconnectStrategy: (retries) => {
                        if (retries > 10) {
                            console.error('Trop de tentatives de reconnexion Redis');
                            return new Error('Trop de tentatives de reconnexion');
                        }
                        return Math.min(retries * 100, 3000);
                    },
                    connectTimeout: 10000,
                    lazyConnect: true
                },
                retryDelayOnFailover: 100,
                maxRetriesPerRequest: 3
            });

            // Gestion des événements Redis
            this.client.on('connect', () => {
                console.log('✅ Connexion Redis établie');
                this.isConnected = true;
            });

            this.client.on('ready', () => {
                console.log('✅ Redis prêt à recevoir des commandes');
            });

            this.client.on('error', (err) => {
                console.error('❌ Erreur Redis:', err);
                this.isConnected = false;
            });

            this.client.on('reconnecting', () => {
                console.log('🔄 Reconnexion Redis en cours...');
            });

            this.client.on('end', () => {
                console.log('🔌 Connexion Redis fermée');
                this.isConnected = false;
            });

            // Connexion au serveur Redis
            await this.client.connect();
            
            return this.client;
        } catch (error) {
            console.error('❌ Erreur lors de la connexion Redis:', error);
            throw error;
        }
    }

    // Fermer la connexion Redis
    async disconnect() {
        try {
            if (this.client && this.isConnected) {
                await this.client.quit();
                console.log('🔌 Connexion Redis fermée proprement');
            }
        } catch (error) {
            console.error('❌ Erreur lors de la fermeture Redis:', error);
        }
    }

    // Vérifier si la connexion est active
    isConnected() {
        return this.isConnected && this.client;
    }

    // Obtenir le client Redis
    getClient() {
        return this.client;
    }

    // Méthodes utilitaires pour le cache
    async set(key, value, ttl = 3600) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis non connecté');
            }
            
            const serializedValue = typeof value === 'object' 
                ? JSON.stringify(value) 
                : value.toString();
                
            await this.client.setEx(key, ttl, serializedValue);
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde Redis:', error);
            return false;
        }
    }

    async get(key) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis non connecté');
            }
            
            const value = await this.client.get(key);
            if (!value) return null;
            
            // Essayer de parser comme JSON, sinon retourner la valeur brute
            try {
                return JSON.parse(value);
            } catch {
                return value;
            }
        } catch (error) {
            console.error('❌ Erreur lors de la récupération Redis:', error);
            return null;
        }
    }

    async del(key) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis non connecté');
            }
            
            await this.client.del(key);
            return true;
        } catch (error) {
            console.error('❌ Erreur lors de la suppression Redis:', error);
            return false;
        }
    }

    async exists(key) {
        try {
            if (!this.isConnected) {
                throw new Error('Redis non connecté');
            }
            
            const result = await this.client.exists(key);
            return result === 1;
        } catch (error) {
            console.error('❌ Erreur lors de la vérification Redis:', error);
            return false;
        }
    }

    // Méthode pour nettoyer le cache
    async flushAll() {
        try {
            if (!this.isConnected) {
                throw new Error('Redis non connecté');
            }
            
            await this.client.flushAll();
            console.log('🧹 Cache Redis vidé');
            return true;
        } catch (error) {
            console.error('❌ Erreur lors du vidage Redis:', error);
            return false;
        }
    }

    // Méthode pour obtenir des statistiques
    async getStats() {
        try {
            if (!this.isConnected) {
                throw new Error('Redis non connecté');
            }
            
            const info = await this.client.info();
            return {
                connected: this.isConnected,
                info: info
            };
        } catch (error) {
            console.error('❌ Erreur lors de la récupération des stats Redis:', error);
            return { connected: false, error: error.message };
        }
    }
}

// Instance singleton
const redisConfig = new RedisConfig();

module.exports = redisConfig;
