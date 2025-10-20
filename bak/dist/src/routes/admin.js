"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("@/controllers/admin.controller");
const auth_1 = require("@/middleware/auth");
const auth_2 = require("@/middleware/auth");
const validation_1 = require("@/middleware/validation");
const admin_1 = require("@/validations/admin");
const router = (0, express_1.Router)();
// Toutes les routes admin nécessitent une authentification et le rôle ADMIN
router.use(auth_1.authenticateToken);
router.use((0, auth_2.authorizeRoles)('ADMIN'));
// Gestion des utilisateurs
router.get('/users', admin_controller_1.getAllUsers);
router.get('/users/:id', admin_controller_1.getUserById);
router.put('/users/:id/status', (0, validation_1.validateRequest)(admin_1.updateUserStatusSchema), admin_controller_1.updateUserStatus);
router.delete('/users/:id', admin_controller_1.deleteUser);
// Gestion des annonces
router.get('/annonces', admin_controller_1.getAllAnnonces);
router.put('/annonces/:id/status', (0, validation_1.validateRequest)(admin_1.updateAnnonceStatusSchema), admin_controller_1.updateAnnonceStatus);
router.delete('/annonces/:id', admin_controller_1.deleteAnnonce);
// Gestion des annonces en attente (nouveau workflow)
router.get('/annonces/pending', admin_controller_1.getPendingAnnonces);
router.post('/annonces/:id/approve', admin_controller_1.approveAnnonce);
router.post('/annonces/:id/reject', admin_controller_1.rejectAnnonce);
// Statistiques
router.get('/dashboard/stats', admin_controller_1.getDashboardStats);
exports.default = router;
