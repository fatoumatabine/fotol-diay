"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.promoteAnnonce = exports.renewAnnonce = exports.markAsSold = exports.getAnnonceStats = exports.getSellerMetrics = exports.getSellerStats = exports.searchAnnonces = exports.getAnnoncesByUser = exports.deleteAnnonce = exports.updateAnnonce = exports.createAnnonce = exports.getAnnonceById = exports.getAllAnnonces = void 0;
const index_1 = require("@/index");
const logger_1 = require("@/config/logger");
const getAllAnnonces = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, status = 'ACTIVE', // Changé de 'PUBLISHED' à 'ACTIVE' pour le nouveau workflow
        location, minPrice, maxPrice, condition, sortBy = 'createdAt', sortOrder = 'desc', } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Construire les filtres - seulement les annonces ACTIVE pour le public
        const where = {
            status: status,
        };
        if (category) {
            where.category = {
                name: {
                    contains: category,
                    mode: 'insensitive',
                },
            };
        }
        if (location) {
            where.location = {
                contains: location,
                mode: 'insensitive',
            };
        }
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) {
                where.price.gte = parseFloat(minPrice);
            }
            if (maxPrice) {
                where.price.lte = parseFloat(maxPrice);
            }
        }
        if (condition) {
            where.condition = condition;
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
                    },
                },
            },
            orderBy: {
                [sortBy]: sortOrder,
            },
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
        logger_1.logger.error('Erreur lors de la récupération des annonces:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getAllAnnonces = getAllAnnonces;
const getAnnonceById = async (req, res) => {
    try {
        const { id } = req.params;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
            include: {
                category: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        phone: true,
                        avatar: true,
                    },
                },
                images: {
                    orderBy: { sortOrder: 'asc' },
                },
                _count: {
                    select: {
                        contacts: true,
                        payments: true,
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
        // Incrémenter le compteur de vues
        await index_1.prisma.annonce.update({
            where: { id },
            data: { views: { increment: 1 } },
        });
        res.json({
            success: true,
            data: { annonce },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getAnnonceById = getAnnonceById;
const createAnnonce = async (req, res) => {
    try {
        const userId = req.user.userId;
        // Validation avec Zod
        const { createAnnonceWithFilesSchema } = await Promise.resolve().then(() => __importStar(require('@/validations/annonces')));
        const validationResult = createAnnonceWithFilesSchema.safeParse(req.body);
        if (!validationResult.success) {
            return res.status(400).json({
                success: false,
                error: {
                    message: 'Données de validation invalides',
                    details: validationResult.error.issues.map(issue => ({
                        field: issue.path.join('.'),
                        message: issue.message,
                    })),
                },
            });
        }
        const { title, description, price, categoryId, location, condition, isNegotiable, isDelivery, deliveryPrice, } = validationResult.data;
        // Récupérer les fichiers uploadés
        const files = req.files;
        if (!files || files.length === 0) {
            return res.status(400).json({
                success: false,
                error: {
                    message: 'Au moins une image est requise',
                },
            });
        }
        // Validation des fichiers images
        for (const file of files) {
            if (!file.mimetype.startsWith('image/')) {
                return res.status(400).json({
                    success: false,
                    error: {
                        message: `Le fichier ${file.originalname} n'est pas une image valide`,
                    },
                });
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB
                return res.status(400).json({
                    success: false,
                    error: {
                        message: `L'image ${file.originalname} dépasse la taille maximale de 5MB`,
                    },
                });
            }
        }
        // Créer l'annonce dans la base de données avec statut PENDING
        const annonce = await index_1.prisma.annonce.create({
            data: {
                title,
                description,
                price,
                categoryId,
                location,
                condition: condition || 'USED',
                isNegotiable: isNegotiable !== undefined ? isNegotiable : true,
                isDelivery: isDelivery !== undefined ? isDelivery : false,
                deliveryPrice: deliveryPrice || null,
                userId,
                status: 'PENDING', // Toujours PENDING à la création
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
        // Créer les enregistrements d'images dans la base de données
        const imagePromises = files.map(async (file, index) => {
            return index_1.prisma.image.create({
                data: {
                    annonceId: annonce.id,
                    url: file.path, // URL Cloudinary
                    publicId: file.filename, // Public ID Cloudinary
                    isPrimary: index === 0, // La première image est principale
                    sortOrder: index,
                },
            });
        });
        await Promise.all(imagePromises);
        logger_1.logger.info(`${files.length} images uploadées pour l'annonce ${annonce.id} créée par user ${userId} - Statut: PENDING`);
        res.status(201).json({
            success: true,
            data: { annonce },
            message: 'Annonce créée avec succès ! Elle sera visible après validation par l\'administrateur.',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la création de l\'annonce:', error);
        // Gestion spécifique des erreurs de validation Prisma
        if (error instanceof Error && error.message.includes('Foreign key constraint')) {
            return res.status(400).json({
                success: false,
                error: {
                    message: 'Catégorie invalide ou utilisateur non trouvé',
                },
            });
        }
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne lors de la création de l\'annonce' },
        });
    }
};
exports.createAnnonce = createAnnonce;
const updateAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const updateData = req.body;
        // Vérifier que l'annonce appartient à l'utilisateur
        const existingAnnonce = await index_1.prisma.annonce.findFirst({
            where: { id, userId },
        });
        if (!existingAnnonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée ou accès non autorisé' },
            });
        }
        // Préparer les données de mise à jour
        const dataToUpdate = {};
        if (updateData.title) {
            dataToUpdate.title = updateData.title;
        }
        if (updateData.description) {
            dataToUpdate.description = updateData.description;
        }
        if (updateData.price) {
            dataToUpdate.price = parseFloat(updateData.price);
        }
        if (updateData.location) {
            dataToUpdate.location = updateData.location;
        }
        if (updateData.latitude) {
            dataToUpdate.latitude = parseFloat(updateData.latitude);
        }
        if (updateData.longitude) {
            dataToUpdate.longitude = parseFloat(updateData.longitude);
        }
        if (updateData.condition) {
            dataToUpdate.condition = updateData.condition;
        }
        if (updateData.isNegotiable !== undefined) {
            dataToUpdate.isNegotiable = updateData.isNegotiable;
        }
        if (updateData.isDelivery !== undefined) {
            dataToUpdate.isDelivery = updateData.isDelivery;
        }
        if (updateData.deliveryPrice) {
            dataToUpdate.deliveryPrice = parseFloat(updateData.deliveryPrice);
        }
        const annonce = await index_1.prisma.annonce.update({
            where: { id },
            data: dataToUpdate,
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
        logger_1.logger.info(`Annonce mise à jour: ${annonce.title}`);
        res.json({
            success: true,
            data: { annonce },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la mise à jour de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.updateAnnonce = updateAnnonce;
const deleteAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        // Vérifier que l'annonce appartient à l'utilisateur
        const existingAnnonce = await index_1.prisma.annonce.findFirst({
            where: { id, userId },
        });
        if (!existingAnnonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée ou accès non autorisé' },
            });
        }
        await index_1.prisma.annonce.delete({
            where: { id },
        });
        logger_1.logger.info(`Annonce supprimée: ${id} par user ${userId}`);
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
const getAnnoncesByUser = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { status, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const where = { userId };
        if (status) {
            where.status = status;
        }
        const annonces = await index_1.prisma.annonce.findMany({
            where,
            include: {
                category: true,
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
        logger_1.logger.error('Erreur lors de la récupération des annonces utilisateur:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getAnnoncesByUser = getAnnoncesByUser;
const searchAnnonces = async (req, res) => {
    try {
        const { q, category, location, minPrice, maxPrice } = req.query;
        if (!q && !category && !location) {
            return (0, exports.getAllAnnonces)(req, res);
        }
        const where = {
            status: 'PUBLISHED',
        };
        if (q) {
            where.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { description: { contains: q, mode: 'insensitive' } },
            ];
        }
        if (category) {
            where.category = {
                name: {
                    contains: category,
                    mode: 'insensitive',
                },
            };
        }
        if (location) {
            where.location = {
                contains: location,
                mode: 'insensitive',
            };
        }
        if (minPrice || maxPrice) {
            where.price = {};
            if (minPrice) {
                where.price.gte = parseFloat(minPrice);
            }
            if (maxPrice) {
                where.price.lte = parseFloat(maxPrice);
            }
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
                        phone: true,
                    },
                },
                images: {
                    where: { isPrimary: true },
                    take: 1,
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        res.json({
            success: true,
            data: { annonces },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la recherche d\'annonces:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.searchAnnonces = searchAnnonces;
// Récupérer les statistiques du vendeur
const getSellerStats = async (req, res) => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: { message: 'Non autorisé' }
            });
        }
        const stats = await index_1.prisma.annonce.groupBy({
            by: ['status'],
            where: {
                userId,
            },
            _count: {
                _all: true,
            },
        });
        const formattedStats = {
            totalAnnonces: 0,
            annoncesActives: 0,
            annoncesEnAttente: 0,
            annoncesVendues: 0,
        };
        stats.forEach((stat) => {
            formattedStats.totalAnnonces += stat._count._all;
            switch (stat.status) {
                case 'PUBLISHED':
                    formattedStats.annoncesActives = stat._count._all;
                    break;
                case 'PENDING':
                    formattedStats.annoncesEnAttente = stat._count._all;
                    break;
                case 'SOLD':
                    formattedStats.annoncesVendues = stat._count._all;
                    break;
            }
        });
        res.json({
            success: true,
            data: formattedStats
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des statistiques:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur' }
        });
    }
};
exports.getSellerStats = getSellerStats;
// Récupérer les métriques de performance
const getSellerMetrics = async (req, res) => {
    try {
        const userId = req.user.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: { message: 'Non autorisé' }
            });
        }
        const now = new Date();
        const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        // Récupérer les vues et contacts pour le mois en cours
        const currentMonthStats = await index_1.prisma.annonce.aggregate({
            where: {
                userId,
                createdAt: {
                    gte: currentMonth,
                    lt: now,
                },
            },
            _sum: {
                views: true,
            },
            _count: {
                _all: true,
            },
        });
        // Récupérer les métriques historiques jour par jour (simplifié)
        const historicalMetrics = [];
        // Récupérer le nombre total de favoris (simplifié)
        const favorisCount = 0;
        res.json({
            success: true,
            data: {
                views: currentMonthStats._sum.views || 0,
                contacts: 0, // Temporairement simplifié
                favoris: favorisCount,
                performance: historicalMetrics,
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des métriques:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur' }
        });
    }
};
exports.getSellerMetrics = getSellerMetrics;
// Récupérer les statistiques d'une annonce spécifique
const getAnnonceStats = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
            include: {
            // _count temporairement supprimé pour éviter les erreurs TypeScript
            },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' }
            });
        }
        if (annonce.userId !== userId) {
            return res.status(403).json({
                success: false,
                error: { message: 'Accès non autorisé' }
            });
        }
        res.json({
            success: true,
            data: {
                views: annonce.views,
                contacts: 0, // Temporairement simplifié
                favorites: 0, // Temporairement simplifié
                status: annonce.status,
                createdAt: annonce.createdAt,
                updatedAt: annonce.updatedAt,
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des statistiques de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur' }
        });
    }
};
exports.getAnnonceStats = getAnnonceStats;
// Marquer une annonce comme vendue
const markAsSold = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' }
            });
        }
        if (annonce.userId !== userId) {
            return res.status(403).json({
                success: false,
                error: { message: 'Accès non autorisé' }
            });
        }
        const updatedAnnonce = await index_1.prisma.annonce.update({
            where: { id },
            data: {
                status: 'SOLD',
                soldAt: new Date(),
            },
        });
        res.json({
            success: true,
            data: { annonce: updatedAnnonce }
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors du marquage de l\'annonce comme vendue:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur' }
        });
    }
};
exports.markAsSold = markAsSold;
// Renouveler une annonce (simplifié)
const renewAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' }
            });
        }
        if (annonce.userId !== userId) {
            return res.status(403).json({
                success: false,
                error: { message: 'Accès non autorisé' }
            });
        }
        // Renouveler l'annonce pour 30 jours (sans renewedAt)
        const updatedAnnonce = await index_1.prisma.annonce.update({
            where: { id },
            data: {
                status: 'ACTIVE',
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
            },
        });
        res.json({
            success: true,
            data: { annonce: updatedAnnonce }
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors du renouvellement de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur' }
        });
    }
};
exports.renewAnnonce = renewAnnonce;
// Promouvoir une annonce (simplifié)
const promoteAnnonce = async (req, res) => {
    try {
        const { id } = req.params;
        const { promotionType } = req.body;
        const userId = req.user.userId;
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' }
            });
        }
        if (annonce.userId !== userId) {
            return res.status(403).json({
                success: false,
                error: { message: 'Accès non autorisé' }
            });
        }
        // Promotion simplifiée (sans objet promotion)
        const updatedAnnonce = await index_1.prisma.annonce.update({
            where: { id },
            data: {
            // Champs de promotion à ajouter au schéma plus tard
            },
        });
        res.json({
            success: true,
            data: { annonce: updatedAnnonce }
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la promotion de l\'annonce:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur' }
        });
    }
};
exports.promoteAnnonce = promoteAnnonce;
