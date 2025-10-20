import { Router } from 'express';
import {
  createPayment,
  getPaymentById,
  getPaymentsByUser,
  handlePaymentWebhook,
  getPaymentMethods,
} from '@/controllers/payment.controller';
import { authenticateToken } from '@/middleware/auth';
import { validateRequest } from '@/middleware/validation';
import { createPaymentSchema } from '@/validations/payments';

const router = Router();

// Routes publiques
router.get('/methods', getPaymentMethods);
router.post('/webhook', handlePaymentWebhook);

// Routes protégées
router.use(authenticateToken);
router.post('/', validateRequest(createPaymentSchema), createPayment);
router.get('/:id', getPaymentById);
router.get('/user/my-payments', getPaymentsByUser);

export default router;
