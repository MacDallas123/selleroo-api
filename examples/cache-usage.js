const { Announce, User } = require('../models');
const cacheService = require('../services/cacheService');

// Exemple d'utilisation du cache dans un contrôleur d'utilisateurs
class UserControllerExample {
    
    // Récupérer un utilisateur avec cache
    static async getUserById(req, res) {
        try {
            const { id } = req.params;
            
            // Essayer de récupérer depuis le cache
            let user = await cacheService.getCachedUser(id);
            
            if (user) {
                console.log('📦 Utilisateur récupéré depuis le cache');
                return res.json({
                    success: true,
                    data: user,
                    fromCache: true
                });
            }
            
            // Si pas en cache, récupérer depuis la base de données
            const userFromDb = await User.findByPk(id);
            
            if (!userFromDb) {
                return res.status(404).json({
                    success: false,
                    message: 'Utilisateur non trouvé'
                });
            }
            
            // Mettre en cache pour 1 heure
            await cacheService.cacheUser(id, userFromDb, 3600);
            
            res.json({
                success: true,
                data: userFromDb,
                fromCache: false
            });
            
        } catch (error) {
            console.error('Erreur lors de la récupération utilisateur:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur serveur'
            });
        }
    }
    
    // Mettre à jour un utilisateur et invalider le cache
    static async updateUser(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            
            // Mettre à jour en base
            const user = await User.findByPk(id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Utilisateur non trouvé'
                });
            }
            
            await user.update(updateData);
            
            // Invalider le cache de cet utilisateur
            await cacheService.invalidateUserCache(id);
            
            res.json({
                success: true,
                message: 'Utilisateur mis à jour avec succès',
                data: user
            });
            
        } catch (error) {
            console.error('Erreur lors de la mise à jour utilisateur:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur serveur'
            });
        }
    }
}

// Exemple d'utilisation du cache dans un contrôleur d'annonces
class AnnounceControllerExample {
    
    // Récupérer une liste d'annonces avec cache
    static async getAnnounces(req, res) {
        try {
            const { page = 1, limit = 10, category, status } = req.query;
            
            // Créer un filtre pour le cache
            const filter = { page, limit, category, status };
            
            // Essayer de récupérer depuis le cache
            let announces = await cacheService.getCachedAnnouncesList(filter);
            
            if (announces) {
                console.log('📦 Annonces récupérées depuis le cache');
                return res.json({
                    success: true,
                    data: announces,
                    fromCache: true
                });
            }
            
            // Si pas en cache, récupérer depuis la base de données
            const whereClause = {};
            if (category) whereClause.category = category;
            if (status) whereClause.status = status;
            
            const announcesFromDb = await Announce.findAndCountAll({
                where: whereClause,
                limit: parseInt(limit),
                offset: (parseInt(page) - 1) * parseInt(limit),
                order: [['createdAt', 'DESC']]
            });
            
            // Mettre en cache pour 30 minutes
            await cacheService.cacheAnnouncesList(filter, announcesFromDb, 1800);
            
            res.json({
                success: true,
                data: announcesFromDb,
                fromCache: false
            });
            
        } catch (error) {
            console.error('Erreur lors de la récupération des annonces:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur serveur'
            });
        }
    }
    
    // Créer une annonce et invalider le cache
    static async createAnnounce(req, res) {
        try {
            const announceData = req.body;
            
            // Créer l'annonce
            const announce = await Announce.create(announceData);
            
            // Invalider le cache des listes d'annonces
            await cacheService.invalidateAnnouncesListCache();
            
            res.status(201).json({
                success: true,
                message: 'Annonce créée avec succès',
                data: announce
            });
            
        } catch (error) {
            console.error('Erreur lors de la création de l\'annonce:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur serveur'
            });
        }
    }
}

// Exemple d'utilisation du cache pour les conversations
class ConversationControllerExample {
    
    // Récupérer les messages d'une conversation avec cache
    static async getMessages(req, res) {
        try {
            const { conversationId } = req.params;
            
            // Essayer de récupérer depuis le cache
            let messages = await cacheService.getCachedMessages(conversationId);
            
            if (messages) {
                console.log('📦 Messages récupérés depuis le cache');
                return res.json({
                    success: true,
                    data: messages,
                    fromCache: true
                });
            }
            
            // Si pas en cache, récupérer depuis la base de données
            const messagesFromDb = await Message.findAll({
                where: { conversationId },
                order: [['createdAt', 'ASC']],
                include: ['user']
            });
            
            // Mettre en cache pour 15 minutes (messages changent souvent)
            await cacheService.cacheMessages(conversationId, messagesFromDb, 900);
            
            res.json({
                success: true,
                data: messagesFromDb,
                fromCache: false
            });
            
        } catch (error) {
            console.error('Erreur lors de la récupération des messages:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur serveur'
            });
        }
    }
    
    // Envoyer un message et invalider le cache
    static async sendMessage(req, res) {
        try {
            const { conversationId } = req.params;
            const messageData = req.body;
            
            // Créer le message
            const message = await Message.create({
                ...messageData,
                conversationId
            });
            
            // Invalider le cache des messages de cette conversation
            await cacheService.invalidateMessagesCache(conversationId);
            
            res.status(201).json({
                success: true,
                message: 'Message envoyé avec succès',
                data: message
            });
            
        } catch (error) {
            console.error('Erreur lors de l\'envoi du message:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur serveur'
            });
        }
    }
}

module.exports = {
    UserControllerExample,
    AnnounceControllerExample,
    ConversationControllerExample
}; 