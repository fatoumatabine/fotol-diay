import { PrismaClient } from '@prisma/client';
import { logger } from '@/config/logger';

export interface BaseQueryOptions<T> {
  skip?: number;
  take?: number;
  orderBy?: any;
  where?: any;
  include?: any;
  select?: any;
}

export interface PaginationOptions<T> {
  page?: number;
  limit?: number;
  orderBy?: any;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export abstract class BaseRepository<T, CreateInput, UpdateInput> {
  protected readonly prisma: PrismaClient;
  protected readonly model: any;

  constructor(prisma: PrismaClient, modelName: string) {
    this.prisma = prisma;
    this.model = (prisma as any)[modelName];
  }

  async create(data: CreateInput): Promise<T> {
    try {
      return await this.model.create({ data });
    } catch (error) {
      logger.error(`Error creating ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async createMany(data: CreateInput[]): Promise<number> {
    try {
      const result = await this.model.createMany({ data });
      return result.count;
    } catch (error) {
      logger.error(`Error creating many ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async findById(id: string, options?: { include?: any; select?: any }): Promise<T | null> {
    try {
      return await this.model.findUnique({
        where: { id },
        ...options,
      });
    } catch (error) {
      logger.error(`Error finding ${this.constructor.name} by id:`, error);
      throw error;
    }
  }

  async findFirst(where: any, options?: { include?: any; select?: any }): Promise<T | null> {
    try {
      return await this.model.findFirst({
        where,
        ...options,
      });
    } catch (error) {
      logger.error(`Error finding first ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async findMany(options?: BaseQueryOptions<T>): Promise<T[]> {
    try {
      return await this.model.findMany({
        skip: options?.skip,
        take: options?.take,
        where: options?.where,
        orderBy: options?.orderBy,
        include: options?.include,
        select: options?.select,
      });
    } catch (error) {
      logger.error(`Error finding many ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async findWithPagination(
    options?: PaginationOptions<T> & {
      where?: any;
      include?: any;
      select?: any;
    },
  ): Promise<PaginatedResult<T>> {
    const page = Math.max(1, options?.page || 1);
    const limit = Math.min(100, Math.max(1, options?.limit || 20));
    const skip = (page - 1) * limit;

    try {
      const [data, total] = await Promise.all([
        this.model.findMany({
          skip,
          take: limit,
          where: options?.where,
          orderBy: options?.orderBy,
          include: options?.include,
          select: options?.select,
        }),
        this.model.count({ where: options?.where }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        data,
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };
    } catch (error) {
      logger.error(`Error finding ${this.constructor.name} with pagination:`, error);
      throw error;
    }
  }

  async updateById(id: string, data: UpdateInput): Promise<T> {
    try {
      return await this.model.update({
        where: { id },
        data,
      });
    } catch (error) {
      logger.error(`Error updating ${this.constructor.name} by id:`, error);
      throw error;
    }
  }

  async updateMany(where: any, data: UpdateInput): Promise<number> {
    try {
      const result = await this.model.updateMany({
        where,
        data,
      });
      return result.count;
    } catch (error) {
      logger.error(`Error updating many ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async deleteById(id: string): Promise<T> {
    try {
      return await this.model.delete({
        where: { id },
      });
    } catch (error) {
      logger.error(`Error deleting ${this.constructor.name} by id:`, error);
      throw error;
    }
  }

  async deleteMany(where: any): Promise<number> {
    try {
      const result = await this.model.deleteMany({ where });
      return result.count;
    } catch (error) {
      logger.error(`Error deleting many ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async count(where?: any): Promise<number> {
    try {
      return await this.model.count({ where });
    } catch (error) {
      logger.error(`Error counting ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async exists(where: any): Promise<boolean> {
    try {
      const count = await this.model.count({ where });
      return count > 0;
    } catch (error) {
      logger.error(`Error checking existence of ${this.constructor.name}:`, error);
      throw error;
    }
  }

  async transaction<R>(fn: (tx: any) => Promise<R>): Promise<R> {
    return await this.prisma.$transaction(fn);
  }
}
