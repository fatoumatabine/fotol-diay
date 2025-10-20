import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getAllAnnonces,
  updateAnnonceStatus,
  deleteAnnonce,
  getDashboardStats,
  getPendingAnnonces,
  approveAnnonce,
  rejectAnnonce,
} from '@/controllers/admin.controller';
import { authenticateToken } from '@/middleware/auth';
import { authorizeRoles } from '@/middleware/auth';
import { validateRequest } from '@/middleware/validation';
import { updateUserStatusSchema, updateAnnonceStatusSchema } from '@/validations/admin';

const router = Router();

// Toutes les routes admin nécessitent une authentification et le rôle ADMIN
router.use(authenticateToken);
router.use(authorizeRoles('ADMIN'));

// Gestion des utilisateurs
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/status', validateRequest(updateUserStatusSchema), updateUserStatus);
router.delete('/users/:id', deleteUser);

// Gestion des annonces
router.get('/annonces', getAllAnnonces);
router.put('/annonces/:id/status', validateRequest(updateAnnonceStatusSchema), updateAnnonceStatus);
router.delete('/annonces/:id', deleteAnnonce);

// Gestion des annonces en attente (nouveau workflow)
router.get('/annonces/pending', getPendingAnnonces);
router.post('/annonces/:id/approve', approveAnnonce);
router.post('/annonces/:id/reject', rejectAnnonce);

// Statistiques
router.get('/dashboard/stats', getDashboardStats);

export default router;
