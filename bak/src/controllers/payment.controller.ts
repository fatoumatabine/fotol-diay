import { Request, Response } from 'express';
import { prisma } from '@/index';
import { logger } from '@/config/logger';

export const createPayment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { annonceId, amount, paymentMethod, description } = req.body;

    // Vérifier que l'annonce existe et est publiée
    const annonce = await prisma.annonce.findUnique({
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
    const payment = await prisma.payment.create({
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

    logger.info(`Nouveau paiement créé: ${payment.id} pour l'annonce ${annonce.title}`);

    res.status(201).json({
      success: true,
      data: { payment },
      message: 'Paiement créé avec succès',
    });
  } catch (error) {
    logger.error('Erreur lors de la création du paiement:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getPaymentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.userId;

    const payment = await prisma.payment.findUnique({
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
    if (payment.userId !== userId && (req as any).user?.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        error: { message: 'Accès non autorisé' },
      });
    }

    res.json({
      success: true,
      data: { payment },
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du paiement:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getPaymentsByUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { status, page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (status) {
      where.status = status as any;
    }

    const payments = await prisma.payment.findMany({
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

    const total = await prisma.payment.count({ where });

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
  } catch (error) {
    logger.error('Erreur lors de la récupération des paiements utilisateur:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const handlePaymentWebhook = async (req: Request, res: Response) => {
  try {
    const { provider, paymentId, status, metadata } = req.body;

    logger.info(`Webhook reçu de ${provider}:`, { paymentId, status, metadata });

    // Trouver le paiement
    const payment = await prisma.payment.findUnique({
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
    const updatedPayment = await prisma.payment.update({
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
      await prisma.annonce.update({
        where: { id: payment.annonceId },
        data: { status: 'SOLD' },
      });

      logger.info(`Annonce marquée comme vendue: ${payment.annonce.title}`);
    }

    res.json({
      success: true,
      message: 'Webhook traité avec succès',
      data: { payment: updatedPayment },
    });
  } catch (error) {
    logger.error('Erreur lors du traitement du webhook:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getPaymentMethods = async (req: Request, res: Response) => {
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
  } catch (error) {
    logger.error('Erreur lors de la récupération des méthodes de paiement:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};
