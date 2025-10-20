"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.me = exports.logout = exports.refreshToken = exports.login = exports.register = void 0;
const index_1 = require("@/index");
const logger_1 = require("@/config/logger");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const register = async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone } = req.body;
        // Vérifier si l'utilisateur existe déjà
        const existingUser = await index_1.prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: { message: 'Utilisateur déjà existant avec cet email' },
            });
        }
        // Hasher le mot de passe
        const hashedPassword = await bcryptjs_1.default.hash(password, 12);
        // Créer l'utilisateur
        const user = await index_1.prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                firstName,
                lastName,
                phone,
                role: 'SELLER',
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
        // Générer le token JWT
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
        logger_1.logger.info(`Nouvel utilisateur créé: ${user.email}`);
        res.status(201).json({
            success: true,
            data: {
                user,
                token,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de l\'inscription:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Trouver l'utilisateur
        const user = await index_1.prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                email: true,
                password: true,
                firstName: true,
                lastName: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                error: { message: 'Email ou mot de passe incorrect' },
            });
        }
        // Vérifier le mot de passe
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: { message: 'Email ou mot de passe incorrect' },
            });
        }
        // Générer le token JWT
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
        // Retirer le mot de passe de la réponse
        const { password: _, ...userWithoutPassword } = user;
        logger_1.logger.info(`Utilisateur connecté: ${user.email}`);
        res.json({
            success: true,
            data: {
                user: userWithoutPassword,
                token,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la connexion:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.login = login;
const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                error: { message: 'Refresh token requis' },
            });
        }
        // Vérifier le refresh token
        const decoded = jsonwebtoken_1.default.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret');
        // Générer un nouveau token d'accès
        const newToken = jsonwebtoken_1.default.sign({ userId: decoded.userId, email: decoded.email, role: decoded.role }, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
        res.json({
            success: true,
            data: { token: newToken },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors du rafraîchissement du token:', error);
        res.status(401).json({
            success: false,
            error: { message: 'Token de rafraîchissement invalide' },
        });
    }
};
exports.refreshToken = refreshToken;
const logout = async (req, res) => {
    // Dans une implémentation réelle, vous pourriez vouloir invalider le token côté serveur
    res.json({
        success: true,
        message: 'Déconnexion réussie',
    });
};
exports.logout = logout;
const me = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await index_1.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
                isVerified: true,
                avatar: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        if (!user) {
            return res.status(404).json({
                success: false,
                error: { message: 'Utilisateur non trouvé' },
            });
        }
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération du profil:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.me = me;
