const express = require("express");
const authController = require("../controllers/authController");
const avatarUpload = require("../middleware/avatarUpload");

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - fullname
 *         - email
 *         - phone
 *         - password
 *       properties:
 *         id:
 *           type: integer
 *           description: Identifiant unique de l'utilisateur
 *         avatar:
 *           type: string
 *           format: binary
 *           description: Avatar de l'utilisateur
 *         fullname:
 *           type: string
 *           description: Nom complet de l'utilisateur
 *         email:
 *           type: string
 *           format: email
 *           description: Adresse email de l'utilisateur
 *         phone:
 *           type: string
 *           description: Numéro de téléphone de l'utilisateur
 *         password:
 *           type: string
 *           format: password
 *           description: Mot de passe de l'utilisateur
 *         role:
 *           type: string
 *           enum: [DEFAULT, ADMIN, SELLER, DELIVERER]
 *           default: DEFAULT
 *           description: Rôle de l'utilisateur
 *         description:
 *           type: string
 *           description: Description de l'utilisateur
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Date de création du compte
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Date de dernière modification
 *     
 *     LoginRequest:
 *       type: object
 *       required:
 *         - identifier
 *         - password
 *       properties:
 *         identifier:
 *           type: string
 *           description: Adresse email ou numéro de téléphone de l'utilisateur
 *         password:
 *           type: string
 *           description: Mot de passe de l'utilisateur
 *     
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - fullname
 *         - email
 *         - phone
 *         - password
 *       properties:
 *         avatar:
 *           type: string
 *           format: binary
 *           description: Avatar de l'utilisateur
 *         fullname:
 *           type: string
 *           description: Nom complet de l'utilisateur
 *         email:
 *           type: string
 *           format: email
 *           description: Adresse email de l'utilisateur
 *         phone:
 *           type: string
 *           description: Numéro de téléphone de l'utilisateur
 *         description:
 *           type: string
 *           description: Description de l'utilisateur
 *         password:
 *           type: string
 *           description: Mot de passe de l'utilisateur
 *     
 *     LoginResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: "Connexion réussie"
 *         user:
 *           type: object
 *           properties:
 *             id:
 *               type: integer
 *               example: 1
 *             avatar:
 *               type: string
 *               example: "/avatar/default.png"
 *             fullname:
 *               type: string
 *               example: "John Doe"
 *             email:
 *               type: string
 *               example: "john@example.com"
 *             role:
 *               type: string
 *               example: "DEFAULT"
 *             description:
 *               type: string
 *               example: "Description utilisateur"
 *         accessToken:
 *           type: string
 *           description: JWT token d'accès (expire en 15 minutes)
 *         refreshToken:
 *           type: string
 *           description: Token de rafraîchissement (expire en 7 jours)
 *     
 *     RegisterResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: "Utilisateur créé avec succès"
 *         user:
 *           $ref: '#/components/schemas/User'
 *     
 *     RefreshRequest:
 *       type: object
 *       required:
 *         - refreshToken
 *       properties:
 *         refreshToken:
 *           type: string
 *           description: Token de rafraîchissement
 *     
 *     RefreshResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: "Token rafraîchi avec succès"
 *         accessToken:
 *           type: string
 *           description: Nouveau JWT token d'accès
 *     
 *     LogoutRequest:
 *       type: object
 *       required:
 *         - refreshToken
 *       properties:
 *         refreshToken:
 *           type: string
 *           description: Token de rafraîchissement à révoquer
 *     
 *     ResetCodeRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Adresse email pour recevoir le code de réinitialisation
 *     
 *     VerifyCodeRequest:
 *       type: object
 *       required:
 *         - email
 *         - code
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Adresse email de l'utilisateur
 *         code:
 *           type: string
 *           description: Code de réinitialisation reçu par email
 *     
 *     ResetPasswordRequest:
 *       type: object
 *       required:
 *         - email
 *         - code
 *         - newPassword
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Adresse email de l'utilisateur
 *         code:
 *           type: string
 *           description: Code de réinitialisation vérifié
 *         newPassword:
 *           type: string
 *           description: Nouveau mot de passe
 *     
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Message d'erreur
 *         error:
 *           type: string
 *           description: Détails de l'erreur (optionnel)
 * 
 * /api/auth/login:
 *   post:
 *     summary: Connexion d'un utilisateur
 *     description: Authentifie un utilisateur avec son email/téléphone et mot de passe
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             identifier: "john@example.com"
 *             password: "motdepasse123"
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Données de requête invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Email/téléphone ou mot de passe incorrect
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Utilisateur non trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/register:
 *   post:
 *     summary: Création d'un nouveau compte utilisateur
 *     description: Enregistre un nouvel utilisateur dans le système
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             fullname: "John Doe"
 *             email: "john@example.com"
 *             phone: "+237123456789"
 *             password: "motdepasse123"
 *     responses:
 *       201:
 *         description: Compte créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RegisterResponse'
 *       400:
 *         description: Données invalides ou utilisateur déjà existant
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/refresh:
 *   post:
 *     summary: Rafraîchir le token d'accès
 *     description: Génère un nouveau token d'accès en utilisant un token de rafraîchissement valide
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshRequest'
 *           example:
 *             refreshToken: "refresh_token_here"
 *     responses:
 *       200:
 *         description: Token rafraîchi avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RefreshResponse'
 *       400:
 *         description: Token de rafraîchissement manquant
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Token de rafraîchissement invalide ou expiré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/logout:
 *   post:
 *     summary: Déconnexion d'un utilisateur
 *     description: Révoque le token de rafraîchissement et supprime les cookies de session
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LogoutRequest'
 *           example:
 *             refreshToken: "refresh_token_here"
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Déconnexion réussie"
 *       400:
 *         description: Erreur lors de la déconnexion
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/logout-all:
 *   post:
 *     summary: Déconnexion de tous les appareils
 *     description: Révoque tous les tokens de rafraîchissement de l'utilisateur connecté
 *     tags: [Authentification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Déconnexion de tous les appareils réussie
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Déconnexion de tous les appareils réussie"
 *       401:
 *         description: Non authentifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/send-reset-code:
 *   post:
 *     summary: Envoyer un code de réinitialisation
 *     description: Envoie un code de réinitialisation par email à l'adresse spécifiée
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetCodeRequest'
 *           example:
 *             email: "john@example.com"
 *     responses:
 *       200:
 *         description: Code envoyé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Code envoyé avec succès"
 *       400:
 *         description: Email manquant
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Aucun compte associé à cet email
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur lors de l'envoi du code
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/verify-code:
 *   post:
 *     summary: Vérifier un code de réinitialisation
 *     description: Vérifie si le code de réinitialisation est valide et non expiré
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyCodeRequest'
 *           example:
 *             email: "john@example.com"
 *             code: "123456"
 *     responses:
 *       200:
 *         description: Code vérifié avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Le code correspond bien à celui attendu"
 *       400:
 *         description: Champs manquants ou code invalide/expiré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Utilisateur non trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur lors de la vérification
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * /api/auth/reset-password:
 *   post:
 *     summary: Réinitialiser le mot de passe
 *     description: Réinitialise le mot de passe avec un code vérifié et révoque tous les tokens existants
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *           example:
 *             email: "john@example.com"
 *             code: "123456"
 *             newPassword: "nouveauMotDePasse123"
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Mot de passe réinitialisé avec succès"
 *       400:
 *         description: Champs manquants ou code invalide/expiré
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Utilisateur non trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Erreur lors de la réinitialisation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 * 
 * securitySchemes:
 *   bearerAuth:
 *     type: http
 *     scheme: bearer
 *     bearerFormat: JWT
 *     description: JWT token d'accès obtenu lors de la connexion
 */
router.post('/login', authController.login);
router.post('/register', avatarUpload.single('avatar'), authController.register);
router.post('/logout', authController.logout);
router.post('/logout-all', authController.logoutAll);
router.post('/refresh', authController.refresh);

router.post('/send-reset-code', authController.sendResetCode);
router.post('/verify-code', authController.verifyCode);
router.post('/reset-password', authController.resetPassword);

module.exports = router;