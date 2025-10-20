import { Router } from 'express';
import { register, login, refreshToken, logout, me } from '@/controllers/auth.controller';
import { authenticateToken } from '@/middleware/auth';
import { validateRequest } from '@/middleware/validation';
import { registerSchema, loginSchema, refreshTokenSchema } from '@/validations/auth';

const router = Router();

// Routes publiques
router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/refresh', validateRequest(refreshTokenSchema), refreshToken);
router.post('/logout', logout);

// Routes protégées
router.get('/me', authenticateToken, me);

export default router;
