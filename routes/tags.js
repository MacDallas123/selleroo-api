const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

/**
 * @swagger
 * components:
 *   schemas:
 *     Tag:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           description: Nom unique du tag
 *         announceCount:
 *           type: integer
 *           description: Nombre d'annonces utilisant ce tag
 * 
 * /api/tags:
 *   post:
 *     summary: Créer un nouveau tag (Admin seulement)
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nom du nouveau tag
 *     responses:
 *       201:
 *         description: Tag créé avec succès
 *       400:
 *         description: Le tag existe déjà
 *       403:
 *         description: Accès non autorisé
 *   get:
 *     summary: Récupérer tous les tags avec leur nombre d'annonces
 *     tags: [Tags]
 *     responses:
 *       200:
 *         description: Liste des tags
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Tag'
 * 
 * /api/tags/{tagName}/announces:
 *   get:
 *     summary: Récupérer toutes les annonces pour un tag spécifique
 *     tags: [Tags]
 *     parameters:
 *       - in: path
 *         name: tagName
 *         required: true
 *         schema:
 *           type: string
 *         description: Nom du tag
 *     responses:
 *       200:
 *         description: Liste des annonces avec ce tag
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Announce'
 * 
 * /api/tags/{id}:
 *   delete:
 *     summary: Supprimer un tag (Admin seulement)
 *     tags: [Tags]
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
 *         description: Tag supprimé avec succès
 *       403:
 *         description: Accès non autorisé
 * 
 * /api/tags/merge:
 *   post:
 *     summary: Fusionner des tags (Admin seulement)
 *     tags: [Tags]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sourceTagId
 *               - targetTagId
 *             properties:
 *               sourceTagId:
 *                 type: string
 *                 description: ID du tag source à fusionner
 *               targetTagId:
 *                 type: string
 *                 description: ID du tag cible pour la fusion
 *     responses:
 *       200:
 *         description: Tags fusionnés avec succès
 *       403:
 *         description: Accès non autorisé
 *       404:
 *         description: Un des tags n'a pas été trouvé
 */

// Routes pour les tags
router.post('/', [auth, isAdmin], tagController.createTag);
router.get('/', tagController.getTags);
router.get('/:tagName/announces', tagController.getAnnouncesByTag);
router.delete('/:id', [auth, isAdmin], tagController.deleteTag);
router.post('/merge', [auth, isAdmin], tagController.mergeTags);

module.exports = router;