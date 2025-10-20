import rateLimit from 'express-rate-limit';
import { RateLimitError } from './errorHandler';
import { logger } from '@/config/logger';

// Rate limiter configuration
export const rateLimitMiddleware = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: {
      message: 'Too many requests from this IP, please try again later.',
    },
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res, next, options) => {
    logger.warn('Rate limit exceeded:', {
      ip: req.ip,
      url: req.originalUrl,
      method: req.method,
    });

    const error = new RateLimitError('Too many requests');
    next(error);
  },
  skip: req => {
    // Skip rate limiting for health checks
    if (req.originalUrl === '/health') {
      return true;
    }

    // Skip rate limiting in development
    if (process.env.NODE_ENV === 'development') {
      return true;
    }

    return false;
  },
  keyGenerator: req => {
    // Use IP address as the key
    return req.ip || req.connection.remoteAddress || 'unknown';
  },
});

// More strict rate limiting for authentication routes
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs for auth routes
  message: {
    success: false,
    error: {
      message: 'Too many authentication attempts, please try again later.',
    },
  },
  handler: (req, res, next, options) => {
    logger.warn('Auth rate limit exceeded:', {
      ip: req.ip,
      url: req.originalUrl,
      method: req.method,
    });

    const error = new RateLimitError('Too many authentication attempts');
    next(error);
  },
  skip: () => process.env.NODE_ENV === 'development',
});

// Rate limiting for file uploads
export const uploadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 uploads per hour
  message: {
    success: false,
    error: {
      message: 'Too many file uploads, please try again later.',
    },
  },
  handler: (req, res, next, options) => {
    logger.warn('Upload rate limit exceeded:', {
      ip: req.ip,
      url: req.originalUrl,
      method: req.method,
    });

    const error = new RateLimitError('Too many file uploads');
    next(error);
  },
  skip: () => process.env.NODE_ENV === 'development',
});
