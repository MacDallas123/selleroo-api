const { Tag, Announce } = require('../models');
const cacheService = require('../services/cacheService');

// Créer un nouveau tag
exports.createTag = async (req, res) => {
    try {
        const [tag, created] = await Tag.findOrCreate({
            where: { name: req.body.name }
        });

        if (!created) {
            return res.status(400).json({ message: 'Ce tag existe déjà' });
        }

        await cacheService.cacheT
        res.status(201).json(tag);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Récupérer tous les tags
exports.getTags = async (req, res) => {
    try {
        const tags = await Tag.findAll({
            include: [{
                model: Announce,
                attributes: ['id']
            }],
            order: [['name', 'ASC']]
        });

        // Ajouter le compte d'annonces pour chaque tag
        const tagsWithCount = tags.map(tag => ({
            id: tag.id,
            name: tag.name,
            announceCount: tag.announces.length
        }));

        res.json(tagsWithCount);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Récupérer les annonces par tag
exports.getAnnouncesByTag = async (req, res) => {
    try {
        const tag = await Tag.findOne({
            where: { name: req.params.tagName },
            include: [{
                model: Announce,
                include: ['images', 'user']
            }]
        });

        if (!tag) {
            return res.status(404).json({ message: 'Tag non trouvé' });
        }

        res.json(tag.announces);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un tag
exports.deleteTag = async (req, res) => {
    try {
        const tag = await Tag.findByPk(req.params.id);

        if (!tag) {
            return res.status(404).json({ message: 'Tag non trouvé' });
        }

        // Vérifier si l'utilisateur est un administrateur
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        await tag.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Fusionner des tags
exports.mergeTags = async (req, res) => {
    try {
        const { sourceTagId, targetTagId } = req.body;

        // Vérifier si l'utilisateur est un administrateur
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        const sourceTag = await Tag.findByPk(sourceTagId);
        const targetTag = await Tag.findByPk(targetTagId);

        if (!sourceTag || !targetTag) {
            return res.status(404).json({ message: 'Un ou plusieurs tags non trouvés' });
        }

        // Récupérer toutes les annonces du tag source
        const announces = await sourceTag.getAnnounces();

        // Ajouter ces annonces au tag cible
        await targetTag.addAnnounces(announces);

        // Supprimer le tag source
        await sourceTag.destroy();

        res.json(targetTag);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};