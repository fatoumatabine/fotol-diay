"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseRepository = void 0;
const logger_1 = require("@/config/logger");
class BaseRepository {
    prisma;
    model;
    constructor(prisma, modelName) {
        this.prisma = prisma;
        this.model = prisma[modelName];
    }
    async create(data) {
        try {
            return await this.model.create({ data });
        }
        catch (error) {
            logger_1.logger.error(`Error creating ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async createMany(data) {
        try {
            const result = await this.model.createMany({ data });
            return result.count;
        }
        catch (error) {
            logger_1.logger.error(`Error creating many ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async findById(id, options) {
        try {
            return await this.model.findUnique({
                where: { id },
                ...options,
            });
        }
        catch (error) {
            logger_1.logger.error(`Error finding ${this.constructor.name} by id:`, error);
            throw error;
        }
    }
    async findFirst(where, options) {
        try {
            return await this.model.findFirst({
                where,
                ...options,
            });
        }
        catch (error) {
            logger_1.logger.error(`Error finding first ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async findMany(options) {
        try {
            return await this.model.findMany({
                skip: options?.skip,
                take: options?.take,
                where: options?.where,
                orderBy: options?.orderBy,
                include: options?.include,
                select: options?.select,
            });
        }
        catch (error) {
            logger_1.logger.error(`Error finding many ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async findWithPagination(options) {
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
        }
        catch (error) {
            logger_1.logger.error(`Error finding ${this.constructor.name} with pagination:`, error);
            throw error;
        }
    }
    async updateById(id, data) {
        try {
            return await this.model.update({
                where: { id },
                data,
            });
        }
        catch (error) {
            logger_1.logger.error(`Error updating ${this.constructor.name} by id:`, error);
            throw error;
        }
    }
    async updateMany(where, data) {
        try {
            const result = await this.model.updateMany({
                where,
                data,
            });
            return result.count;
        }
        catch (error) {
            logger_1.logger.error(`Error updating many ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async deleteById(id) {
        try {
            return await this.model.delete({
                where: { id },
            });
        }
        catch (error) {
            logger_1.logger.error(`Error deleting ${this.constructor.name} by id:`, error);
            throw error;
        }
    }
    async deleteMany(where) {
        try {
            const result = await this.model.deleteMany({ where });
            return result.count;
        }
        catch (error) {
            logger_1.logger.error(`Error deleting many ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async count(where) {
        try {
            return await this.model.count({ where });
        }
        catch (error) {
            logger_1.logger.error(`Error counting ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async exists(where) {
        try {
            const count = await this.model.count({ where });
            return count > 0;
        }
        catch (error) {
            logger_1.logger.error(`Error checking existence of ${this.constructor.name}:`, error);
            throw error;
        }
    }
    async transaction(fn) {
        return await this.prisma.$transaction(fn);
    }
}
exports.BaseRepository = BaseRepository;
