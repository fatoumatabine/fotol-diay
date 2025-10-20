"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const review_controller_1 = require("../controllers/review.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Toutes les routes nécessitent une authentification
router.use(auth_1.authenticate);
// Créer un avis
router.post('/', review_controller_1.ReviewController.createReview);
// Récupérer les avis d'un utilisateur
router.get('/user/:userId', review_controller_1.ReviewController.getUserReviews);
// Supprimer un avis (admin seulement)
router.delete('/:reviewId', review_controller_1.ReviewController.deleteReview);
exports.default = router;
