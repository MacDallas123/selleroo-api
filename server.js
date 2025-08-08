const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const announceRoutes = require('./routes/announces');
const notificationRoutes = require('./routes/notifications');
const favoriteRoutes = require('./routes/favorites');
const tagRoutes = require('./routes/tags');
const cacheRoutes = require('./routes/cache');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/carts');
const orderRoutes = require('./routes/orders');
const categoryRoute = require('./routes/category');
const db = require("./db");
const sequelize = require("./sequelize");
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const cors = require("cors");
const createAdmin = require('./db/createAdmin');
const fillCategories = require('./db/fillCategories');
const bodyParser = require('body-parser');
const path = require('path');
const CleanupService = require('./services/cleanupService');
const redisConfig = require('./redis-config');
const http = require('http');
const { createClient } = require('redis');
let io; // socket.io instance
let redisSubscriber; // Redis subscriber instance

const app = express();

app.use(express.json());
app.use(bodyParser.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/avatar', express.static(path.join(__dirname, 'resources/avatar')));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        tryItOutEnabled: true,
        requestInterceptor: (req) => {
            // Log pour debug
            console.log('Swagger request:', req.method, req.url);
            return req;
        },
        responseInterceptor: (res) => {
            // Log pour debug
            console.log('Swagger response:', res.status);
            return res;
        }
    },
    customCss: `
        .swagger-ui .topbar { display: none }
        .swagger-ui .info .title { color: #3b4151; }
        .swagger-ui .scheme-container { background: #f7f7f7; padding: 10px; border-radius: 4px; }
    `,
    customSiteTitle: 'SELLEROO API Documentation'
}));

app.use(cors({
  origin: '*',  // Autoriser toutes les origines
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.options('*', cors());

// Start of any route
let routeHead = "/api";

// Routes
app.use(`${routeHead}/auth`, authRoutes);
app.use(`${routeHead}/users`, userRoutes);
app.use(`${routeHead}/announces`, announceRoutes);
app.use(`${routeHead}/notifications`, notificationRoutes);
app.use(`${routeHead}/favorites`, favoriteRoutes);
app.use(`${routeHead}/tags`, tagRoutes);
app.use(`${routeHead}/cache`, cacheRoutes);
app.use(`${routeHead}/products`, productRoutes);
app.use(`${routeHead}/carts`, cartRoutes);
app.use(`${routeHead}/orders`, orderRoutes);
app.use(`${routeHead}/categories`, categoryRoute);

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({ message: 'Route non trouvée' });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Erreur serveur' });
});

const port = process.env.PORT || 3000;

async function dbConfigurations() {
  // créer la base de donées si elle n'existe pas
  console.log("Synchronisation de la bd...");
  await db.createDb(process.env.DB_NAME || 'selleroo_db');
  
  // Synchroniser les modèles avec la base de données
  //sequelize.sync({ force: true })
  sequelize.sync({ force: false, alter: true })
  .then(async () => {
    console.log("Les tables ont été synchronisées")
    await createAdmin();
    await fillCategories();

    // Démarrer le service de nettoyage automatique
    CleanupService.startAutomaticCleanup();
  })
  .catch((err) => console.log("Erreur : " + err));
}

// Routes
async function startApplication() {
  try {
    await dbConfigurations();

    // Initialiser Redis
    console.log("Initialisation de Redis...");
    await redisConfig.connect();

    // Initialiser le serveur HTTP et socket.io
    const server = http.createServer(app);
    io = require('socket.io')(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });


    // Initialiser le subscriber Redis pour le pub/sub
    redisSubscriber = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
    await redisSubscriber.connect();

    // Gestion des connexions socket.io
    io.on('connection', (socket) => {
      // Authentification simple par userId (à adapter selon votre logique)
      const userId = socket.handshake.query.userId;
      if (userId) {
        socket.join(`user-${userId}`);
        console.log(`Socket connecté pour user ${userId}`);
      }
      socket.on('disconnect', () => {
        if (userId) {
          console.log(`Socket déconnecté pour user ${userId}`);
        }
      });
    });

    io.on("error", (err) => {
      console.log("ERROR", err);
    });

    // Souscrire à tous les canaux notifications:user:*
    await redisSubscriber.pSubscribe('notifications:user:*', (message, channel) => {
      // Extraire l'userId du channel
      const userId = channel.split(':')[2];
      // Relayer la notification via socket.io
      io.to(`user-${userId}`).emit('notification', JSON.parse(message));
    });

    // Démarrage du serveur
    server.listen(port, () => {
      console.log(`L'API (et WebSocket) est disponible via localhost:${port}`);
    });

  } catch (err) {
    console.error('Erreur lors du démarrage de l\'application : ' + err);
    process.exit(1);
  }
}

// Gestion de l'arrêt propre de l'application
process.on('SIGINT', async () => {
    console.log('\n🛑 Arrêt de l\'application...');
    try {
        // Fermer la connexion Redis
        await redisConfig.disconnect();
        console.log('✅ Redis fermé proprement');
        
        // Fermer la connexion à la base de données
        await sequelize.close();
        console.log('✅ Base de données fermée proprement');
        
        console.log('✅ Application arrêtée proprement');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de l\'arrêt:', error);
        process.exit(1);
    }
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Arrêt de l\'application (SIGTERM)...');
    try {
        await redisConfig.disconnect();
        await sequelize.close();
        console.log('✅ Application arrêtée proprement');
        process.exit(0);
    } catch (error) {
        console.error('❌ Erreur lors de l\'arrêt:', error);
        process.exit(1);
    }
});

startApplication().then(() => { console.log("APPLICATION START SUCCESSFULLY"); }).catch((err) => { console.log("ERROR", err) });