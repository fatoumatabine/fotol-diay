import { Request, Response } from 'express';
import { prisma } from '@/index';
import { logger } from '@/config/logger';
import { createAnnonceWithFilesSchema, CreateAnnonceWithFilesInput } from '@/validations/annonces';

export const getAllAnnonces = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      status = 'ACTIVE', // Changé de 'PUBLISHED' à 'ACTIVE' pour le nouveau workflow
      location,
      minPrice,
      maxPrice,
      condition,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Construire les filtres - seulement les annonces PUBLISHED pour le public
    const where: any = {
      status: 'PUBLISHED',
    };

    if (category) {
      where.category = {
        name: {
          contains: category as string,
          mode: 'insensitive',
        },
      };
    }

    if (location) {
      where.location = {
        contains: location as string,
        mode: 'insensitive',
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) {
        where.price.gte = parseFloat(minPrice as string);
      }
      if (maxPrice) {
        where.price.lte = parseFloat(maxPrice as string);
      }
    }

    if (condition) {
      where.condition = condition as any;
    }

    const annonces = await prisma.annonce.findMany({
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
        [sortBy as string]: sortOrder as 'asc' | 'desc',
      },
      skip,
      take: limitNum,
    });

    const total = await prisma.annonce.count({ where });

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
  } catch (error) {
    logger.error('Erreur lors de la récupération des annonces:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getAnnonceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const annonce = await prisma.annonce.findUnique({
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
    await prisma.annonce.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    res.json({
      success: true,
      data: { annonce },
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'annonce:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const createAnnonce = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;

    // Validation avec Zod
    const { createAnnonceWithFilesSchema } = await import('@/validations/annonces');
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

    const {
      title,
      description,
      price,
      categoryId,
      location,
      condition,
      isNegotiable,
      isDelivery,
      deliveryPrice,
    } = validationResult.data;

    // Récupérer les fichiers uploadés
    const files = req.files as Express.Multer.File[];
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

    // Vérifier que l'utilisateur est authentifié
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentification requise pour créer une annonce',
        },
      });
    }

    // Créer l'annonce dans la base de données avec statut PUBLISHED pour développement
    const annonce = await prisma.annonce.create({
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
        status: 'PUBLISHED', // PUBLISHED pour développement - changer en PENDING en production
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
    const imagePromises = files.map(async (file: any, index: number) => {
      return prisma.image.create({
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

    logger.info(`${files.length} images uploadées pour l'annonce ${annonce.id} créée par user ${userId} - Statut: PUBLISHED`);

    res.status(201).json({
      success: true,
      data: { annonce },
      message: 'Annonce créée avec succès et publiée immédiatement !',
    });
  } catch (error) {
    logger.error('Erreur lors de la création de l\'annonce:', error);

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

export const updateAnnonce = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.userId;
    const updateData = req.body;

    // Vérifier que l'annonce appartient à l'utilisateur
    const existingAnnonce = await prisma.annonce.findFirst({
      where: { id, userId },
    });

    if (!existingAnnonce) {
      return res.status(404).json({
        success: false,
        error: { message: 'Annonce non trouvée ou accès non autorisé' },
      });
    }

    // Préparer les données de mise à jour
    const dataToUpdate: any = {};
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

    const annonce = await prisma.annonce.update({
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

    logger.info(`Annonce mise à jour: ${annonce.title}`);

    res.json({
      success: true,
      data: { annonce },
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour de l\'annonce:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const deleteAnnonce = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    // Vérifier que l'annonce appartient à l'utilisateur
    const existingAnnonce = await prisma.annonce.findFirst({
      where: { id, userId },
    });

    if (!existingAnnonce) {
      return res.status(404).json({
        success: false,
        error: { message: 'Annonce non trouvée ou accès non autorisé' },
      });
    }

    await prisma.annonce.delete({
      where: { id },
    });

    logger.info(`Annonce supprimée: ${id} par user ${userId}`);

    res.json({
      success: true,
      message: 'Annonce supprimée avec succès',
    });
  } catch (error) {
    logger.error('Erreur lors de la suppression de l\'annonce:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getAnnoncesByUser = async (req: Request, res: Response) => {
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

    const annonces = await prisma.annonce.findMany({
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

    const total = await prisma.annonce.count({ where });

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
  } catch (error) {
    logger.error('Erreur lors de la récupération des annonces utilisateur:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const searchAnnonces = async (req: Request, res: Response) => {
  try {
    const { q, category, location, minPrice, maxPrice } = req.query;

    if (!q && !category && !location) {
      return getAllAnnonces(req, res);
    }

    const where: any = {
      status: 'PUBLISHED',
    };

    if (q) {
      where.OR = [
        { title: { contains: q as string, mode: 'insensitive' } },
        { description: { contains: q as string, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = {
        name: {
          contains: category as string,
          mode: 'insensitive',
        },
      };
    }

    if (location) {
      where.location = {
        contains: location as string,
        mode: 'insensitive',
      };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) {
        where.price.gte = parseFloat(minPrice as string);
      }
      if (maxPrice) {
        where.price.lte = parseFloat(maxPrice as string);
      }
    }

    const annonces = await prisma.annonce.findMany({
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
  } catch (error) {
    logger.error('Erreur lors de la recherche d\'annonces:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

// Récupérer les statistiques du vendeur
export const getSellerStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { message: 'Non autorisé' }
      });
    }

    const stats = await prisma.annonce.groupBy({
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
  } catch (error) {
    logger.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur' }
    });
  }
};

// Récupérer les métriques de performance
export const getSellerMetrics = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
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
    const currentMonthStats = await prisma.annonce.aggregate({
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
    const historicalMetrics: any[] = [];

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
  } catch (error) {
    logger.error('Erreur lors de la récupération des métriques:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur' }
    });
  }
};

// Récupérer les statistiques d'une annonce spécifique
export const getAnnonceStats = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    const annonce = await prisma.annonce.findUnique({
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
  } catch (error) {
    logger.error('Erreur lors de la récupération des statistiques de l\'annonce:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur' }
    });
  }
};

// Marquer une annonce comme vendue
export const markAsSold = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    const annonce = await prisma.annonce.findUnique({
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

    const updatedAnnonce = await prisma.annonce.update({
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
  } catch (error) {
    logger.error('Erreur lors du marquage de l\'annonce comme vendue:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur' }
    });
  }
};

// Renouveler une annonce (simplifié)
export const renewAnnonce = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.userId;

    const annonce = await prisma.annonce.findUnique({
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
    const updatedAnnonce = await prisma.annonce.update({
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
  } catch (error) {
    logger.error('Erreur lors du renouvellement de l\'annonce:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur' }
    });
  }
};

// Promouvoir une annonce (simplifié)
export const promoteAnnonce = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { promotionType } = req.body;
    const userId = (req as any).user.userId;

    const annonce = await prisma.annonce.findUnique({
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
    const updatedAnnonce = await prisma.annonce.update({
      where: { id },
      data: {
        // Champs de promotion à ajouter au schéma plus tard
      },
    });

    res.json({
      success: true,
      data: { annonce: updatedAnnonce }
    });
  } catch (error) {
    logger.error('Erreur lors de la promotion de l\'annonce:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur' }
    });
  }
};
