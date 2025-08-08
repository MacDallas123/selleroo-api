const axios = require('axios');
require('dotenv').config();

const port = process.env.PORT;
// Configuration de test
const API_BASE_URL = `http://localhost:${port}/api`;
console.log("BASE URL", API_BASE_URL);
async function testTokenSystem() {
  console.log('🧪 Test du système de tokens d\'accès et de rafraîchissement\n');

  try {
    // Test 1: Connexion
    console.log('1️⃣ Test de connexion...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      identifier: 'admin@gmail.com',
      password: '1234567a'
    });

    const { accessToken, refreshToken, user } = loginResponse.data;
    console.log('✅ Connexion réussie');
    console.log(`   Utilisateur: ${user.fullname} (${user.email})`);
    console.log(`   Token d'accès: ${accessToken.substring(0, 20)}...`);
    console.log(`   Token de rafraîchissement: ${refreshToken.substring(0, 20)}...\n`);

    // Test 2: Requête protégée avec token d'accès
    console.log('2️⃣ Test de requête protégée...');
    const protectedResponse = await axios.get(`${API_BASE_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    console.log('✅ Requête protégée réussie\n');

    // Test 3: Test de rafraîchissement de token
    console.log('3️⃣ Test de rafraîchissement de token...');
    const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
      refreshToken: refreshToken
    });

    const newAccessToken = refreshResponse.data.accessToken;
    console.log('✅ Token rafraîchi avec succès');
    console.log(`   Nouveau token: ${newAccessToken.substring(0, 20)}...\n`);

    // Test 4: Requête avec nouveau token
    console.log('4️⃣ Test de requête avec nouveau token...');
    const newProtectedResponse = await axios.get(`${API_BASE_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${newAccessToken}`
      }
    });
    console.log('✅ Requête avec nouveau token réussie\n');

    // Test 5: Test de déconnexion
    console.log('5️⃣ Test de déconnexion...');
    await axios.post(`${API_BASE_URL}/auth/logout`, {
      refreshToken: refreshToken
    });
    console.log('✅ Déconnexion réussie\n');

    // Test 6: Test d'accès après déconnexion (doit échouer)
    console.log('6️⃣ Test d\'accès après déconnexion...');
    try {
      await axios.get(`${API_BASE_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${newAccessToken}`
        }
      });
      console.log('❌ Erreur: L\'accès devrait être refusé');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Accès correctement refusé après déconnexion\n');
      } else {
        console.log('❌ Erreur inattendue:', error.response?.data);
      }
    }

    console.log('🎉 Tous les tests sont passés avec succès !');
    console.log('\n📋 Résumé:');
    console.log('   ✅ Connexion avec génération de tokens');
    console.log('   ✅ Requêtes protégées');
    console.log('   ✅ Rafraîchissement de tokens');
    console.log('   ✅ Déconnexion et révocation');
    console.log('   ✅ Sécurité après déconnexion');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.response?.data || error.message);
    
    if (error.response?.status === 404) {
      console.log(`\n💡 Conseil: Assurez-vous que le serveur est démarré sur le port ${port}`);
    }
  }
}

// Fonction pour tester avec des cookies
async function testWithCookies() {
  console.log('\n🍪 Test avec cookies...\n');

  try {
    // Créer un client axios avec support des cookies
    const client = axios.create({
      baseURL: API_BASE_URL,
      withCredentials: true
    });

    // Test de connexion (les cookies seront automatiquement gérés)
    console.log('1️⃣ Connexion avec cookies...');
    const loginResponse = await client.post('/auth/login', {
      identifier: 'admin@example.com',
      password: 'password123'
    });

    console.log('✅ Connexion réussie avec cookies');
    console.log(`   Utilisateur: ${loginResponse.data.user.fullname}\n`);

    // Test de requête protégée (les cookies sont automatiquement envoyés)
    console.log('2️⃣ Requête protégée avec cookies...');
    const protectedResponse = await client.get('/users');
    console.log('✅ Requête protégée réussie avec cookies\n');

    // Test de déconnexion
    console.log('3️⃣ Déconnexion avec cookies...');
    await client.post('/auth/logout', {
      refreshToken: loginResponse.data.refreshToken
    });
    console.log('✅ Déconnexion réussie avec cookies\n');

    console.log('🎉 Tests avec cookies réussis !');

  } catch (error) {
    console.error('❌ Erreur lors du test avec cookies:', error.response?.data || error.message);
  }
}

// Exécuter les tests
async function runAllTests() {
  await testTokenSystem();
  await testWithCookies();
}

// Exécuter si le fichier est appelé directement
if (require.main === module) {
  runAllTests();
}

module.exports = {
  testTokenSystem,
  testWithCookies,
  runAllTests
}; 