const swaggerJSDoc = require('swagger-jsdoc');
require('dotenv').config();

const port = process.env.PORT;

const swaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'SELLEROO API Documentation',
        version: '1.0.0',
        description: 'Documentation de l\'API de SELLEROO',
    },
    servers: [
        {
            url: `http://localhost:${port}`,
            description: 'Serveur de développement'
        }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Entrez votre token JWT dans le format: Bearer <token>'
            }
        }
    },
    security: [
        {
            bearerAuth: []
        }
    ]
};

const options = {
    swaggerDefinition,
    apis: ["./routes/*.js"], // Path to the API routes in your Node.js application
};

const swaggerSpec = swaggerJSDoc(options);
module.exports = swaggerSpec;