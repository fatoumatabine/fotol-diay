"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadRateLimit = exports.authRateLimit = exports.rateLimitMiddleware = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const errorHandler_1 = require("./errorHandler");
const logger_1 = require("@/config/logger");
// Rate limiter configuration
exports.rateLimitMiddleware = (0, express_rate_limit_1.default)({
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
        logger_1.logger.warn('Rate limit exceeded:', {
            ip: req.ip,
            url: req.originalUrl,
            method: req.method,
        });
        const error = new errorHandler_1.RateLimitError('Too many requests');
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
exports.authRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs for auth routes
    message: {
        success: false,
        error: {
            message: 'Too many authentication attempts, please try again later.',
        },
    },
    handler: (req, res, next, options) => {
        logger_1.logger.warn('Auth rate limit exceeded:', {
            ip: req.ip,
            url: req.originalUrl,
            method: req.method,
        });
        const error = new errorHandler_1.RateLimitError('Too many authentication attempts');
        next(error);
    },
    skip: () => process.env.NODE_ENV === 'development',
});
// Rate limiting for file uploads
exports.uploadRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // Limit each IP to 10 uploads per hour
    message: {
        success: false,
        error: {
            message: 'Too many file uploads, please try again later.',
        },
    },
    handler: (req, res, next, options) => {
        logger_1.logger.warn('Upload rate limit exceeded:', {
            ip: req.ip,
            url: req.originalUrl,
            method: req.method,
        });
        const error = new errorHandler_1.RateLimitError('Too many file uploads');
        next(error);
    },
    skip: () => process.env.NODE_ENV === 'development',
});
