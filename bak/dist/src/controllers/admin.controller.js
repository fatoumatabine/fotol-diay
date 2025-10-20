"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rejectAnnonce = exports.approveAnnonce = exports.getPendingAnnonces = exports.getDashboardStats = exports.deleteAnnonce = exports.updateAnnonceStatus = exports.getAllAnnonces = exports.deleteUser = exports.updateUserStatus = exports.getUserById = exports.getAllUsers = void 0;
const index_1 = require("@/index");
const logger_1 = require("@/config/logger");
// Contrôleur pour la gestion administrative des annonces
const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search, role, isActive } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const where = {};
        if (search) {
            where.OR = [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
            ];
        }
        if (role) {
            where.role = role;
        }
        if (isActive !== undefined) {
            where.isActive = isActive === 'true';
        }
        const users = await index_1.prisma.user.findMany({
            where,
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
                isVerified: true,
                createdAt: true,
                _count: {
                    select: {
                        annonces: true,
                        payments: true,
                        contacts: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limitNum,
        });
        const total = await index_1.prisma.user.count({ where });
        res.json({
            success: true,
            data: {
                users,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    pages: Math.ceil(total / limitNum),
                },
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des utilisateurs:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getAllUsers = getAllUsers;
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await index_1.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
                isVerified: true,
                avatar: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: {
                        annonces: true,
                        payments: true,
                        contacts: true,
                    },
                },
            },
        });
        if (!user) {
            return res.status(404).json({
                success: false,
                error: { message: 'Utilisateur non trouvé' },
            });
        }
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getUserById = getUserById;
const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;
        const user = await index_1.prisma.user.update({
            where: { id },
            data: { isActive },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                isActive: true,
                updatedAt: true,
            },
        });
        logger_1.logger.info(`Statut utilisateur mis à jour: ${user.email} -> ${isActive ? 'actif' : 'inactif'}`);
        res.json({
            success: true,
            data: { user },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la mise à jour du statut utilisateur:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.updateUserStatus = updateUserStatus;
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        // Vérifier que l'utilisateur existe
        const user = await index_1.prisma.user.findUnique({
            where: { id },
            select: { id: true, email: true },
        });
        if (!user) {
            return res.status(404).json({
                success: false,
                error: { message: 'Utilisateur non trouvé' },
            });
        }
        await index_1.prisma.user.delete({
            where: { id },
        });
        logger_1.logger.info(`Utilisateur supprimé: ${user.email}`);
        res.json({
            success: true,
            message: 'Utilisateur supprimé avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la suppression de l\'utilisateur:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.deleteUser = deleteUser;
const getAllAnnonces = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, category } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const where = {};
        if (status) {
            where.status = status;
        }
        if (category) {
            where.category = {
                name: {
                    contains: category,
                    mode: 'insensitive',
                },
            };
        }
        const annonces = await index_1.prisma.annonce.findMany({
            where,
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
                images: {
                    where: { isPrimary: true },
                    take: 1,
                },
                _count: {
                    select: {
                        contacts: true,
                        payments: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limitNum,
        });
        const total = await index_1.prisma.annonce.count({ where });
        res.json({
            success: true,
            data: {
                annonces,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    pages: Math.ceil(total / limitNum),
                },
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des annonces admin:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getAllAnnonces = getAllAnnonces;
const updateAnnonceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const annonce = await index_1.prisma.annonce.update({
            where: { id },
            data: { status },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        logger_1.logger.info(`Statut annonce mis à jour: ${annonce.title} -> ${status}`);
        res.json({
            success: true,
            data: { annonce },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la mise à jour du statut annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.updateAnnonceStatus = updateAnnonceStatus;
const deleteAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
            select: { id: true, title: true },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' },
            });
        }
        await index_1.prisma.annonce.delete({
            where: { id },
        });
        logger_1.logger.info(`Annonce supprimée par admin: ${annonce.title}`);
        res.json({
            success: true,
            message: 'Annonce supprimée avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la suppression de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.deleteAnnonce = deleteAnnonce;
const getDashboardStats = async (req, res) => {
    try {
        const [totalUsers, activeUsers, totalAnnonces, publishedAnnonces, pendingAnnonces, totalPayments, completedPayments, recentUsers, recentAnnonces,] = await Promise.all([
            index_1.prisma.user.count(),
            index_1.prisma.user.count({ where: { isActive: true } }),
            index_1.prisma.annonce.count(),
            index_1.prisma.annonce.count({ where: { status: 'PUBLISHED' } }),
            index_1.prisma.annonce.count({ where: { status: 'PENDING' } }),
            index_1.prisma.payment.count(),
            index_1.prisma.payment.count({ where: { status: 'COMPLETED' } }),
            index_1.prisma.user.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    createdAt: true,
                },
            }),
            index_1.prisma.annonce.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: {
                    category: true,
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                },
            }),
        ]);
        res.json({
            success: true,
            data: {
                stats: {
                    users: {
                        total: totalUsers,
                        active: activeUsers,
                    },
                    annonces: {
                        total: totalAnnonces,
                        published: publishedAnnonces,
                        pending: pendingAnnonces,
                    },
                    payments: {
                        total: totalPayments,
                        completed: completedPayments,
                    },
                },
                recent: {
                    users: recentUsers,
                    annonces: recentAnnonces,
                },
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des statistiques:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getDashboardStats = getDashboardStats;
// Gestion administrative des annonces PENDING
const getPendingAnnonces = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const annonces = await index_1.prisma.annonce.findMany({
            where: { status: 'PENDING' },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
                images: {
                    orderBy: { sortOrder: 'asc' },
                },
                _count: {
                    select: {
                        contacts: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limitNum,
        });
        const total = await index_1.prisma.annonce.count({ where: { status: 'PENDING' } });
        res.json({
            success: true,
            data: {
                annonces,
                pagination: {
                    page: pageNum,
                    limit: limitNum,
                    total,
                    pages: Math.ceil(total / limitNum),
                },
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des annonces en attente:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getPendingAnnonces = getPendingAnnonces;
const approveAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const adminId = req.user.userId;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' },
            });
        }
        if (annonce.status !== 'PENDING') {
            return res.status(400).json({
                success: false,
                error: { message: 'Cette annonce n\'est pas en attente de validation' },
            });
        }
        // Approuver l'annonce
        const updatedAnnonce = await index_1.prisma.annonce.update({
            where: { id },
            data: {
                status: 'PUBLISHED',
                approvedAt: new Date(),
                approvedBy: adminId,
            },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        // TODO: Créer une notification pour le vendeur
        // await createNotification({
        //   userId: annonce.userId,
        //   type: 'ANNONCE_APPROVED',
        //   title: 'Annonce approuvée',
        //   message: `Votre annonce "${annonce.title}" a été approuvée et est maintenant visible.`,
        //   data: { annonceId: id }
        // });
        logger_1.logger.info(`Annonce approuvée par admin ${adminId}: ${annonce.title}`);
        res.json({
            success: true,
            data: { annonce: updatedAnnonce },
            message: 'Annonce approuvée avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de l\'approbation de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.approveAnnonce = approveAnnonce;
const rejectAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        const adminId = req.user.userId;
        if (!reason || reason.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: { message: 'Une raison de rejet est requise' },
            });
        }
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' },
            });
        }
        if (annonce.status !== 'PENDING') {
            return res.status(400).json({
                success: false,
                error: { message: 'Cette annonce n\'est pas en attente de validation' },
            });
        }
        // Rejeter l'annonce
        const updatedAnnonce = await index_1.prisma.annonce.update({
            where: { id },
            data: {
                status: 'REJECTED',
                rejectedAt: new Date(),
                rejectedBy: adminId,
                rejectionReason: reason,
            },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
        });
        // TODO: Créer une notification pour le vendeur avec la raison
        // await createNotification({
        //   userId: annonce.userId,
        //   type: 'ANNONCE_REJECTED',
        //   title: 'Annonce rejetée',
        //   message: `Votre annonce "${annonce.title}" a été rejetée. Raison: ${reason}`,
        //   data: { annonceId: id, reason }
        // });
        logger_1.logger.info(`Annonce rejetée par admin ${adminId}: ${annonce.title} - Raison: ${reason}`);
        res.json({
            success: true,
            data: { annonce: updatedAnnonce },
            message: 'Annonce rejetée avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors du rejet de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.rejectAnnonce = rejectAnnonce;
