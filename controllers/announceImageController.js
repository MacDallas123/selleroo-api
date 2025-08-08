const { AnnounceImage, Announce } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

// Ajouter une image à une annonce
exports.addImage = async (req, res) => {
    try {
        const announce = await Announce.findByPk(req.params.announceId);
        
        if (!announce) {
            return res.status(404).json({ message: 'Annonce non trouvée' });
        }

        if (announce.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Aucune image fournie' });
        }

        const image = await AnnounceImage.create({
            path: path.join('announces', req.params.announceId, req.file.filename),
            description: req.body.description,
            isMain: req.body.isMain === 'true',
            announceId: announce.id
        });

        // Si c'est l'image principale, mettre à jour les autres images
        if (image.isMain) {
            await AnnounceImage.update(
                { isMain: false },
                { 
                    where: { 
                        announceId: announce.id,
                        id: { [Op.ne]: image.id }
                    }
                }
            );
        }

        res.status(201).json(image);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Supprimer une image
exports.deleteImage = async (req, res) => {
    try {
        const image = await AnnounceImage.findByPk(req.params.id, {
            include: [Announce]
        });

        if (!image) {
            return res.status(404).json({ message: 'Image non trouvée' });
        }

        if (image.announce.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        // Supprimer le fichier physique
        const filePath = path.join('uploads', image.path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            
            // Vérifier si le dossier est vide et le supprimer si c'est le cas
            const dirPath = path.dirname(filePath);
            const files = fs.readdirSync(dirPath);
            if (files.length === 0) {
                fs.rmdirSync(dirPath);
            }
        }

        await image.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Définir l'image principale
exports.setMainImage = async (req, res) => {
    try {
        const image = await AnnounceImage.findByPk(req.params.id, {
            include: [Announce]
        });

        if (!image) {
            return res.status(404).json({ message: 'Image non trouvée' });
        }

        if (image.announce.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Non autorisé' });
        }

        // Mettre à jour toutes les images de l'annonce
        await AnnounceImage.update(
            { isMain: false },
            { where: { announceId: image.announceId } }
        );

        image.isMain = true;
        await image.save();

        res.json(image);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};