import { Router } from 'express';
import {
  getAllAnnonces,
  getAnnonceById,
  createAnnonce,
  updateAnnonce,
  deleteAnnonce,
  getAnnoncesByUser,
  searchAnnonces,
  getSellerStats,
  getSellerMetrics,
  markAsSold,
  renewAnnonce,
  getAnnonceStats,
  promoteAnnonce,
} from '@/controllers/annonce.controller';
import { authenticateToken } from '@/middleware/auth';
import { validateRequest } from '@/middleware/validation';
import { uploadSingleImage, uploadMultipleImages, handleUploadError } from '@/middleware/upload';
import {
  createAnnonceSchema,
  updateAnnonceSchema,
  searchAnnoncesSchema,
} from '@/validations/annonces';

const router = Router();

// Routes publiques
router.get('/', validateRequest(searchAnnoncesSchema, 'query'), getAllAnnonces);
router.get('/search', validateRequest(searchAnnoncesSchema, 'query'), searchAnnonces);
router.get('/:id', getAnnonceById);

// Routes protégées
router.get('/user/annonces', authenticateToken, getAnnoncesByUser);
router.get('/seller/stats', authenticateToken, getSellerStats);
router.get('/seller/metrics', authenticateToken, getSellerMetrics);
// Création d'annonce avec une seule image
router.post(
  '/',
  authenticateToken,
  uploadSingleImage,
  handleUploadError,
  validateRequest(createAnnonceSchema),
  createAnnonce,
);

// Création d'annonce avec plusieurs images
router.post(
  '/multiple',
  authenticateToken,
  uploadMultipleImages,
  handleUploadError,
  validateRequest(createAnnonceSchema),
  createAnnonce,
);

// Mise à jour d'une annonce avec possibilité de changer l'image
router.put(
  '/:id',
  authenticateToken,
  uploadSingleImage,
  handleUploadError,
  validateRequest(updateAnnonceSchema),
  updateAnnonce,
);

// Suppression d'une annonce et de ses images
router.delete('/:id', authenticateToken, deleteAnnonce);

// Routes pour les actions sur les annonces du vendeur
router.post('/:id/sold', authenticateToken, markAsSold);
router.post('/:id/renew', authenticateToken, renewAnnonce);
router.get('/:id/stats', authenticateToken, getAnnonceStats);
router.post('/:id/promote', authenticateToken, promoteAnnonce);

export default router;
