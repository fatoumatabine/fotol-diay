"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewController = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class ReviewController {
    /**
     * Créer un avis
     */
    static async createReview(req, res) {
        try {
            const { userId, rating, comment } = req.body;
            const reviewerId = req.user.userId;
            if (!userId || !rating || rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: 'Données invalides'
                });
            }
            // Vérifier que l'utilisateur n'évalue pas lui-même
            if (reviewerId === userId) {
                return res.status(400).json({
                    success: false,
                    message: 'Vous ne pouvez pas vous évaluer vous-même'
                });
            }
            // Vérifier que les utilisateurs ont eu une transaction ensemble
            const hasTransaction = await prisma.contact.findFirst({
                where: {
                    OR: [
                        { userId: reviewerId, annonce: { userId } },
                        { userId, annonce: { userId: reviewerId } }
                    ]
                }
            });
            if (!hasTransaction) {
                return res.status(400).json({
                    success: false,
                    message: 'Vous devez avoir eu une transaction avec cet utilisateur'
                });
            }
            // Créer l'avis
            const review = await prisma.review.create({
                data: {
                    reviewerId,
                    userId,
                    rating,
                    comment: comment?.trim() || null
                },
                include: {
                    reviewer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    }
                }
            });
            // Mettre à jour la note moyenne de l'utilisateur
            await this.updateUserRating(userId);
            res.status(201).json({
                success: true,
                data: review
            });
        }
        catch (error) {
            console.error('Erreur lors de la création de l\'avis:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la création de l\'avis'
            });
        }
    }
    /**
     * Récupérer les avis d'un utilisateur
     */
    static async getUserReviews(req, res) {
        try {
            const { userId } = req.params;
            const { page = 1, limit = 10 } = req.query;
            const reviews = await prisma.review.findMany({
                where: { userId },
                include: {
                    reviewer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    }
                },
                orderBy: { createdAt: 'desc' },
                skip: (Number(page) - 1) * Number(limit),
                take: Number(limit)
            });
            const total = await prisma.review.count({ where: { userId } });
            res.json({
                success: true,
                data: {
                    reviews,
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
            console.error('Erreur lors de la récupération des avis:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des avis'
            });
        }
    }
    /**
     * Supprimer un avis (admin seulement)
     */
    static async deleteReview(req, res) {
        try {
            const { reviewId } = req.params;
            const review = await prisma.review.findUnique({
                where: { id: reviewId }
            });
            if (!review) {
                return res.status(404).json({
                    success: false,
                    message: 'Avis non trouvé'
                });
            }
            await prisma.review.delete({
                where: { id: reviewId }
            });
            // Recalculer la note moyenne
            await this.updateUserRating(review.userId);
            res.json({
                success: true,
                message: 'Avis supprimé'
            });
        }
        catch (error) {
            console.error('Erreur lors de la suppression de l\'avis:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la suppression de l\'avis'
            });
        }
    }
    /**
     * Mettre à jour la note moyenne d'un utilisateur
     */
    static async updateUserRating(userId) {
        const result = await prisma.review.aggregate({
            where: { userId },
            _avg: { rating: true },
            _count: true
        });
        await prisma.user.update({
            where: { id: userId },
            data: {
                rating: result._avg.rating || 0,
                reviewCount: result._count
            }
        });
    }
}
exports.ReviewController = ReviewController;
