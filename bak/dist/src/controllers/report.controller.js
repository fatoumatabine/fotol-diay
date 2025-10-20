"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class ReportController {
    /**
     * Créer un signalement
     */
    static async createReport(req, res) {
        try {
            const { type, reason, description, annonceId, userId } = req.body;
            const reporterId = req.user.userId;
            if (!type || !reason) {
                return res.status(400).json({
                    success: false,
                    message: 'Type et raison sont requis'
                });
            }
            // Vérifier qu'au moins une cible est spécifiée
            if (!annonceId && !userId) {
                return res.status(400).json({
                    success: false,
                    message: 'Vous devez signaler soit une annonce soit un utilisateur'
                });
            }
            // Vérifier que l'utilisateur ne se signale pas lui-même
            if (userId === reporterId) {
                return res.status(400).json({
                    success: false,
                    message: 'Vous ne pouvez pas vous signaler vous-même'
                });
            }
            // Vérifier que l'annonce existe si spécifiée
            if (annonceId) {
                const annonce = await prisma.annonce.findUnique({
                    where: { id: annonceId }
                });
                if (!annonce) {
                    return res.status(404).json({
                        success: false,
                        message: 'Annonce non trouvée'
                    });
                }
            }
            // Vérifier que l'utilisateur existe si spécifié
            if (userId) {
                const user = await prisma.user.findUnique({
                    where: { id: userId }
                });
                if (!user) {
                    return res.status(404).json({
                        success: false,
                        message: 'Utilisateur non trouvé'
                    });
                }
            }
            // Créer le signalement
            const report = await prisma.report.create({
                data: {
                    type,
                    reason,
                    description: description?.trim() || null,
                    reporterId,
                    annonceId,
                    userId
                },
                include: {
                    reporter: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true
                        }
                    },
                    annonce: {
                        select: {
                            id: true,
                            title: true
                        }
                    },
                    reportedUser: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true
                        }
                    }
                }
            });
            res.status(201).json({
                success: true,
                data: report,
                message: 'Signalement envoyé avec succès'
            });
        }
        catch (error) {
            console.error('Erreur lors de la création du signalement:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la création du signalement'
            });
        }
    }
    /**
     * Récupérer tous les signalements (admin seulement)
     */
    static async getReports(req, res) {
        try {
            const { status, type, page = 1, limit = 10 } = req.query;
            const where = {};
            if (status)
                where.status = status;
            if (type)
                where.type = type;
            const reports = await prisma.report.findMany({
                where,
                include: {
                    reporter: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true
                        }
                    },
                    annonce: {
                        select: {
                            id: true,
                            title: true,
                            status: true,
                            user: {
                                select: {
                                    id: true,
                                    firstName: true,
                                    lastName: true
                                }
                            }
                        }
                    },
                    reportedUser: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            isActive: true
                        }
                    }
                },
                orderBy: { createdAt: 'desc' },
                skip: (Number(page) - 1) * Number(limit),
                take: Number(limit)
            });
            const total = await prisma.report.count({ where });
            res.json({
                success: true,
                data: {
                    reports,
                    pagination: {
                        page: Number(page),
                        limit: Number(limit),
                        total,
                        pages: Math.ceil(total / Number(limit))
                    }
                }
            });
        }
        catch (error) {
            console.error('Erreur lors de la récupération des signalements:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des signalements'
            });
        }
    }
    /**
     * Traiter un signalement (admin seulement)
     */
    static async resolveReport(req, res) {
        try {
            const { reportId } = req.params;
            const { action, adminNote } = req.body; // action: 'resolve', 'dismiss', 'ban_user', 'delete_annonce'
            const adminId = req.user.userId;
            const report = await prisma.report.findUnique({
                where: { id: reportId },
                include: {
                    annonce: true,
                    reportedUser: true
                }
            });
            if (!report) {
                return res.status(404).json({
                    success: false,
                    message: 'Signalement non trouvé'
                });
            }
            if (report.status !== 'PENDING') {
                return res.status(400).json({
                    success: false,
                    message: 'Ce signalement a déjà été traité'
                });
            }
            // Traiter selon l'action
            switch (action) {
                case 'resolve':
                    // Marquer comme résolu
                    await prisma.report.update({
                        where: { id: reportId },
                        data: {
                            status: 'RESOLVED',
                            resolvedAt: new Date(),
                            resolvedBy: adminId
                        }
                    });
                    break;
                case 'dismiss':
                    // Rejeter le signalement
                    await prisma.report.update({
                        where: { id: reportId },
                        data: {
                            status: 'DISMISSED',
                            resolvedAt: new Date(),
                            resolvedBy: adminId
                        }
                    });
                    break;
                case 'ban_user':
                    // Bannir l'utilisateur
                    if (report.reportedUser) {
                        await prisma.user.update({
                            where: { id: report.reportedUser.id },
                            data: { isActive: false }
                        });
                        await prisma.report.update({
                            where: { id: reportId },
                            data: {
                                status: 'RESOLVED',
                                resolvedAt: new Date(),
                                resolvedBy: adminId
                            }
                        });
                    }
                    break;
                case 'delete_annonce':
                    // Supprimer l'annonce
                    if (report.annonce) {
                        await prisma.annonce.update({
                            where: { id: report.annonce.id },
                            data: { status: 'REJECTED' }
                        });
                        await prisma.report.update({
                            where: { id: reportId },
                            data: {
                                status: 'RESOLVED',
                                resolvedAt: new Date(),
                                resolvedBy: adminId
                            }
                        });
                    }
                    break;
                default:
                    return res.status(400).json({
                        success: false,
                        message: 'Action non valide'
                    });
            }
            res.json({
                success: true,
                message: 'Signalement traité avec succès'
            });
        }
        catch (error) {
            console.error('Erreur lors du traitement du signalement:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors du traitement du signalement'
            });
        }
    }
    /**
     * Supprimer un signalement (admin seulement)
     */
    static async deleteReport(req, res) {
        try {
            const { reportId } = req.params;
            const report = await prisma.report.findUnique({
                where: { id: reportId }
            });
            if (!report) {
                return res.status(404).json({
                    success: false,
                    message: 'Signalement non trouvé'
                });
            }
            await prisma.report.delete({
                where: { id: reportId }
            });
            res.json({
                success: true,
                message: 'Signalement supprimé'
            });
        }
        catch (error) {
            console.error('Erreur lors de la suppression du signalement:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la suppression du signalement'
            });
        }
    }
}
exports.ReportController = ReportController;
