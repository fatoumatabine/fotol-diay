"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("@/controllers/auth.controller");
const auth_1 = require("@/middleware/auth");
const validation_1 = require("@/middleware/validation");
const auth_2 = require("@/validations/auth");
const router = (0, express_1.Router)();
// Routes publiques
router.post('/register', (0, validation_1.validateRequest)(auth_2.registerSchema), auth_controller_1.register);
router.post('/login', (0, validation_1.validateRequest)(auth_2.loginSchema), auth_controller_1.login);
router.post('/refresh', (0, validation_1.validateRequest)(auth_2.refreshTokenSchema), auth_controller_1.refreshToken);
router.post('/logout', auth_controller_1.logout);
// Routes protégées
router.get('/me', auth_1.authenticateToken, auth_controller_1.me);
exports.default = router;
