# Système de Tokens d'Accès et de Rafraîchissement

## Vue d'ensemble

Ce système implémente un mécanisme de sécurité robuste utilisant des tokens d'accès (access tokens) et des tokens de rafraîchissement (refresh tokens) pour l'authentification des utilisateurs.

## Architecture

### Tokens d'Accès (Access Tokens)
- **Durée de vie** : 15 minutes
- **Usage** : Authentification pour les requêtes API
- **Stockage** : Cookies httpOnly ou Headers Authorization
- **Format** : JWT

### Tokens de Rafraîchissement (Refresh Tokens)
- **Durée de vie** : 7 jours
- **Usage** : Obtenir de nouveaux tokens d'accès
- **Stockage** : Cookies httpOnly
- **Format** : Chaîne hexadécimale aléatoire

## Endpoints

### 1. Connexion (`POST /api/auth/login`)
```json
{
  "identifier": "email@example.com",
  "password": "motdepasse"
}
```

**Réponse :**
```json
{
  "message": "Connexion réussie",
  "user": {
    "id": 1,
    "fullname": "John Doe",
    "email": "email@example.com",
    "role": "DEFAULT"
  },
  "accessToken": "jwt_token_here",
  "refreshToken": "refresh_token_here"
}
```

### 2. Rafraîchissement (`POST /api/auth/refresh`)
```json
{
  "refreshToken": "refresh_token_here"
}
```

**Réponse :**
```json
{
  "message": "Token rafraîchi avec succès",
  "accessToken": "new_jwt_token_here"
}
```

### 3. Déconnexion (`POST /api/auth/logout`)
```json
{
  "refreshToken": "refresh_token_here"
}
```

### 4. Déconnexion de tous les appareils (`POST /api/auth/logout-all`)
Requiert une authentification.

## Sécurité

### Fonctionnalités de sécurité
- **Cookies httpOnly** : Empêche l'accès via JavaScript
- **Secure cookies** : En production, cookies uniquement via HTTPS
- **SameSite Strict** : Protection contre les attaques CSRF
- **Révocation de tokens** : Possibilité de révoquer des tokens spécifiques
- **Nettoyage automatique** : Suppression des tokens expirés

### Bonnes pratiques
1. **Toujours utiliser HTTPS** en production
2. **Valider les tokens** à chaque requête
3. **Révoquer les tokens** lors de la déconnexion
4. **Limiter la durée de vie** des tokens d'accès
5. **Surveiller les tentatives d'accès** suspectes

## Utilisation côté client

### JavaScript/Frontend
```javascript
// Connexion
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ identifier: 'email', password: 'password' })
});

// Les cookies sont automatiquement envoyés avec les requêtes
const data = await fetch('/api/protected-route', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});

// Rafraîchissement automatique
if (response.status === 401) {
  const refreshResponse = await fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: storedRefreshToken })
  });
}
```

### Middleware d'authentification
```javascript
// Le middleware vérifie automatiquement les tokens
app.use('/api/protected', authMiddleware);
```

## Base de données

### Table RefreshToken
```sql
CREATE TABLE refresh_tokens (
  id SERIAL PRIMARY KEY,
  token VARCHAR(128) UNIQUE NOT NULL,
  userId INTEGER REFERENCES users(id),
  expiresAt TIMESTAMP NOT NULL,
  isRevoked BOOLEAN DEFAULT FALSE,
  ipAddress VARCHAR(45),
  userAgent TEXT,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

## Variables d'environnement

```env
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=production
```

## Maintenance

### Nettoyage automatique
- Les tokens expirés sont automatiquement supprimés
- Le nettoyage s'exécute toutes les heures
- Les tokens révoqués sont marqués mais conservés pour audit

### Monitoring
- Surveiller le nombre de tokens actifs
- Alerter en cas d'activité suspecte
- Logs des tentatives d'accès échouées 