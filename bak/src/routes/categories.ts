import { Router } from 'express';
import { getAllCategories, getCategoryById } from '../controllers/category.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);

export default router;
