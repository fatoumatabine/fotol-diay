"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireOwnershipOrAdmin = exports.authorizeRoles = exports.authenticateToken = exports.requireSellerOrAdmin = exports.requireAdmin = exports.optionalAuth = exports.authorize = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const index_1 = require("@/index");
const errorHandler_1 = require("./errorHandler");
const logger_1 = require("@/config/logger");
// Authentication middleware
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new errorHandler_1.AuthenticationError('Access token is required');
        }
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        if (!token) {
            throw new errorHandler_1.AuthenticationError('Access token is required');
        }
        // Check for development token
        if (token === 'dev-token-123456789') {
            // Create mock user for development
            req.user = {
                userId: 'dev-user-123',
                email: 'vendeur@test.com',
                role: 'SELLER',
                firstName: 'Vendeur',
                lastName: 'Test',
            };
            return next();
        }
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        // Check if user still exists and is active
        const user = await index_1.prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                role: true,
                firstName: true,
                lastName: true,
                isActive: true,
            },
        });
        if (!user) {
            throw new errorHandler_1.AuthenticationError('User no longer exists');
        }
        if (!user.isActive) {
            throw new errorHandler_1.AuthenticationError('Account has been deactivated');
        }
        // Attach user to request object
        req.user = {
            userId: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName || undefined,
            lastName: user.lastName || undefined,
        };
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            next(new errorHandler_1.AuthenticationError('Invalid token'));
        }
        else if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            next(new errorHandler_1.AuthenticationError('Token has expired'));
        }
        else {
            next(error);
        }
    }
};
exports.authenticate = authenticate;
// Authorization middleware factory
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw new errorHandler_1.AuthenticationError('Authentication required');
        }
        if (!roles.includes(req.user.role)) {
            logger_1.logger.warn('Access denied:', {
                userId: req.user.userId,
                userRole: req.user.role,
                requiredRoles: roles,
                url: req.originalUrl,
                method: req.method,
            });
            throw new errorHandler_1.AuthorizationError(`Access denied. Required roles: ${roles.join(', ')}`);
        }
        next();
    };
};
exports.authorize = authorize;
// Optional authentication middleware
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }
        const token = authHeader.substring(7);
        if (!token) {
            return next();
        }
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        // Check if user still exists and is active
        const user = await index_1.prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                role: true,
                firstName: true,
                lastName: true,
                isActive: true,
            },
        });
        if (user && user.isActive) {
            req.user = {
                userId: user.id,
                email: user.email,
                role: user.role,
                firstName: user.firstName || undefined,
                lastName: user.lastName || undefined,
            };
        }
        next();
    }
    catch (error) {
        // If token is invalid, just continue without user
        next();
    }
};
exports.optionalAuth = optionalAuth;
// Admin only middleware
exports.requireAdmin = (0, exports.authorize)('ADMIN');
// Seller or Admin middleware
exports.requireSellerOrAdmin = (0, exports.authorize)('SELLER', 'ADMIN');
// Alias for authenticate function
exports.authenticateToken = exports.authenticate;
// Authorization middleware for roles
exports.authorizeRoles = exports.authorize;
// Check if user owns resource or is admin
const requireOwnershipOrAdmin = (resourceUserIdField = 'userId') => {
    return (req, res, next) => {
        if (!req.user) {
            throw new errorHandler_1.AuthenticationError('Authentication required');
        }
        if (req.user.role === 'ADMIN') {
            return next();
        }
        const resourceUserId = req.body[resourceUserIdField] || req.params[resourceUserIdField];
        if (req.user.userId !== resourceUserId) {
            throw new errorHandler_1.AuthorizationError('Access denied: resource ownership required');
        }
        next();
    };
};
exports.requireOwnershipOrAdmin = requireOwnershipOrAdmin;
