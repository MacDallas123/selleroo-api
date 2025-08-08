# Guide d'authentification pour Swagger UI

## Comment utiliser l'authentification dans Swagger UI

### 1. Obtenir un token d'accès

#### Étape 1 : Se connecter
Utilisez la route `/api/auth/login` pour vous connecter :

```json
{
  "email": "votre_email@example.com",
  "password": "votre_mot_de_passe"
}
```

#### Étape 2 : Récupérer le token
La réponse contiendra un token d'accès :
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Configurer l'authentification dans Swagger UI

#### Étape 1 : Cliquer sur le bouton "Authorize"
En haut à droite de l'interface Swagger UI, cliquez sur le bouton **"Authorize"** (icône de cadenas).

#### Étape 2 : Entrer le token
Dans la popup qui s'ouvre :
- **Value** : Entrez votre token au format `Bearer <votre_token>`
- Exemple : `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

#### Étape 3 : Cliquer sur "Authorize"
Cliquez sur le bouton "Authorize" pour valider.

#### Étape 4 : Fermer la popup
Cliquez sur "Close" pour fermer la popup.

### 3. Tester les routes sécurisées

Une fois authentifié, vous pouvez maintenant :
- ✅ Tester toutes les routes qui nécessitent une authentification
- ✅ Voir les requêtes avec l'en-tête `Authorization` automatiquement ajouté
- ✅ Le token sera conservé entre les requêtes (grâce à `persistAuthorization: true`)

### 4. Fonctionnalités disponibles

#### Filtrage
- Utilisez la barre de recherche pour filtrer les routes par nom ou tag

#### Test en direct
- Cliquez sur "Try it out" pour chaque route
- Modifiez les paramètres si nécessaire
- Cliquez sur "Execute" pour tester la route

#### Logs de debug
- Les requêtes et réponses sont loggées dans la console du serveur
- Utile pour débugger les problèmes d'authentification

### 5. Gestion des erreurs d'authentification

#### Erreur 401 - Non autorisé
- Vérifiez que votre token est valide
- Vérifiez le format : `Bearer <token>`
- Le token peut avoir expiré, reconnectez-vous

#### Erreur 403 - Accès interdit
- Vérifiez que votre utilisateur a les permissions nécessaires
- Certaines routes nécessitent le rôle "admin"

### 6. Exemples de routes à tester

#### Routes publiques (pas d'authentification requise)
- `POST /api/auth/login` - Se connecter
- `POST /api/auth/register` - S'inscrire
- `POST /api/auth/refresh` - Rafraîchir le token

#### Routes sécurisées (authentification requise)
- `GET /api/users` - Liste des utilisateurs (admin)
- `GET /api/users/{id}` - Détails d'un utilisateur
- `PATCH /api/users/current/update-profile` - Mettre à jour son profil
- `GET /api/announces` - Liste des annonces
- `POST /api/announces` - Créer une annonce

### 7. Conseils pratiques

1. **Gardez votre token à jour** : Les tokens expirent, reconnectez-vous si nécessaire
2. **Utilisez différents comptes** : Testez avec des comptes utilisateur et admin
3. **Vérifiez les logs** : La console du serveur affiche les requêtes Swagger
4. **Sauvegardez vos tokens** : Copiez vos tokens valides pour les réutiliser

### 8. Dépannage

#### Le bouton "Authorize" n'apparaît pas
- Vérifiez que la route a bien `security: [{ bearerAuth: [] }]` dans sa documentation

#### Les requêtes échouent avec 401
- Vérifiez le format du token : `Bearer <token>`
- Vérifiez que le token n'a pas expiré

#### Les requêtes échouent avec 403
- Vérifiez que votre utilisateur a le bon rôle (admin pour certaines routes)
- Vérifiez les permissions dans le contrôleur 