const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const productImageController = require('../controllers/productImageController');
const auth = require('../middleware/auth');
const productUpload = require('../middleware/productUpload');

/**
 * @swagger
 * components:
 *   schemas:
 *     Product:
 *       type: object
 *       required:
 *         - name
 *         - description
 *         - price
 *       properties:
 *         id:
 *           type: integer
 *           description: ID unique du produit
 *         name:
 *           type: string
 *           description: Nom du produit
 *         description:
 *           type: string
 *           description: Description détaillée du produit
 *         price:
 *           type: number
 *           format: float
 *           description: Prix du produit
 *         stock:
 *           type: integer
 *           description: Quantité en stock
 *           default: 0
 *         categoryId:
 *           type: integer
 *           description: ID de la catégorie du produit
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Date de création
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Date de dernière mise à jour
 *     ProductImage:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID unique de l'image
 *         path:
 *           type: string
 *           description: Chemin de l'image
 *         isMain:
 *           type: boolean
 *           description: Indique si c'est l'image principale
 *           default: false
 *         description:
 *           type: string
 *           description: Description de l'image
 *         productId:
 *           type: integer
 *           description: ID du produit associé
 * 
 * /api/products:
 *   post:
 *     summary: Créer un nouveau produit
 *     tags: [Produits]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       201:
 *         description: Produit créé avec succès
 *   get:
 *     summary: Récupérer tous les produits
 *     tags: [Produits]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filtrer par nom de produit
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *         description: Filtrer par catégorie
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Prix minimum
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Prix maximum
 *       - in: query
 *         name: inStock
 *         schema:
 *           type: boolean
 *         description: Filtrer les produits en stock
 *     responses:
 *       200:
 *         description: Liste des produits
 * 
 * /api/products/{id}:
 *   get:
 *     summary: Récupérer un produit par son ID
 *     tags: [Produits]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails du produit
 *   put:
 *     summary: Mettre à jour un produit
 *     tags: [Produits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Product'
 *     responses:
 *       200:
 *         description: Produit mis à jour avec succès
 *   delete:
 *     summary: Supprimer un produit
 *     tags: [Produits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Produit supprimé avec succès
 * 
 * /api/products/{productId}/images:
 *   post:
 *     summary: Ajouter une image à un produit
 *     tags: [Images de produits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               description:
 *                 type: string
 *               isMain:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Image ajoutée avec succès
 *   get:
 *     summary: Récupérer toutes les images d'un produit
 *     tags: [Images de produits]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des images du produit
 * 
 * /api/products/images/{id}:
 *   delete:
 *     summary: Supprimer une image
 *     tags: [Images de produits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Image supprimée avec succès
 * 
 * /api/products/images/{id}/main:
 *   put:
 *     summary: Définir une image comme principale
 *     tags: [Images de produits]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image définie comme principale
 */

// Routes for products
router.post('/', auth, productController.createProduct);
router.get('/', productController.getProducts);
router.get('/:id', productController.getProduct);
router.put('/:id', auth, productController.updateProduct);
router.delete('/:id', auth, productController.deleteProduct);

// Routes for product images
router.post('/:productId/images', auth, productUpload.single('image'), productImageController.addImage);
router.get('/:productId/images', productImageController.getProductImages);
router.delete('/images/:id', auth, productImageController.deleteImage);
router.put('/images/:id/main', auth, productImageController.setMainImage);

module.exports = router;