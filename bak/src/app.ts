import express from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { rateLimitMiddleware } from './middleware/rateLimit';

// Routes
import authRoutes from './routes/auth';
import annonceRoutes from './routes/annonces';
import paymentRoutes from './routes/payments';
import adminRoutes from './routes/admin';
import contactRoutes from './routes/contact';
import categoryRoutes from './routes/categories';
import messageRoutes from './routes/messages';
import reviewRoutes from './routes/reviews';
import reportRoutes from './routes/reports';

const app = express();

// Middlewares
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:45201', 'http://localhost:3000', 'http://localhost:3001', 'http://localhost:43933', 'http://localhost:39547', 'http://localhost:45329'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Cache-Control', 'Pragma', 'cache-control', 'Cache-Control']
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimitMiddleware);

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

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/annonces`, annonceRoutes);
app.use(`${apiPrefix}/payments`, paymentRoutes);
app.use(`${apiPrefix}/admin`, adminRoutes);
app.use(`${apiPrefix}/contact`, contactRoutes);
app.use(`${apiPrefix}/categories`, categoryRoutes);
app.use(`${apiPrefix}/messages`, messageRoutes);
app.use(`${apiPrefix}/reviews`, reviewRoutes);
app.use(`${apiPrefix}/reports`, reportRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export { app };