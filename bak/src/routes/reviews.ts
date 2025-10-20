import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Créer un avis
router.post('/', ReviewController.createReview);

// Récupérer les avis d'un utilisateur
router.get('/user/:userId', ReviewController.getUserReviews);

// Supprimer un avis (admin seulement)
router.delete('/:reviewId', ReviewController.deleteReview);

export default router;