"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const base_repository_1 = require("./base.repository");
const logger_1 = require("@/config/logger");
// Repository spécifique aux utilisateurs
class UserRepository extends base_repository_1.BaseRepository {
    constructor(prisma) {
        super(prisma, 'user');
    }
    // Trouver un utilisateur par email
    async findByEmail(email, options) {
        try {
            return await this.model.findUnique({
                where: { email },
                ...options,
            });
        }
        catch (error) {
            logger_1.logger.error('Error finding user by email:', error);
            throw error;
        }
    }
    // Trouver un utilisateur par téléphone
    async findByPhone(phone, options) {
        try {
            return await this.model.findFirst({
                where: { phone },
                ...options,
            });
        }
        catch (error) {
            logger_1.logger.error('Error finding user by phone:', error);
            throw error;
        }
    }
    // Trouver les utilisateurs par rôle
    async findByRole(role, options) {
        try {
            return await this.model.findMany({
                where: { role },
                skip: options?.skip,
                take: options?.take,
                include: options?.include,
            });
        }
        catch (error) {
            logger_1.logger.error('Error finding users by role:', error);
            throw error;
        }
    }
    // Trouver les utilisateurs actifs
    async findActiveUsers(options) {
        try {
            return await this.model.findMany({
                where: { isActive: true },
                skip: options?.skip,
                take: options?.take,
                include: options?.include,
            });
        }
        catch (error) {
            logger_1.logger.error('Error finding active users:', error);
            throw error;
        }
    }
    // Trouver les utilisateurs vérifiés
    async findVerifiedUsers(options) {
        try {
            return await this.model.findMany({
                where: { isVerified: true },
                skip: options?.skip,
                take: options?.take,
                include: options?.include,
            });
        }
        catch (error) {
            logger_1.logger.error('Error finding verified users:', error);
            throw error;
        }
    }
    // Compter les utilisateurs par rôle
    async countByRole(role) {
        try {
            return await this.model.count({
                where: { role },
            });
        }
        catch (error) {
            logger_1.logger.error('Error counting users by role:', error);
            throw error;
        }
    }
    // Activer/Désactiver un utilisateur
    async toggleUserStatus(userId, isActive) {
        try {
            return await this.model.update({
                where: { id: userId },
                data: { isActive },
            });
        }
        catch (error) {
            logger_1.logger.error('Error toggling user status:', error);
            throw error;
        }
    }
    // Vérifier un utilisateur
    async verifyUser(userId) {
        try {
            return await this.model.update({
                where: { id: userId },
                data: { isVerified: true },
            });
        }
        catch (error) {
            logger_1.logger.error('Error verifying user:', error);
            throw error;
        }
    }
    // Mettre à jour le mot de passe
    async updatePassword(userId, hashedPassword) {
        try {
            return await this.model.update({
                where: { id: userId },
                data: { password: hashedPassword },
            });
        }
        catch (error) {
            logger_1.logger.error('Error updating user password:', error);
            throw error;
        }
    }
    // Trouver les utilisateurs inscrits récemment
    async findRecentUsers(days = 7, options) {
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
        }
        catch (error) {
            logger_1.logger.error('Error finding recent users:', error);
            throw error;
        }
    }
    // Rechercher des utilisateurs
    async searchUsers(searchTerm, options) {
        try {
            const where = {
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
        }
        catch (error) {
            logger_1.logger.error('Error searching users:', error);
            throw error;
        }
    }
    // Obtenir les statistiques des utilisateurs
    async getUserStats() {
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
        }
        catch (error) {
            logger_1.logger.error('Error getting user stats:', error);
            throw error;
        }
    }
}
exports.UserRepository = UserRepository;
