import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { rateLimitMiddleware } from './middleware/rateLimit';
import { logger } from './config/logger';

// Import routes
import authRoutes from './routes/auth';
import annonceRoutes from './routes/annonces';
import adminRoutes from './routes/admin';
import contactRoutes from './routes/contact';
import paymentRoutes from './routes/payments';
import categoryRoutes from './routes/categories';
import messageRoutes from './routes/messages';

// Load environment variables
dotenv.config();

// Initialize Prisma Client
export const prisma = new PrismaClient();

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL?.split(',') || [
    'http://localhost:4200',
    'http://localhost:4201',
    'http://localhost:8080',
    'http://localhost:8082',
    'http://localhost:8083',
    'http://localhost:8084',
    'http://localhost:8085',  // Ajout d'un port supplémentaire au cas où
    'http://localhost:40029',
    'http://localhost:41819',
    'http://localhost:44259',  // Port du frontend Angular
    'http://localhost:41819',  // Port actuel du frontend Angular
    'http://localhost:44259'   // Port actuel du frontend Angular
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'cache-control'],
}));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
app.use('/api/', rateLimitMiddleware);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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
app.use('/api/auth', authRoutes);
app.use('/api/annonces', annonceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/messages', messageRoutes);

// API documentation (if swagger is enabled)
if (process.env.NODE_ENV === 'development') {
  // Swagger documentation will be added later
  console.log('📚 Swagger documentation available at /api-docs');
}

// Route pour servir la documentation API (temporaire)
app.get('/api-docs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>API Documentation - Fotol Diayye</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #333; }
        .endpoint { background: #f4f4f4; padding: 10px; margin: 10px 0; border-left: 4px solid #007bff; }
        .method { font-weight: bold; color: #007bff; }
      </style>
    </head>
    <body>
      <h1>API Documentation - Fotol Diayye</h1>
      <p>Documentation temporaire de l'API.</p>

      <h2>Endpoints principaux</h2>
      <div class="endpoint">
        <span class="method">GET</span> /health - Vérification de santé
      </div>
      <div class="endpoint">
        <span class="method">POST</span> /api/auth/login - Connexion
      </div>
      <div class="endpoint">
        <span class="method">POST</span> /api/annonces - Créer une annonce
      </div>
      <div class="endpoint">
        <span class="method">GET</span> /api/annonces - Lister les annonces
      </div>
    </body>
    </html>
  `);
});

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

// Start server
async function startServer() {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('✅ Database connected successfully');

    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV}`);
      logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

startServer();