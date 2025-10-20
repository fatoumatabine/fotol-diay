"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const annonce_controller_1 = require("@/controllers/annonce.controller");
const auth_1 = require("@/middleware/auth");
const validation_1 = require("@/middleware/validation");
const upload_1 = require("@/middleware/upload");
const annonces_1 = require("@/validations/annonces");
const router = (0, express_1.Router)();
// Routes publiques
router.get('/', (0, validation_1.validateRequest)(annonces_1.searchAnnoncesSchema, 'query'), annonce_controller_1.getAllAnnonces);
router.get('/search', (0, validation_1.validateRequest)(annonces_1.searchAnnoncesSchema, 'query'), annonce_controller_1.searchAnnonces);
router.get('/:id', annonce_controller_1.getAnnonceById);
// Routes protégées
router.get('/user/annonces', auth_1.authenticateToken, annonce_controller_1.getAnnoncesByUser);
router.get('/seller/stats', auth_1.authenticateToken, annonce_controller_1.getSellerStats);
router.get('/seller/metrics', auth_1.authenticateToken, annonce_controller_1.getSellerMetrics);
// Création d'annonce avec une seule image
router.post('/', auth_1.authenticateToken, upload_1.uploadSingleImage, upload_1.handleUploadError, (0, validation_1.validateRequest)(annonces_1.createAnnonceSchema), annonce_controller_1.createAnnonce);
// Création d'annonce avec plusieurs images
router.post('/multiple', auth_1.authenticateToken, upload_1.uploadMultipleImages, upload_1.handleUploadError, (0, validation_1.validateRequest)(annonces_1.createAnnonceSchema), annonce_controller_1.createAnnonce);
// Mise à jour d'une annonce avec possibilité de changer l'image
router.put('/:id', auth_1.authenticateToken, upload_1.uploadSingleImage, upload_1.handleUploadError, (0, validation_1.validateRequest)(annonces_1.updateAnnonceSchema), annonce_controller_1.updateAnnonce);
// Suppression d'une annonce et de ses images
router.delete('/:id', auth_1.authenticateToken, annonce_controller_1.deleteAnnonce);
// Routes pour les actions sur les annonces du vendeur
router.post('/:id/sold', auth_1.authenticateToken, annonce_controller_1.markAsSold);
router.post('/:id/renew', auth_1.authenticateToken, annonce_controller_1.renewAnnonce);
router.get('/:id/stats', auth_1.authenticateToken, annonce_controller_1.getAnnonceStats);
router.post('/:id/promote', auth_1.authenticateToken, annonce_controller_1.promoteAnnonce);
exports.default = router;
