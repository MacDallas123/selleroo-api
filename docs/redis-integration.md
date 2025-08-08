# Intégration Redis dans l'API REIMCA

## Vue d'ensemble

Cette documentation explique l'intégration de Redis dans l'API REIMCA pour améliorer les performances et la scalabilité de l'application.

## Configuration

### Variables d'environnement

Ajoutez ces variables dans votre fichier `.env` :

```env
# Configuration Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_password_if_needed
```

### Installation de Redis

#### Sur Windows (avec Docker)
```bash
docker run -d --name redis -p 6379:6379 redis:alpine
```

#### Sur Linux/Mac
```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# macOS avec Homebrew
brew install redis
```

## Architecture

### 1. Configuration Redis (`redis-config.js`)

La classe `RedisConfig` gère :
- Connexion/déconnexion à Redis
- Gestion des erreurs et reconnexion automatique
- Méthodes utilitaires pour le cache
- Gestion propre de l'arrêt de l'application

### 2. Service de Cache (`services/cacheService.js`)

Le `CacheService` fournit :
- Méthodes spécifiques pour chaque type de données
- Gestion des clés de cache
- Invalidation automatique du cache
- TTL (Time To Live) configurable

### 3. Middleware de Cache (`middleware/cache.js`)

Middleware pour :
- Mise en cache automatique des réponses GET
- Invalidation du cache lors des modifications
- Vérification de l'existence des clés

## Utilisation

### 1. Dans les contrôleurs

```javascript
const cacheService = require('../services/cacheService');

// Récupérer avec cache
async function getUser(req, res) {
    const { id } = req.params;
    
    // Essayer le cache d'abord
    let user = await cacheService.getCachedUser(id);
    if (user) {
        return res.json({ data: user, fromCache: true });
    }
    
    // Sinon, récupérer depuis la DB
    user = await User.findByPk(id);
    await cacheService.cacheUser(id, user, 3600); // Cache 1 heure
    
    res.json({ data: user, fromCache: false });
}

// Modifier et invalider le cache
async function updateUser(req, res) {
    const { id } = req.params;
    await User.update(req.body, { where: { id } });
    
    // Invalider le cache
    await cacheService.invalidateUserCache(id);
    
    res.json({ success: true });
}
```

### 2. Utilisation du middleware

```javascript
const { cacheMiddleware } = require('../middleware/cache');

// Appliquer le cache à une route
router.get('/users', cacheMiddleware(1800), userController.getUsers);

// Invalider le cache après modification
router.post('/users', invalidateCache('users:*'), userController.createUser);
```

### 3. Routes de gestion du cache

L'API expose des routes pour gérer le cache :

```bash
# Obtenir les statistiques du cache
GET /api/cache/stats

# Vider tout le cache
DELETE /api/cache/clear

# Supprimer une clé spécifique
DELETE /api/cache/key/:key

# Obtenir une valeur du cache
GET /api/cache/key/:key

# Mettre une valeur en cache
POST /api/cache/key/:key
{
    "value": "data",
    "ttl": 3600
}

# Invalider le cache d'un utilisateur
DELETE /api/cache/users/:userId

# Invalider le cache d'une annonce
DELETE /api/cache/announces/:announceId
```

## Types de données mis en cache

### 1. Utilisateurs
- **Clé** : `user:{userId}`
- **TTL** : 1 heure
- **Invalidation** : Lors de la mise à jour du profil

### 2. Annonces
- **Clé** : `announce:{announceId}`
- **TTL** : 30 minutes
- **Invalidation** : Lors de la création/modification/suppression

### 3. Listes d'annonces
- **Clé** : `announces_list:{hashFilter}`
- **TTL** : 15 minutes
- **Invalidation** : Lors de toute modification d'annonce

### 4. Conversations
- **Clé** : `conversation:{conversationId}`
- **TTL** : 1 heure
- **Invalidation** : Lors de l'ajout de participants

### 5. Messages
- **Clé** : `messages:{conversationId}`
- **TTL** : 15 minutes
- **Invalidation** : Lors de l'envoi d'un nouveau message

### 6. Notifications
- **Clé** : `notifications:{userId}`
- **TTL** : 30 minutes
- **Invalidation** : Lors de la création de nouvelles notifications

### 7. Tags
- **Clé** : `tags:all`
- **TTL** : 24 heures
- **Invalidation** : Lors de l'ajout/suppression de tags

## Gestion des erreurs

### 1. Redis indisponible
Si Redis n'est pas disponible, l'application continue de fonctionner sans cache :
- Les requêtes passent directement à la base de données
- Les logs indiquent les erreurs de connexion Redis
- Pas d'impact sur les fonctionnalités principales

### 2. Reconnexion automatique
Redis se reconnecte automatiquement en cas de perte de connexion :
- Stratégie de reconnexion avec délai progressif
- Maximum 10 tentatives de reconnexion
- Logs détaillés des événements de connexion

## Monitoring

### 1. Logs
L'application génère des logs pour :
- Connexion/déconnexion Redis
- Hits/misses du cache
- Erreurs de cache
- Invalidation du cache

### 2. Métriques
Les routes `/api/cache/stats` fournissent :
- État de la connexion Redis
- Statistiques d'utilisation
- Informations sur les performances

## Bonnes pratiques

### 1. TTL appropriés
- **Données statiques** (tags, configurations) : 24h
- **Données semi-statiques** (utilisateurs, annonces) : 1h
- **Données dynamiques** (messages, notifications) : 15-30min
- **Listes avec filtres** : 15-30min

### 2. Invalidation ciblée
- Invalider uniquement les clés concernées
- Utiliser des patterns de clés cohérents
- Éviter l'invalidation globale sauf si nécessaire

### 3. Gestion de la mémoire
- Surveiller l'utilisation mémoire Redis
- Configurer une politique d'éviction appropriée
- Nettoyer régulièrement les clés expirées

### 4. Sécurité
- Protéger les routes de gestion du cache (admin uniquement)
- Valider les données avant mise en cache
- Éviter de mettre en cache des données sensibles

## Déploiement

### 1. Docker
```dockerfile
# Ajouter Redis au docker-compose.yml
redis:
  image: redis:alpine
  ports:
    - "6379:6379"
  volumes:
    - redis_data:/data
```

### 2. Production
- Utiliser Redis Cluster pour la haute disponibilité
- Configurer la persistance Redis
- Mettre en place un monitoring Redis
- Configurer des sauvegardes automatiques

## Tests

### 1. Test de connectivité
```bash
# Vérifier que Redis répond
redis-cli ping
```

### 2. Test de performance
```bash
# Mesurer les temps de réponse avec/sans cache
curl -X GET http://localhost:3000/api/users/1
```

### 3. Test de résilience
```bash
# Arrêter Redis et vérifier que l'API fonctionne toujours
docker stop redis
curl -X GET http://localhost:3000/api/users/1
```

## Dépannage

### 1. Redis ne se connecte pas
- Vérifier que Redis est démarré
- Vérifier l'URL de connexion
- Vérifier les logs d'erreur

### 2. Cache ne fonctionne pas
- Vérifier les logs de cache
- Tester la connectivité Redis
- Vérifier les permissions

### 3. Performance dégradée
- Vérifier l'utilisation mémoire Redis
- Analyser les patterns d'accès
- Optimiser les TTL

## Conclusion

L'intégration Redis améliore significativement les performances de l'API REIMCA en :
- Réduisant la charge sur la base de données
- Accélérant les temps de réponse
- Améliorant la scalabilité
- Fournissant une gestion robuste des erreurs

La configuration est modulaire et peut être facilement adaptée selon les besoins spécifiques de l'application. 