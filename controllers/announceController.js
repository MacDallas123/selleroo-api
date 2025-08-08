const { Announce, Image, Tag, User } = require('../models');
const { Op } = require('sequelize');
const cacheService = require('../services/cacheService');

// Créer une nouvelle annonce
exports.createAnnounce = async (req, res) => {
    try {
        const { title, description, tags } = req.body;

        const announce = await Announce.create({
            title,
            description,
            userId: req.user.id,
            expiration: new Date(Date.now() + 3 * 30 * 24 * 60 * 60 * 1000),
        });

        if (tags) {
            const tagObjects = await Promise.all(
                tags.map(tagName => 
                    Tag.findOrCreate({ where: { name: tagName } })
                )
            );
            await announce.setTags(tagObjects.map(tag => tag[0]));
        }

        await cacheService.invalidateAnnouncesListCache();
        res.status(201).json(announce);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Récupérer toutes les annonces avec filtres
exports.getAnnounces = async (req, res) => {
    try {
        const where = {};
        const { type, tags } = req.query;

        if (type) where.type = type;
        if (tags) {
            where.Tags = {
                [Op.contains]: tags.split(',')
            };
        }

        // Récupérer les annonces depuis le cache
        const cachedAnnounces = await cacheService.getCachedAnnouncesList(req.query);
        if (cachedAnnounces) {
            return res.json(cachedAnnounces);
        }

        // Récupérer les annonces depuis la base de données si pas en cache
        const announces = await Announce.findAll({
            where,
            include: [
                { model: Image },
                { model: Tag },
                { model: User, attributes: ['id', 'fullname', 'email', 'phone'] }
            ]
        });

        // Mettre en cache les annonces
        await cacheService.cacheAnnouncesList(req.query, announces, 1800);

        res.json(announces);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer une annonce par ID
exports.getAnnounce = async (req, res) => {
    try {
        const { id } = req.params;

        // Récupérer l'annonce depuis la base de données si pas en cache
        const announce = await Announce.findByPk(id, {
            include: [
                { model: Image },
                { model: Tag },
                { model: User, attributes: ['id', 'fullname', 'email', 'phone'] }
            ]
        });

        if (!announce) {
            return res.status(404).json({ message: 'Annonce non trouvée' });
        }

        // Incrémenter le compteur de vues
        announce.views += 1;
        await announce.save();

        res.json(announce);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Mettre à jour une annonce
exports.updateAnnounce = async (req, res) => {
    try {
        const { id } = req.params;
        const announce = await Announce.findByPk(id);

        if (!announce) {
            return res.status(404).json({ message: 'Annonce non trouvée' });
        }

        if (announce.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        await announce.update(req.body);

        if (req.body.tags) {
            const tags = await Promise.all(
                req.body.tags.map(tagName => 
                    Tag.findOrCreate({ where: { name: tagName } })
                )
            );
            await announce.setTags(tags.map(tag => tag[0]));
        }

        await cacheService.invalidateAnnouncesListCache();

        res.json(announce);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Supprimer une annonce
exports.deleteAnnounce = async (req, res) => {
    try {
        const { id } = req.params;
        const announce = await Announce.findByPk(id);

        if (!announce) {
            return res.status(404).json({ message: 'Annonce non trouvée' });
        }

        if (announce.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        await announce.destroy();

        // Supprimer le cache
        await cacheService.invalidateAnnounceCache(id);

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};