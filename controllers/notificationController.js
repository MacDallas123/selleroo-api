const { Notification } = require('../models');
const cacheService = require('../services/cacheService');
const { createClient } = require('redis');
let redisPublisher;

(async () => {
  redisPublisher = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
  await redisPublisher.connect();
})();

// Fonction utilitaire pour publier une notification en temps réel
async function publishNotification(userId, notification) {
  if (!redisPublisher) return;
  await redisPublisher.publish(`notifications:user:${userId}`, JSON.stringify(notification));
  console.log("NOTIFICATION PUBLISHED", redisPublisher);
}

// Exemple d'utilisation dans la création d'une notification :
// await publishNotification(userId, { type: 'message', content: 'Vous avez un nouveau message !' });

// Créer une nouvelle notification
exports.createNotification = async (req, res) => {
    try {
        const { userId } = req.params;
        const { type = "APP", data } = req.body;

        const notification = await Notification.create({ type, data, userId });

        if(type == "APP") {
            await publishNotification(userId, { "type" : "message", content: data });
        }

        res.status(201).json(notification);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Récupérer toutes les notifications d'un utilisateur
exports.getNotifications = async (req, res) => {
    try {
        const cachedNotifications = await cacheService.getCachedNotifications(req.user.id);
        if(cachedNotifications) return res.json(cachedNotifications);
        
        const notifications = await Notification.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']]
        });

        await cacheService.cacheNotifications(req.user.id, notifications);
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Marquer une notification comme lue
exports.markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification non trouvée' });
        }

        if (notification.userId !== req.user.id) {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        notification.readAt = new Date();
        await notification.save();

        res.json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Marquer toutes les notifications comme lues
exports.markAllAsRead = async (req, res) => {
    try {
        await Notification.update(
            { readAt: new Date() },
            { 
                where: { 
                    userId: req.user.id,
                    readAt: null
                }
            }
        );

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer une notification
exports.deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification non trouvée' });
        }

        if (notification.userId !== req.user.id) {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        await notification.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer toutes les notifications lues
exports.deleteReadNotifications = async (req, res) => {
    try {
        await Notification.destroy({
            where: { 
                userId: req.user.id,
                readAt: { [Op.ne]: null }
            }
        });

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};