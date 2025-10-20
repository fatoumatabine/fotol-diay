import { PrismaClient, User, Prisma } from '@prisma/client';
import { BaseRepository } from './base.repository';
import { logger } from '@/config/logger';

// Interface pour la création d'utilisateur
export interface CreateUserData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role?: 'SELLER' | 'ADMIN';
  isVerified?: boolean;
}

// Interface pour la mise à jour d'utilisateur
export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive?: boolean;
  isVerified?: boolean;
  avatar?: string;
}

// Repository spécifique aux utilisateurs
export class UserRepository extends BaseRepository<User, CreateUserData, UpdateUserData> {
  constructor(prisma: PrismaClient) {
    super(prisma, 'user');
  }

  // Trouver un utilisateur par email
  async findByEmail(
    email: string,
    options?: { include?: any; select?: any },
  ): Promise<User | null> {
    try {
      return await this.model.findUnique({
        where: { email },
        ...options,
      });
    } catch (error) {
      logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  // Trouver un utilisateur par téléphone
  async findByPhone(
    phone: string,
    options?: { include?: any; select?: any },
  ): Promise<User | null> {
    try {
      return await this.model.findFirst({
        where: { phone },
        ...options,
      });
    } catch (error) {
      logger.error('Error finding user by phone:', error);
      throw error;
    }
  }

  // Trouver les utilisateurs par rôle
  async findByRole(
    role: 'SELLER' | 'ADMIN',
    options?: { skip?: number; take?: number; include?: any },
  ): Promise<User[]> {
    try {
      return await this.model.findMany({
        where: { role },
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
      });
    } catch (error) {
      logger.error('Error finding users by role:', error);
      throw error;
    }
  }

  // Trouver les utilisateurs actifs
  async findActiveUsers(options?: {
    skip?: number;
    take?: number;
    include?: any;
  }): Promise<User[]> {
    try {
      return await this.model.findMany({
        where: { isActive: true },
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
      });
    } catch (error) {
      logger.error('Error finding active users:', error);
      throw error;
    }
  }

  // Trouver les utilisateurs vérifiés
  async findVerifiedUsers(options?: {
    skip?: number;
    take?: number;
    include?: any;
  }): Promise<User[]> {
    try {
      return await this.model.findMany({
        where: { isVerified: true },
        skip: options?.skip,
        take: options?.take,
        include: options?.include,
      });
    } catch (error) {
      logger.error('Error finding verified users:', error);
      throw error;
    }
  }

  // Compter les utilisateurs par rôle
  async countByRole(role: 'SELLER' | 'ADMIN'): Promise<number> {
    try {
      return await this.model.count({
        where: { role },
      });
    } catch (error) {
      logger.error('Error counting users by role:', error);
      throw error;
    }
  }

  // Activer/Désactiver un utilisateur
  async toggleUserStatus(userId: string, isActive: boolean): Promise<User> {
    try {
      return await this.model.update({
        where: { id: userId },
        data: { isActive },
      });
    } catch (error) {
      logger.error('Error toggling user status:', error);
      throw error;
    }
  }

  // Vérifier un utilisateur
  async verifyUser(userId: string): Promise<User> {
    try {
      return await this.model.update({
        where: { id: userId },
        data: { isVerified: true },
      });
    } catch (error) {
      logger.error('Error verifying user:', error);
      throw error;
    }
  }

  // Mettre à jour le mot de passe
  async updatePassword(userId: string, hashedPassword: string): Promise<User> {
    try {
      return await this.model.update({
        where: { id: userId },
        data: { password: hashedPassword },
      });
    } catch (error) {
      logger.error('Error updating user password:', error);
      throw error;
    }
  }

  // Trouver les utilisateurs inscrits récemment
  async findRecentUsers(
    days: number = 7,
    options?: { skip?: number; take?: number },
  ): Promise<User[]> {
    try {
      const since = new Date();
      since.setDate(since.getDate() - days);

      return await this.model.findMany({
        where: {
          createdAt: {
            gte: since,
          },
        },
        skip: options?.skip,
        take: options?.take,
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      logger.error('Error finding recent users:', error);
      throw error;
    }
  }

  // Rechercher des utilisateurs
  async searchUsers(
    searchTerm: string,
    options?: {
      skip?: number;
      take?: number;
      includeInactive?: boolean;
      role?: 'SELLER' | 'ADMIN';
    },
  ): Promise<User[]> {
    try {
      const where: Prisma.UserWhereInput = {
        AND: [
          {
            OR: [
              { firstName: { contains: searchTerm } },
              { lastName: { contains: searchTerm } },
              { email: { contains: searchTerm } },
              { phone: { contains: searchTerm } },
            ],
          },
          ...(options?.role ? [{ role: options.role }] : []),
          ...(!options?.includeInactive ? [{ isActive: true }] : []),
        ],
      };

      return await this.model.findMany({
        where,
        skip: options?.skip,
        take: options?.take,
        orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
      });
    } catch (error) {
      logger.error('Error searching users:', error);
      throw error;
    }
  }

  // Obtenir les statistiques des utilisateurs
  async getUserStats(): Promise<{
    total: number;
    active: number;
    verified: number;
    sellers: number;
    admins: number;
    recent: number;
  }> {
    try {
      const since = new Date();
      since.setDate(since.getDate() - 30); // Derniers 30 jours

      const [total, active, verified, sellers, admins, recent] = await Promise.all([
        this.model.count(),
        this.model.count({ where: { isActive: true } }),
        this.model.count({ where: { isVerified: true } }),
        this.model.count({ where: { role: 'SELLER' } }),
        this.model.count({ where: { role: 'ADMIN' } }),
        this.model.count({ where: { createdAt: { gte: since } } }),
      ]);

      return {
        total,
        active,
        verified,
        sellers,
        admins,
        recent,
      };
    } catch (error) {
      logger.error('Error getting user stats:', error);
      throw error;
    }
  }
}
