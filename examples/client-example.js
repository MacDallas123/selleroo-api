const axios = require('axios');
require('dotenv').config();

const port = process.env.PORT;
// Configuration
const API_BASE_URL = `http://localhost:${port}/api`;

const client = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true // Important pour les cookies
});

// Variables globales pour stocker les tokens
let accessToken = null;
let refreshToken = null;

// Intercepteur pour gérer automatiquement le rafraîchissement des tokens
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Tenter de rafraîchir le token
        const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken: refreshToken
        }, { withCredentials: true });

        const newAccessToken = refreshResponse.data.accessToken;
        accessToken = newAccessToken;

        // Retenter la requête originale avec le nouveau token
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        return client(originalRequest);
      } catch (refreshError) {
        // Si le rafraîchissement échoue, rediriger vers la page de connexion
        console.log('Session expirée, veuillez vous reconnecter');
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Fonction de connexion
async function login(email, password) {
  try {
    const response = await client.post('/auth/login', {
      identifier: email,
      password: password
    });

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
    accessToken = newAccessToken;
    refreshToken = newRefreshToken;

    console.log('Connexion réussie:', response.data.user);
    return response.data;
  } catch (error) {
    console.error('Erreur de connexion:', error.response?.data || error.message);
    throw error;
  }
}

// Fonction pour faire une requête protégée
async function makeProtectedRequest() {
  try {
    const response = await client.get('/users/profile', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    console.log('Requête protégée réussie:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erreur de requête protégée:', error.response?.data || error.message);
    throw error;
  }
}

// Fonction de déconnexion
async function logout() {
  try {
    await client.post('/auth/logout', {
      refreshToken: refreshToken
    });
    
    accessToken = null;
    refreshToken = null;
    console.log('Déconnexion réussie');
  } catch (error) {
    console.error('Erreur de déconnexion:', error.response?.data || error.message);
    throw error;
  }
}

// Fonction de déconnexion de tous les appareils
async function logoutAll() {
  try {
    await client.post('/auth/logout-all', {}, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    accessToken = null;
    refreshToken = null;
    console.log('Déconnexion de tous les appareils réussie');
  } catch (error) {
    console.error('Erreur de déconnexion globale:', error.response?.data || error.message);
    throw error;
  }
}

// Exemple d'utilisation
async function example() {
  try {
    // 1. Connexion
    console.log('=== Connexion ===');
    await login('admin@gmail.com', '1234567a');

    // 2. Requête protégée
    console.log('\n=== Requête protégée ===');
    await makeProtectedRequest();

    // 3. Attendre que le token expire (simulation)
    console.log('\n=== Attente de 16 minutes pour expiration du token ===');
    console.log('(Dans un vrai test, vous devriez attendre 16 minutes)');

    // 4. Nouvelle requête (le token sera automatiquement rafraîchi)
    console.log('\n=== Nouvelle requête après expiration ===');
    await makeProtectedRequest();

    // 5. Déconnexion
    console.log('\n=== Déconnexion ===');
    await logout();

  } catch (error) {
    console.error('Erreur dans l\'exemple:', error.message);
  }
}

// Export des fonctions pour utilisation
module.exports = {
  login,
  makeProtectedRequest,
  logout,
  logoutAll,
  example
};

// Exécuter l'exemple si le fichier est appelé directement
if (require.main === module) {
  example();
} 