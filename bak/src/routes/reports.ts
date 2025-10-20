import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Créer un signalement
router.post('/', ReportController.createReport);

// Récupérer tous les signalements (admin seulement)
router.get('/', requireAdmin, ReportController.getReports);

// Traiter un signalement (admin seulement)
router.patch('/:reportId/resolve', requireAdmin, ReportController.resolveReport);

// Supprimer un signalement (admin seulement)
router.delete('/:reportId', requireAdmin, ReportController.deleteReport);

export default router;