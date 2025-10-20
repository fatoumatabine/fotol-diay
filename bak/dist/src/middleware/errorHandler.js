"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.RateLimitError = exports.ConflictError = exports.NotFoundError = exports.AuthorizationError = exports.AuthenticationError = exports.ValidationError = void 0;
const logger_1 = require("@/config/logger");
const library_1 = require("@prisma/client/runtime/library");
const zod_1 = require("zod");
class ValidationError extends Error {
    errors;
    statusCode = 400;
    isOperational = true;
    constructor(message, errors) {
        super(message);
        this.errors = errors;
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
class AuthenticationError extends Error {
    statusCode = 401;
    isOperational = true;
    constructor(message = 'Authentication required') {
        super(message);
        this.name = 'AuthenticationError';
    }
}
exports.AuthenticationError = AuthenticationError;
class AuthorizationError extends Error {
    statusCode = 403;
    isOperational = true;
    constructor(message = 'Access denied') {
        super(message);
        this.name = 'AuthorizationError';
    }
}
exports.AuthorizationError = AuthorizationError;
class NotFoundError extends Error {
    statusCode = 404;
    isOperational = true;
    constructor(message = 'Resource not found') {
        super(message);
        this.name = 'NotFoundError';
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends Error {
    statusCode = 409;
    isOperational = true;
    constructor(message = 'Resource already exists') {
        super(message);
        this.name = 'ConflictError';
    }
}
exports.ConflictError = ConflictError;
class RateLimitError extends Error {
    statusCode = 429;
    isOperational = true;
    constructor(message = 'Too many requests') {
        super(message);
        this.name = 'RateLimitError';
    }
}
exports.RateLimitError = RateLimitError;
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    // Log error
    logger_1.logger.error('Error occurred:', {
        message: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
    });
    // Prisma errors
    if (err instanceof library_1.PrismaClientKnownRequestError) {
        switch (err.code) {
            case 'P2002':
                error = new ConflictError('Unique constraint violation');
                break;
            case 'P2025':
                error = new NotFoundError('Record not found');
                break;
            case 'P2003':
                error = new ValidationError('Foreign key constraint failed');
                break;
            default:
                error = new ValidationError('Database error');
        }
    }
    // Zod validation errors
    if (err instanceof zod_1.ZodError) {
        const validationErrors = err.errors.map(error => ({
            field: error.path.join('.'),
            message: error.message,
        }));
        error = new ValidationError('Validation failed', validationErrors);
    }
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        error = new AuthenticationError('Invalid token');
    }
    if (err.name === 'TokenExpiredError') {
        error = new AuthenticationError('Token expired');
    }
    // Multer errors
    if (err.name === 'MulterError') {
        if (err.message === 'File too large') {
            error = new ValidationError('File size too large');
        }
        else {
            error = new ValidationError('File upload error');
        }
    }
    // Send error response
    const statusCode = err.statusCode || 500;
    const message = error.message || 'Internal server error';
    const errors = err.errors;
    res.status(statusCode).json({
        success: false,
        error: {
            message,
            ...(errors && { errors }),
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        },
    });
};
exports.errorHandler = errorHandler;
