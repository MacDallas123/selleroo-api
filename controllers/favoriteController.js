const { Favorite, Announce, Image, User } = require('../models');

// Ajouter une annonce aux favoris
exports.addFavorite = async (req, res) => {
    try {
        const announce = await Announce.findByPk(req.params.announceId);

        if (!announce) {
            return res.status(404).json({ message: 'Annonce non trouvée' });
        }

        const [favorite, created] = await Favorite.findOrCreate({
            where: {
                userId: req.user.id,
                announceId: announce.id
            }
        });

        if (!created) {
            return res.status(400).json({ message: 'Cette annonce est déjà dans vos favoris' });
        }

        res.status(201).json(favorite);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Récupérer tous les favoris d'un utilisateur
exports.getFavorites = async (req, res) => {
    try {
        const favorites = await Favorite.findAll({
            where: { userId: req.user.id },
            include: [{
                model: Announce,
                include: [
                    { model: Image },
                    { 
                        model: User,
                        attributes: ['id', 'fullname', 'email', 'phone']
                    }
                ]
            }],
            order: [['createdAt', 'DESC']]
        });

        res.json(favorites);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Supprimer un favori
exports.removeFavorite = async (req, res) => {
    try {
        const favorite = await Favorite.findOne({
            where: {
                userId: req.user.id,
                announceId: req.params.announceId
            }
        });

        if (!favorite) {
            return res.status(404).json({ message: 'Favori non trouvé' });
        }

        await favorite.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Vérifier si une annonce est dans les favoris
exports.checkFavorite = async (req, res) => {
    try {
        const favorite = await Favorite.findOne({
            where: {
                userId: req.user.id,
                announceId: req.params.announceId
            }
        });

        res.json({ isFavorite: !!favorite });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};