const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const auth = require('../middleware/auth');

/**
 * @swagger
 * /api/favorites/announces/{announceId}:
 *   post:
 *     summary: Ajouter une annonce aux favoris
 *     tags: [Favoris]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: announceId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'annonce à ajouter aux favoris
 *     responses:
 *       201:
 *         description: Annonce ajoutée aux favoris avec succès
 *       400:
 *         description: L'annonce est déjà dans les favoris
 *       404:
 *         description: Annonce non trouvée
 *   delete:
 *     summary: Retirer une annonce des favoris
 *     tags: [Favoris]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: announceId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'annonce à retirer des favoris
 *     responses:
 *       204:
 *         description: Annonce retirée des favoris avec succès
 *       404:
 *         description: Annonce non trouvée dans les favoris
 * 
 * /api/favorites:
 *   get:
 *     summary: Récupérer toutes les annonces favorites de l'utilisateur
 *     tags: [Favoris]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des annonces favorites
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Announce'
 * 
 * /api/favorites/announces/{announceId}/check:
 *   get:
 *     summary: Vérifier si une annonce est dans les favoris
 *     tags: [Favoris]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: announceId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'annonce à vérifier
 *     responses:
 *       200:
 *         description: Statut de l'annonce dans les favoris
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isFavorite:
 *                   type: boolean
 *                   description: Indique si l'annonce est dans les favoris
 */

// Routes pour les favoris
router.post('/announces/:announceId', auth, favoriteController.addFavorite);
router.get('/', auth, favoriteController.getFavorites);
router.delete('/announces/:announceId', auth, favoriteController.removeFavorite);
router.get('/announces/:announceId/check', auth, favoriteController.checkFavorite);

module.exports = router;