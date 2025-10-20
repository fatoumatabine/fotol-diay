import { Router } from 'express';
import {
  createContact,
  getContacts,
  getContactById,
  deleteContact,
} from '@/controllers/contact.controller';
import { authenticateToken } from '@/middleware/auth';
import { validateRequest } from '@/middleware/validation';
import { createContactSchema } from '@/validations/contact';

const router = Router();

// Route publique pour créer un contact
router.post('/:annonceId', validateRequest(createContactSchema), createContact);

// Routes protégées pour l'admin
router.use(authenticateToken);

// router.get('/', getContacts);
// router.get('/:id', getContactById);
// router.delete('/:id', deleteContact);

export default router;
