import { PrismaClient, Annonce, Prisma } from '@prisma/client';
import { BaseRepository } from './base.repository';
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
export declare class AnnonceRepository extends BaseRepository<Annonce, CreateAnnonceData, UpdateAnnonceData> {
    constructor(prisma: PrismaClient);
    findByUserId(userId: string, options?: {
        status?: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED';
        skip?: number;
        take?: number;
        include?: Prisma.Include;
    }): Promise<Annonce[]>;
    searchAnnonces(searchTerm?: string, options?: SearchAnnoncesOptions & {
        skip?: number;
        take?: number;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
        include?: Prisma.Include;
    }): Promise<Annonce[]>;
    findPendingAnnonces(options?: {
        skip?: number;
        take?: number;
        include?: Prisma.Include;
    }): Promise<Annonce[]>;
    findRecentAnnonces(days?: number, options?: {
        categoryId?: string;
        skip?: number;
        take?: number;
        include?: Prisma.Include;
    }): Promise<Annonce[]>;
    incrementViews(annonceId: string): Promise<void>;
    updateStatus(annonceId: string, status: 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SOLD' | 'EXPIRED' | 'SUSPENDED'): Promise<Annonce>;
    findExpiredAnnonces(): Promise<Annonce[]>;
    getAnnonceStats(userId?: string): Promise<{
        total: number;
        published: number;
        pending: number;
        rejected: number;
        sold: number;
        views: number;
        recent: number;
    }>;
    countByCategory(categoryId?: string): Promise<Record<string, number>>;
}
//# sourceMappingURL=annonce.repository.d.ts.map