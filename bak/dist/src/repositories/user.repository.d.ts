import { PrismaClient, User, Prisma } from '@prisma/client';
import { BaseRepository } from './base.repository';
export interface CreateUserData {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    role?: 'SELLER' | 'ADMIN';
    isVerified?: boolean;
}
export interface UpdateUserData {
    firstName?: string;
    lastName?: string;
    phone?: string;
    isActive?: boolean;
    isVerified?: boolean;
    avatar?: string;
}
export declare class UserRepository extends BaseRepository<User, CreateUserData, UpdateUserData> {
    constructor(prisma: PrismaClient);
    findByEmail(email: string, options?: {
        include?: Prisma.Include;
        select?: Prisma.Select;
    }): Promise<User | null>;
    findByPhone(phone: string, options?: {
        include?: Prisma.Include;
        select?: Prisma.Select;
    }): Promise<User | null>;
    findByRole(role: 'SELLER' | 'ADMIN', options?: {
        skip?: number;
        take?: number;
        include?: Prisma.Include;
    }): Promise<User[]>;
    findActiveUsers(options?: {
        skip?: number;
        take?: number;
        include?: Prisma.Include;
    }): Promise<User[]>;
    findVerifiedUsers(options?: {
        skip?: number;
        take?: number;
        include?: Prisma.Include;
    }): Promise<User[]>;
    countByRole(role: 'SELLER' | 'ADMIN'): Promise<number>;
    toggleUserStatus(userId: string, isActive: boolean): Promise<User>;
    verifyUser(userId: string): Promise<User>;
    updatePassword(userId: string, hashedPassword: string): Promise<User>;
    findRecentUsers(days?: number, options?: {
        skip?: number;
        take?: number;
    }): Promise<User[]>;
    searchUsers(searchTerm: string, options?: {
        skip?: number;
        take?: number;
        includeInactive?: boolean;
        role?: 'SELLER' | 'ADMIN';
    }): Promise<User[]>;
    getUserStats(): Promise<{
        total: number;
        active: number;
        verified: number;
        sellers: number;
        admins: number;
        recent: number;
    }>;
}
//# sourceMappingURL=user.repository.d.ts.map