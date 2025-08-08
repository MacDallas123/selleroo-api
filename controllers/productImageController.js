const { ProductImage, Product } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

// Add an image to a product
exports.addImage = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.productId);
        
        if (!product) {
            return res.status(404).json({ message: 'Produit non trouvé' });
        }

        // Check if admin or owner (if you have user authentication)
        // if (req.user && req.user.role !== 'ADMIN') {
        //     return res.status(403).json({ message: 'Non autorisé' });
        // }

        if (!req.file) {
            return res.status(400).json({ message: 'Aucune image fournie' });
        }

        const image = await ProductImage.create({
            path: path.join('products', req.params.productId, req.file.filename),
            description: req.body.description,
            isMain: req.body.isMain === 'true',
            productId: product.id
        });

        // If this is the main image, update other images
        if (image.isMain) {
            await ProductImage.update(
                { isMain: false },
                { 
                    where: { 
                        productId: product.id,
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

// Delete an image
exports.deleteImage = async (req, res) => {
    try {
        const image = await ProductImage.findByPk(req.params.id, {
            include: [Product]
        });

        if (!image) {
            return res.status(404).json({ message: 'Image non trouvée' });
        }

        // Check if admin or owner (if you have user authentication)
        // if (req.user && req.user.role !== 'ADMIN') {
        //     return res.status(403).json({ message: 'Non autorisé' });
        // }

        // Delete the physical file
        const filePath = path.join('uploads', image.path);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            
            // Check if directory is empty and delete it if so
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

// Set an image as the main image
exports.setMainImage = async (req, res) => {
    try {
        const image = await ProductImage.findByPk(req.params.id, {
            include: [Product]
        });

        if (!image) {
            return res.status(404).json({ message: 'Image non trouvée' });
        }

        // Check if admin or owner (if you have user authentication)
        // if (req.user && req.user.role !== 'ADMIN') {
        //     return res.status(403).json({ message: 'Non autorisé' });
        // }

        // Update all images of the product
        await ProductImage.update(
            { isMain: false },
            { where: { productId: image.productId } }
        );

        image.isMain = true;
        await image.save();

        res.json(image);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all images for a product
exports.getProductImages = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.productId);
        
        if (!product) {
            return res.status(404).json({ message: 'Produit non trouvé' });
        }

        const images = await ProductImage.findAll({
            where: { productId: req.params.productId },
            order: [['isMain', 'DESC'], ['createdAt', 'ASC']]
        });

        res.json(images);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};