"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentMethods = exports.handlePaymentWebhook = exports.getPaymentsByUser = exports.getPaymentById = exports.createPayment = void 0;
const index_1 = require("@/index");
const logger_1 = require("@/config/logger");
const createPayment = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { annonceId, amount, paymentMethod, description } = req.body;
        // Vérifier que l'annonce existe et est publiée
        const annonce = await index_1.prisma.annonce.findUnique({
            where: { id: annonceId },
            select: {
                id: true,
                title: true,
                price: true,
                status: true,
                userId: true,
            },
        });
        if (!annonce) {
            return res.status(404).json({
                success: false,
                error: { message: 'Annonce non trouvée' },
            });
        }
        if (annonce.status !== 'PUBLISHED') {
            return res.status(400).json({
                success: false,
                error: { message: 'Cette annonce n\'est pas disponible pour le paiement' },
            });
        }
        // Vérifier que l'utilisateur n'est pas le propriétaire de l'annonce
        if (annonce.userId === userId) {
            return res.status(400).json({
                success: false,
                error: { message: 'Vous ne pouvez pas acheter votre propre annonce' },
            });
        }
        // Vérifier le montant
        if (parseFloat(amount) !== parseFloat(annonce.price.toString())) {
            return res.status(400).json({
                success: false,
                error: { message: 'Le montant ne correspond pas au prix de l\'annonce' },
            });
        }
        // Créer le paiement
        const payment = await index_1.prisma.payment.create({
            data: {
                amount: parseFloat(amount),
                paymentMethod,
                description: description || `Paiement pour: ${annonce.title}`,
                provider: paymentMethod === 'CARD' ? 'stripe' : 'wave', // Simplifié
                userId,
                annonceId,
                status: 'PENDING',
            },
            include: {
                annonce: {
                    select: {
                        id: true,
                        title: true,
                        user: {
                            select: {
                                id: true,
                                email: true,
                                firstName: true,
                                lastName: true,
                            },
                        },
                    },
                },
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
        logger_1.logger.info(`Nouveau paiement créé: ${payment.id} pour l'annonce ${annonce.title}`);
        res.status(201).json({
            success: true,
            data: { payment },
            message: 'Paiement créé avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la création du paiement:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.createPayment = createPayment;
const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        const payment = await index_1.prisma.payment.findUnique({
            where: { id },
            include: {
                annonce: {
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true,
                                phone: true,
                            },
                        },
                    },
                },
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
        if (!payment) {
            return res.status(404).json({
                success: false,
                error: { message: 'Paiement non trouvé' },
            });
        }
        // Vérifier que l'utilisateur est propriétaire du paiement ou admin
        if (payment.userId !== userId && req.user?.role !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                error: { message: 'Accès non autorisé' },
            });
        }
        res.json({
            success: true,
            data: { payment },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération du paiement:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getPaymentById = getPaymentById;
const getPaymentsByUser = async (req, res) => {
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
        const payments = await index_1.prisma.payment.findMany({
            where,
            include: {
                annonce: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                        status: true,
                        category: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: limitNum,
        });
        const total = await index_1.prisma.payment.count({ where });
        res.json({
            success: true,
            data: {
                payments,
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
        logger_1.logger.error('Erreur lors de la récupération des paiements utilisateur:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getPaymentsByUser = getPaymentsByUser;
const handlePaymentWebhook = async (req, res) => {
    try {
        const { provider, paymentId, status, metadata } = req.body;
        logger_1.logger.info(`Webhook reçu de ${provider}:`, { paymentId, status, metadata });
        // Trouver le paiement
        const payment = await index_1.prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                annonce: true,
                user: true,
            },
        });
        if (!payment) {
            return res.status(404).json({
                success: false,
                error: { message: 'Paiement non trouvé' },
            });
        }
        // Mettre à jour le statut du paiement
        const updatedPayment = await index_1.prisma.payment.update({
            where: { id: paymentId },
            data: {
                status: status,
                providerRef: metadata?.reference || metadata?.id,
                metadata: metadata || {},
            },
            include: {
                annonce: {
                    select: {
                        id: true,
                        title: true,
                        user: {
                            select: {
                                id: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
        // Si le paiement est complété, mettre à jour l'annonce
        if (status === 'COMPLETED') {
            await index_1.prisma.annonce.update({
                where: { id: payment.annonceId },
                data: { status: 'SOLD' },
            });
            logger_1.logger.info(`Annonce marquée comme vendue: ${payment.annonce.title}`);
        }
        res.json({
            success: true,
            message: 'Webhook traité avec succès',
            data: { payment: updatedPayment },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors du traitement du webhook:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.handlePaymentWebhook = handlePaymentWebhook;
const getPaymentMethods = async (req, res) => {
    try {
        const paymentMethods = [
            {
                id: 'WAVE',
                name: 'Wave Mobile Money',
                description: 'Paiement via Wave',
                enabled: true,
            },
            {
                id: 'ORANGE_MONEY',
                name: 'Orange Money',
                description: 'Paiement via Orange Money',
                enabled: true,
            },
            {
                id: 'CARD',
                name: 'Carte bancaire',
                description: 'Visa, Mastercard',
                enabled: true,
            },
        ];
        res.json({
            success: true,
            data: { paymentMethods },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des méthodes de paiement:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getPaymentMethods = getPaymentMethods;
