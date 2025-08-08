const axios = require('axios');
require('dotenv').config();

const port = process.env.PORT;
const API_BASE_URL = `http://localhost:${port}/api`;

async function testAuth() {
    console.log('🔐 Test d\'authentification pour Swagger UI');
    console.log('==========================================\n');

    try {
        // Test de connexion
        console.log('📝 Tentative de connexion...');
        
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            identifier: 'admin@gmail.com',
            password: '1234567a'
          });

        if (response.data.accessToken) {
            console.log('✅ Connexion réussie !');
            console.log('\n🔑 Token d\'accès :');
            console.log('================================');
            console.log(`Bearer ${response.data.accessToken}`);
            console.log('\n📋 Instructions Swagger UI :');
            console.log(`1. Ouvrez http://localhost:${port}/api-docs`);
            console.log('2. Cliquez sur "Authorize" (🔒)');
            console.log('3. Entrez le token ci-dessus');
            console.log('4. Cliquez "Authorize" puis "Close"');
            console.log('5. Testez les routes sécurisées !');
        }

    } catch (error) {
        console.log('❌ Erreur de connexion');
        console.log(`Erreur: ${error.response?.data?.message || error.message}`);
    }
}

testAuth(); 