const express = require('express');
const router = express.Router();
const announceController = require('../controllers/announceController');
const imageController = require('../controllers/announceImageController');
const auth = require('../middleware/auth');
const upload = require('../middleware/announceUpload');

/**
 * @swagger
 * components:
 *   schemas:
 *     Announce:
 *       type: object
 *       required:
 *         - geom
 *         - cost
 *         - area
 *         - type
 *       properties:
 *         geom:
 *           type: object
 *           description: Coordonnées géographiques de l'annonce (GeoJSON)
 *         cost:
 *           type: integer
 *           description: Prix du bien
 *         area:
 *           type: number
 *           description: Surface en mètres carrés
 *         fenced:
 *           type: boolean
 *           description: Indique si le bien est clôturé
 *         furnished:
 *           type: boolean
 *           description: Indique si le bien est meublé
 *         forSale:
 *           type: boolean
 *           description: Indique si le bien est à vendre (false = à louer)
 *         mainrooms:
 *           type: integer
 *           description: Nombre de pièces principales
 *         bedrooms:
 *           type: integer
 *           description: Nombre de chambres
 *         levels:
 *           type: integer
 *           description: Nombre d'étages
 *         type:
 *           type: string
 *           enum: [HOUSE, APARTMENT, LAND, OFFICE]
 *           description: Type de bien
 *         moreDescription:
 *           type: string
 *           description: Description détaillée
 *         isActive:
 *           type: boolean
 *           description: Statut de l'annonce
 *         expiration:
 *           type: string
 *           format: date-time
 *           description: Date d'expiration de l'annonce
 *     Image:
 *       type: object
 *       properties:
 *         path:
 *           type: string
 *           description: Chemin de l'image
 *         isMain:
 *           type: boolean
 *           description: Indique si c'est l'image principale
 *         description:
 *           type: string
 *           description: Description de l'image
 * 
 * /api/announces:
 *   post:
 *     summary: Créer une nouvelle annonce
 *     tags: [Annonces]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Announce'
 *     responses:
 *       201:
 *         description: Annonce créée avec succès
 *   get:
 *     summary: Récupérer toutes les annonces
 *     tags: [Annonces]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *         description: Filtrer par type de bien
 *       - in: query
 *         name: forSale
 *         schema:
 *           type: boolean
 *         description: Filtrer par vente/location
 *     responses:
 *       200:
 *         description: Liste des annonces
 * 
 * /api/announces/{id}:
 *   get:
 *     summary: Récupérer une annonce par son ID
 *     tags: [Annonces]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails de l'annonce
 *       404:
 *         description: Annonce non trouvée
 *   put:
 *     summary: Modifier une annonce
 *     tags: [Annonces]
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
 *             $ref: '#/components/schemas/Announce'
 *     responses:
 *       200:
 *         description: Annonce modifiée avec succès
 *   delete:
 *     summary: Supprimer une annonce
 *     tags: [Annonces]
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
 *         description: Annonce supprimée avec succès
 * 
 * /api/announces/{announceId}/images:
 *   post:
 *     summary: Ajouter une image à une annonce
 *     tags: [Images]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: announceId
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
 * 
 * /api/announces/images/{id}:
 *   delete:
 *     summary: Supprimer une image
 *     tags: [Images]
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
 * /api/announces/images/{id}/main:
 *   put:
 *     summary: Définir une image comme principale
 *     tags: [Images]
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

// Routes pour les annonces
router.post('/', auth, announceController.createAnnounce);
router.get('/', announceController.getAnnounces);
router.get('/:id', announceController.getAnnounce);
router.put('/:id', auth, announceController.updateAnnounce);
router.delete('/:id', auth, announceController.deleteAnnounce);

// Routes pour les images des annonces
router.post('/:announceId/images', auth, upload.single('image'), imageController.addImage);
router.delete('/images/:id', auth, imageController.deleteImage);
router.put('/images/:id/main', auth, imageController.setMainImage);

module.exports = router;