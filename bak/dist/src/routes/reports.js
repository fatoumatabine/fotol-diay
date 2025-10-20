"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const report_controller_1 = require("../controllers/report.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Toutes les routes nécessitent une authentification
router.use(auth_1.authenticate);
// Créer un signalement
router.post('/', report_controller_1.ReportController.createReport);
// Récupérer tous les signalements (admin seulement)
router.get('/', auth_1.requireAdmin, report_controller_1.ReportController.getReports);
// Traiter un signalement (admin seulement)
router.patch('/:reportId/resolve', auth_1.requireAdmin, report_controller_1.ReportController.resolveReport);
// Supprimer un signalement (admin seulement)
router.delete('/:reportId', auth_1.requireAdmin, report_controller_1.ReportController.deleteReport);
exports.default = router;
