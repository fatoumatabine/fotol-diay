import { PrismaClient, Annonce, Prisma } from '@prisma/client';
import { BaseRepository } from './base.repository';
import { logger } from '@/config/logger';

// Interface pour la création d'annonce
export interface CreateAnnonceData {
  title: string;
  description: string;
  price: number;
  currency?: string;
  condition?: 'NEW' | 'USED' | 'REFURBISHED';
  location?: string;
  latitude?: number;
  longitude?: number;
  isNegotiable?: boolean;
  isDelivery?: boolean;
  deliveryPrice?: number;
  userId: string;
  categoryId: string;
  status?: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED';
}

// Interface pour la mise à jour d'annonce
export interface UpdateAnnonceData {
  title?: string;
  description?: string;
  price?: number;
  currency?: string;
  condition?: 'NEW' | 'USED' | 'REFURBISHED';
  location?: string;
  latitude?: number;
  longitude?: number;
  isNegotiable?: boolean;
  isDelivery?: boolean;
  deliveryPrice?: number;
  status?: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED';
}

// Interface pour les options de recherche d'annonces
export interface SearchAnnoncesOptions {
  categoryId?: string;
  userId?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: 'NEW' | 'USED' | 'REFURBISHED';
  location?: string;
  isNegotiable?: boolean;
  isDelivery?: boolean;
  status?: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED';
  startDate?: Date;
  endDate?: Date;
}

// Repository spécifique aux annonces
export class AnnonceRepository extends BaseRepository<
  Annonce,
  CreateAnnonceData,
  UpdateAnnonceData
> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'annonce');
  }

  // Trouver les annonces d'un utilisateur
  async findByUserId(
    userId: string,
    options?: {
      status?: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED';
      skip?: number;
      take?: number;
      include?: Prisma.AnnonceInclude;
    },
  ): Promise<Annonce[]> {
    try {
      return await this.model.findMany({
        where: {
          userId,
          ...(options?.status && { status: options.status }),
        },
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Error finding annonces by user ID:', error);
      throw error;
    }
  }

  // Rechercher des annonces
  async searchAnnonces(
    searchTerm?: string,
    options?: SearchAnnoncesOptions & {
      skip?: number;
      take?: number;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      include?: Prisma.AnnonceInclude;
    },
  ): Promise<Annonce[]> {
    try {
      const where: Prisma.AnnonceWhereInput = {
        AND: [
          // Statut publié uniquement pour la recherche publique
          { status: 'PUBLISHED' },
          // Filtres de recherche
          ...(searchTerm
            ? [
              {
                OR: [
                  { title: { contains: searchTerm } },
                  { description: { contains: searchTerm } },
                  { location: { contains: searchTerm } },
                ],
              },
            ]
            : []),
          ...(options?.categoryId ? [{ categoryId: options.categoryId }] : []),
          ...(options?.userId ? [{ userId: options.userId }] : []),
          ...(options?.minPrice || options?.maxPrice
            ? [
              {
                price: {
                  ...(options.minPrice && { gte: options.minPrice }),
                  ...(options.maxPrice && { lte: options.maxPrice }),
                },
              },
            ]
            : []),
          ...(options?.condition ? [{ condition: options.condition }] : []),
          ...(options?.location ? [{ location: { contains: options.location } }] : []),
          ...(typeof options?.isNegotiable === 'boolean'
            ? [{ isNegotiable: options.isNegotiable }]
            : []),
          ...(typeof options?.isDelivery === 'boolean' ? [{ isDelivery: options.isDelivery }] : []),
          ...(options?.status ? [{ status: options.status }] : []),
          ...(options?.startDate || options?.endDate
            ? [
              {
                createdAt: {
                  ...(options.startDate && { gte: options.startDate }),
                  ...(options.endDate && { lte: options.endDate }),
                },
              },
            ]
            : []),
        ],
      };

      const orderBy: Prisma.AnnonceOrderByWithRelationInput = {};
      if (options?.sortBy) {
        switch (options.sortBy) {
        case 'createdAt':
        case 'title':
        case 'price':
        case 'views':
          orderBy[options.sortBy] = options.sortOrder || 'desc';
          break;
        default:
          orderBy.createdAt = 'desc';
        }
      } else {
        orderBy.createdAt = 'desc';
      }

      return await this.model.findMany({
        where,
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
        orderBy,
      });
    } catch (error) {
      logger.error('Error searching annonces:', error);
      throw error;
    }
  }

  // Trouver les annonces en attente de validation
  async findPendingAnnonces(options?: {
    skip?: number;
    take?: number;
    include?: Prisma.AnnonceInclude;
  }): Promise<Annonce[]> {
    try {
      return await this.model.findMany({
        where: { status: 'PENDING' },
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
        orderBy: { createdAt: 'asc' },
      });
    } catch (error) {
      logger.error('Error finding pending annonces:', error);
      throw error;
    }
  }

  // Trouver les annonces récentes
  async findRecentAnnonces(
    days: number = 7,
    options?: {
      categoryId?: string;
      skip?: number;
      take?: number;
      include?: Prisma.AnnonceInclude;
    },
  ): Promise<Annonce[]> {
    try {
      const since = new Date();
      since.setDate(since.getDate() - days);

      return await this.model.findMany({
        where: {
          status: 'PUBLISHED',
          createdAt: { gte: since },
          ...(options?.categoryId && { categoryId: options.categoryId }),
        },
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Error finding recent annonces:', error);
      throw error;
    }
  }

  // Incrémenter le compteur de vues
  async incrementViews(annonceId: string): Promise<void> {
    try {
      await this.model.update({
        where: { id: annonceId },
        data: { views: { increment: 1 } },
      });
    } catch (error) {
      logger.error('Error incrementing annonce views:', error);
      throw error;
    }
  }

  // Mettre à jour le statut d'une annonce
  async updateStatus(
    annonceId: string,
    status: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED',
  ): Promise<Annonce> {
    try {
      return await this.model.update({
        where: { id: annonceId },
        data: { status },
      });
    } catch (error) {
      logger.error('Error updating annonce status:', error);
      throw error;
    }
  }

  // Trouver les annonces expirées
  async findExpiredAnnonces(): Promise<Annonce[]> {
    try {
      // Récupérer la durée de validité depuis la configuration
      const config = await this.prisma.systemConfig.findUnique({
        where: { key: 'ANNONCE_EXPIRY_DAYS' },
      });

      const expiryDays = config ? parseInt(config.value) : 90;
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() - expiryDays);

      return await this.model.findMany({
        where: {
          status: 'PUBLISHED',
          createdAt: { lt: expiryDate },
        },
      });
    } catch (error) {
      logger.error('Error finding expired annonces:', error);
      throw error;
    }
  }

  // Obtenir les statistiques des annonces
  async getAnnonceStats(userId?: string): Promise<{
    total: number;
    published: number;
    pending: number;
    rejected: number;
    sold: number;
    views: number;
    recent: number;
  }> {
    try {
      const since = new Date();
      since.setDate(since.getDate() - 30); // Derniers 30 jours

      const baseWhere = userId ? { userId } : {};

      const [total, published, pending, rejected, sold, recent] = await Promise.all([
        this.model.count({ where: baseWhere }),
        this.model.count({ where: { ...baseWhere, status: 'PUBLISHED' } }),
        this.model.count({ where: { ...baseWhere, status: 'PENDING' } }),
        this.model.count({ where: { ...baseWhere, status: 'REJECTED' } }),
        this.model.count({ where: { ...baseWhere, status: 'SOLD' } }),
        this.model.count({
          where: {
            ...baseWhere,
            createdAt: { gte: since },
          },
        }),
      ]);

      // Somme des vues (approximation)
      const viewsResult = await this.model.aggregate({
        where: baseWhere,
        _sum: { views: true },
      });

      return {
        total,
        published,
        pending,
        rejected,
        sold,
        views: viewsResult._sum.views || 0,
        recent,
      };
    } catch (error) {
      logger.error('Error getting annonce stats:', error);
      throw error;
    }
  }

  // Compter les annonces par catégorie
  async countByCategory(categoryId?: string): Promise<Record<string, number>> {
    try {
      const categoryCounts = await this.model.groupBy({
        by: ['categoryId'],
        where: {
          ...(categoryId && { categoryId }),
          status: 'PUBLISHED',
        },
        _count: { id: true },
      });

      return categoryCounts.reduce(
        (acc: Record<string, number>, item: { categoryId: string; _count: { id: number } }) => {
          acc[item.categoryId] = item._count.id;
          return acc;
        },
        {} as Record<string, number>,
      );
    } catch (error) {
      logger.error('Error counting annonces by category:', error);
      throw error;
    }
  }
}
