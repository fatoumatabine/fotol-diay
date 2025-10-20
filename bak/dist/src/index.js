"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
require("express-async-errors");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
const errorHandler_1 = require("./middleware/errorHandler");
const notFoundHandler_1 = require("./middleware/notFoundHandler");
const rateLimit_1 = require("./middleware/rateLimit");
const logger_1 = require("./config/logger");
// Import routes
const auth_1 = __importDefault(require("./routes/auth"));
const annonces_1 = __importDefault(require("./routes/annonces"));
const admin_1 = __importDefault(require("./routes/admin"));
const contact_1 = __importDefault(require("./routes/contact"));
const payments_1 = __importDefault(require("./routes/payments"));
const categories_1 = __importDefault(require("./routes/categories"));
const messages_1 = __importDefault(require("./routes/messages"));
// Load environment variables
dotenv_1.default.config();
// Initialize Prisma Client
exports.prisma = new client_1.PrismaClient();
// Create Express app
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Security middleware
app.use((0, helmet_1.default)());
// CORS configuration
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL?.split(',') || [
        'http://localhost:4200',
        'http://localhost:4201',
        'http://localhost:8080',
        'http://localhost:8082',
        'http://localhost:8083',
        'http://localhost:8084',
        'http://localhost:8085', // Ajout d'un port supplémentaire au cas où
        'http://localhost:40029',
        'http://localhost:41819',
        'http://localhost:44259', // Port du frontend Angular
        'http://localhost:41819', // Port actuel du frontend Angular
        'http://localhost:44259' // Port actuel du frontend Angular
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'cache-control'],
}));
// Compression middleware
app.use((0, compression_1.default)());
// Logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
else {
    app.use((0, morgan_1.default)('combined'));
}
// Rate limiting
app.use('/api/', rateLimit_1.rateLimitMiddleware);
// Body parsing middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        version: process.env.npm_package_version,
    });
});
// API routes
app.use('/api/auth', auth_1.default);
app.use('/api/annonces', annonces_1.default);
app.use('/api/admin', admin_1.default);
app.use('/api/contact', contact_1.default);
app.use('/api/payments', payments_1.default);
app.use('/api/categories', categories_1.default);
app.use('/api/messages', messages_1.default);
// API documentation (if swagger is enabled)
if (process.env.NODE_ENV === 'development') {
    // Swagger documentation will be added later
    console.log('📚 Swagger documentation available at /api-docs');
}
// Error handling middleware (must be last)
app.use(notFoundHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
// Graceful shutdown
process.on('SIGTERM', async () => {
    logger_1.logger.info('SIGTERM received, shutting down gracefully');
    await exports.prisma.$disconnect();
    process.exit(0);
});
process.on('SIGINT', async () => {
    logger_1.logger.info('SIGINT received, shutting down gracefully');
    await exports.prisma.$disconnect();
    process.exit(0);
});
// Start server
async function startServer() {
    try {
        // Test database connection
        await exports.prisma.$connect();
        logger_1.logger.info('✅ Database connected successfully');
        app.listen(PORT, () => {
            logger_1.logger.info(`🚀 Server running on port ${PORT}`);
            logger_1.logger.info(`📝 Environment: ${process.env.NODE_ENV}`);
            logger_1.logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
        });
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    logger_1.logger.error('Unhandled Promise Rejection:', err);
    process.exit(1);
});
startServer();
