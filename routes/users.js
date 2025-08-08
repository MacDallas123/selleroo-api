const express = require("express");
const userController = require("../controllers/userController");
const router = express.Router();
const isAdminMiddleware = require("../middleware/isAdmin");
const authMiddleware = require("../middleware/auth");
const auth = require("../middleware/auth");

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         userId:
 *           type: integer
 *           description: Identifiant unique de l'utilisateur
 *         avatar:
 *           type: string
 *           description: Chemin de l'avatar
 *         fullname:
 *           type: string
 *           description: Nom complet de l'utilisateur
 *         email:
 *           type: string
 *           description: Adresse email
 *         phone:
 *           type: string
 *           description: Numéro de téléphone
 *         role:
 *           type: string
 *           description: Rôle de l'utilisateur (default, admin, seller, deliverer)
 *         description:
 *           type: string
 *           description: Description supplementaire pour les utilisateurs de type SELLER par exemple
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Date de création
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Date de dernière modification
 *     UpdateUserRequest:
 *       type: object
 *       properties:
 *         fullname:
 *           type: string
 *           description: Nouveau nom complet de l'utilisateur
 *         email:
 *           type: string
 *           description: Nouvelle adresse email
 *         phone:
 *           type: string
 *           description: Nouveau numéro de téléphone
 *         role:
 *           type: string
 *           description: Nouveau rôle
 *         description:
 *           type: string
 *           description: Description supplementaire pour les utilisateurs de type SELLER par exemple
 *     UpdateProfileRequest:
 *       type: object
 *       properties:
 *         fullname:
 *           type: string
 *           description: Nouveau nom complet de l'utilisateur
 *         email:
 *           type: string
 *           description: Nouvelle adresse email
 *         phone:
 *           type: string
 *           description: Nouveau numéro de téléphone
*         description:
 *           type: string
 *           description: Description supplementaire pour les utilisateurs de type SELLER par exemple
 *     ChangePasswordRequest:
 *       type: object
 *       required:
 *         - currentPassword
 *         - newPassword
 *       properties:
 *         currentPassword:
 *           type: string
 *           description: Mot de passe actuel
 *         newPassword:
 *           type: string
 *           description: Nouveau mot de passe
 *     CreateAdminRequest:
 *       type: object
 *       required:
 *         - fullname
 *         - email
 *         - phone
 *         - password
 *       properties:
 *         fullname:
 *           type: string
 *           description: Nom complet
 *         email:
 *           type: string
 *           description: Adresse email
 *         phone:
 *           type: string
 *           description: Numéro de téléphone
 *         password:
 *           type: string
 *           description: Mot de passe
 *     CreateSellerRequest:
 *       type: object
 *       required:
 *         - fullname
 *         - email
 *         - phone
 *         - password
 *       properties:
 *         fullname:
 *           type: string
 *           description: Nom complet
 *         email:
 *           type: string
 *           description: Adresse email
 *         phone:
 *           type: string
 *           description: Numéro de téléphone
 *         password:
 *           type: string
 *           description: Mot de passe
 * 
 *     CreateDelivererRequest:
 *       type: object
 *       required:
 *         - fullname
 *         - email
 *         - phone
 *         - password
 *       properties:
 *         fullname:
 *           type: string
 *           description: Nom complet
 *         email:
 *           type: string
 *           description: Adresse email
 *         phone:
 *           type: string
 *           description: Numéro de téléphone
 *         password:
 *           type: string
 *           description: Mot de passe
 * 
 * /api/users:
 *   get:
 *     summary: Récupérer tous les utilisateurs
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: Retourne tous les utilisateurs contenus dans la base de données (admin seulement)
 *     responses:
 *       200:
 *         description: Liste des utilisateurs récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès interdit - Admin requis
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/{id}:
 *   get:
 *     summary: Récupérer un utilisateur par son ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de l'utilisateur
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Utilisateur récupéré avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Non autorisé
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Erreur interne du serveur
 *   patch:
 *     summary: Mettre à jour un utilisateur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de l'utilisateur à mettre à jour
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserRequest'
 *     responses:
 *       200:
 *         description: Utilisateur mis à jour avec succès
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès interdit - Admin requis
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Erreur interne du serveur
 *   delete:
 *     summary: Supprimer un utilisateur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de l'utilisateur à supprimer
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Utilisateur supprimé avec succès
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès interdit - Admin requis
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/current/update-profile:
 *   patch:
 *     summary: Mettre à jour le profil de l'utilisateur connecté
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *     responses:
 *       200:
 *         description: Profil mis à jour avec succès
 *       401:
 *         description: Non autorisé
 *       400:
 *         description: Données invalides
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/current/change-password:
 *   patch:
 *     summary: Changer le mot de passe de l'utilisateur connecté
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *     responses:
 *       200:
 *         description: Mot de passe changé avec succès
 *       401:
 *         description: Non autorisé ou mot de passe actuel incorrect
 *       400:
 *         description: Données invalides
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/current/delete-profile:
 *   delete:
 *     summary: Supprimer le profil de l'utilisateur connecté
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Profil supprimé avec succès
 *       401:
 *         description: Non autorisé
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/create-admin:
 *   post:
 *     summary: Créer un nouvel administrateur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAdminRequest'
 *     responses:
 *       201:
 *         description: Administrateur créé avec succès
 *       401:
 *         description: Non autorisé
 *       403:
 *         description: Accès interdit - Admin requis
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Utilisateur déjà existant
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/create-seller:
 *   post:
 *     summary: Créer un nouveau vendeur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSellerRequest'
 *     responses:
 *       201:
 *         description: Vendeur créé avec succès
 *       401:
 *         description: Non autorisé
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Utilisateur déjà existant
 *       500:
 *         description: Erreur interne du serveur
 * 
 * /api/users/create-deliverer:
 *   post:
 *     summary: Créer un nouveau livreur
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateDelivererRequest'
 *     responses:
 *       201:
 *         description: Livreru créé avec succès
 *       401:
 *         description: Non autorisé
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Utilisateur déjà existant
 *       500:
 *         description: Erreur interne du serveur
 */
router.get('/', isAdminMiddleware, userController.all);
router.get('/:id', authMiddleware, userController.get);
router.patch('/:id', isAdminMiddleware, userController.update);
router.patch('/current/update-profile', authMiddleware, userController.updateProfile);
router.patch('/current/change-password', authMiddleware, userController.changeUserPassword);
router.delete('/:id', isAdminMiddleware, userController.delete);
router.delete('/current/delete-profile', authMiddleware, userController.deleteProfile);
router.post('/create-admin', isAdminMiddleware, userController.createAdmin);
router.post('/create-seller', isAdminMiddleware, userController.createSeller);
router.post('/create-deliverer', auth, userController.createDeliverer);

module.exports = router;