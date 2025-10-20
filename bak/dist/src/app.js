"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const compression_1 = __importDefault(require("compression"));
const helmet_1 = __importDefault(require("helmet"));
const errorHandler_1 = require("./middleware/errorHandler");
const notFoundHandler_1 = require("./middleware/notFoundHandler");
const rateLimit_1 = require("./middleware/rateLimit");
// Routes
const auth_1 = __importDefault(require("./routes/auth"));
const annonces_1 = __importDefault(require("./routes/annonces"));
const payments_1 = __importDefault(require("./routes/payments"));
const admin_1 = __importDefault(require("./routes/admin"));
const contact_1 = __importDefault(require("./routes/contact"));
const categories_1 = __importDefault(require("./routes/categories"));
const messages_1 = __importDefault(require("./routes/messages"));
const reviews_1 = __importDefault(require("./routes/reviews"));
const reports_1 = __importDefault(require("./routes/reports"));
const app = (0, express_1.default)();
exports.app = app;
// Middlewares
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: false }));
app.use((0, cors_1.default)({
    origin: ['http://localhost:4200', 'http://localhost:45201', 'http://localhost:3000', 'http://localhost:3001', 'http://localhost:43933', 'http://localhost:39547', 'http://localhost:45329'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Cache-Control', 'Pragma', 'cache-control', 'Cache-Control']
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use(rateLimit_1.rateLimitMiddleware);
// Routes
const apiPrefix = process.env.API_PREFIX || '/api';
// Route racine - Page d'accueil de l'API
app.get('/', (req, res) => {
    res.json({
        message: 'Bienvenue sur l\'API Fotol Diayye',
        description: 'Plateforme de petites annonces du Sénégal',
        version: '1.0.0',
        documentation: '/api/docs',
        health: '/health',
        endpoints: {
            auth: `${apiPrefix}/auth`,
            annonces: `${apiPrefix}/annonces`,
            categories: `${apiPrefix}/categories`,
            payments: `${apiPrefix}/payments`,
            admin: `${apiPrefix}/admin`,
            contact: `${apiPrefix}/contact`
        },
        frontend: 'http://localhost:4200'
    });
});
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development'
    });
});
// Handle favicon.ico request
app.get('/favicon.ico', (req, res) => {
    res.sendFile('favicon.ico', { root: __dirname });
});
app.use(`${apiPrefix}/auth`, auth_1.default);
app.use(`${apiPrefix}/annonces`, annonces_1.default);
app.use(`${apiPrefix}/payments`, payments_1.default);
app.use(`${apiPrefix}/admin`, admin_1.default);
app.use(`${apiPrefix}/contact`, contact_1.default);
app.use(`${apiPrefix}/categories`, categories_1.default);
app.use(`${apiPrefix}/messages`, messages_1.default);
app.use(`${apiPrefix}/reviews`, reviews_1.default);
app.use(`${apiPrefix}/reports`, reports_1.default);
// Error handling
app.use(notFoundHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
