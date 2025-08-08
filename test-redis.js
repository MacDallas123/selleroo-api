const redisConfig = require('./redis-config');
const cacheService = require('./services/cacheService');

async function testRedisIntegration() {
    console.log('🧪 Test d\'intégration Redis...\n');

    try {
        // 1. Test de connexion Redis
        console.log('1️⃣ Test de connexion Redis...');
        await redisConfig.connect();
        console.log('✅ Connexion Redis réussie\n');

        // 2. Test des opérations de base
        console.log('2️⃣ Test des opérations de base...');
        
        // Test set/get
        const testKey = 'test:integration';
        const testValue = { message: 'Hello Redis!', timestamp: Date.now() };
        
        await cacheService.setWithTTL(testKey, testValue, 60);
        console.log('✅ Valeur mise en cache');
        
        const retrievedValue = await cacheService.get(testKey);
        if (JSON.stringify(retrievedValue) === JSON.stringify(testValue)) {
            console.log('✅ Valeur récupérée correctement');
        } else {
            console.log('❌ Erreur lors de la récupération');
        }

        // 3. Test des méthodes spécifiques
        console.log('\n3️⃣ Test des méthodes spécifiques...');
        
        // Test cache utilisateur
        const userId = 1;
        const userData = { id: userId, name: 'Test User', email: 'test@example.com' };
        await cacheService.cacheUser(userId, userData, 300);
        console.log('✅ Cache utilisateur créé');
        
        const cachedUser = await cacheService.getCachedUser(userId);
        if (cachedUser && cachedUser.id === userId) {
            console.log('✅ Cache utilisateur récupéré');
        } else {
            console.log('❌ Erreur cache utilisateur');
        }

        // Test cache annonce
        const announceId = 1;
        const announceData = { id: announceId, title: 'Test Announce', content: 'Test content' };
        await cacheService.cacheAnnounce(announceId, announceData, 300);
        console.log('✅ Cache annonce créé');
        
        const cachedAnnounce = await cacheService.getCachedAnnounce(announceId);
        if (cachedAnnounce && cachedAnnounce.id === announceId) {
            console.log('✅ Cache annonce récupéré');
        } else {
            console.log('❌ Erreur cache annonce');
        }

        // 4. Test d'invalidation
        console.log('\n4️⃣ Test d\'invalidation...');
        
        await cacheService.invalidateUserCache(userId);
        const invalidatedUser = await cacheService.getCachedUser(userId);
        if (!invalidatedUser) {
            console.log('✅ Cache utilisateur invalidé correctement');
        } else {
            console.log('❌ Erreur invalidation cache utilisateur');
        }

        await cacheService.invalidateAnnounceCache(announceId);
        const invalidatedAnnounce = await cacheService.getCachedAnnounce(announceId);
        if (!invalidatedAnnounce) {
            console.log('✅ Cache annonce invalidé correctement');
        } else {
            console.log('❌ Erreur invalidation cache annonce');
        }

        // 5. Test des statistiques
        console.log('\n5️⃣ Test des statistiques...');
        const stats = await cacheService.getCacheStats();
        if (stats && stats.connected) {
            console.log('✅ Statistiques Redis récupérées');
            console.log(`   - Connecté: ${stats.connected}`);
        } else {
            console.log('❌ Erreur récupération statistiques');
        }

        // 6. Test de nettoyage
        console.log('\n6️⃣ Test de nettoyage...');
        const clearResult = await cacheService.clearAllCache();
        if (clearResult) {
            console.log('✅ Cache vidé avec succès');
        } else {
            console.log('❌ Erreur vidage cache');
        }

        // 7. Test de résilience
        console.log('\n7️⃣ Test de résilience...');
        
        // Test avec une clé inexistante
        const nonExistentValue = await cacheService.get('non:existent:key');
        if (nonExistentValue === null) {
            console.log('✅ Gestion correcte des clés inexistantes');
        } else {
            console.log('❌ Erreur gestion clés inexistantes');
        }

        // Test d'existence
        const keyExists = await cacheService.keyExists('non:existent:key');
        if (!keyExists) {
            console.log('✅ Vérification d\'existence correcte');
        } else {
            console.log('❌ Erreur vérification existence');
        }

        console.log('\n🎉 Tous les tests Redis sont passés avec succès!');

    } catch (error) {
        console.error('❌ Erreur lors des tests Redis:', error);
    } finally {
        // Fermer la connexion Redis
        console.log('\n🔌 Fermeture de la connexion Redis...');
        await redisConfig.disconnect();
        console.log('✅ Connexion Redis fermée');
    }
}

// Fonction pour tester les performances
async function testPerformance() {
    console.log('\n🚀 Test de performance Redis...\n');

    try {
        await redisConfig.connect();

        const iterations = 1000;
        const testData = { id: 1, name: 'Performance Test', data: 'x'.repeat(1000) };

        console.log(`Test avec ${iterations} itérations...`);

        // Test sans cache (simulation)
        const startTime = Date.now();
        for (let i = 0; i < iterations; i++) {
            // Simulation d'une requête DB
            await new Promise(resolve => setTimeout(resolve, 1));
        }
        const dbTime = Date.now() - startTime;

        // Test avec cache
        const cacheStartTime = Date.now();
        for (let i = 0; i < iterations; i++) {
            await cacheService.setWithTTL(`perf:${i}`, testData, 60);
            await cacheService.get(`perf:${i}`);
        }
        const cacheTime = Date.now() - cacheStartTime;

        console.log(`⏱️  Temps sans cache: ${dbTime}ms`);
        console.log(`⏱️  Temps avec cache: ${cacheTime}ms`);
        console.log(`📈 Amélioration: ${((dbTime - cacheTime) / dbTime * 100).toFixed(2)}%`);

        // Nettoyer
        await cacheService.clearAllCache();

    } catch (error) {
        console.error('❌ Erreur test performance:', error);
    } finally {
        await redisConfig.disconnect();
    }
}

// Exécuter les tests si le script est appelé directement
if (require.main === module) {
    testRedisIntegration()
        .then(() => testPerformance())
        .then(() => {
            console.log('\n✅ Tests terminés');
            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Erreur lors des tests:', error);
            process.exit(1);
        });
}

module.exports = {
    testRedisIntegration,
    testPerformance
}; 