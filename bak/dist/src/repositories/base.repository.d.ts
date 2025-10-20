import { PrismaClient, Prisma } from '@prisma/client';
export interface BaseQueryOptions {
    skip?: number;
    take?: number;
    orderBy?: Prisma.OrderByInput;
    where?: Prisma.WhereInput;
    include?: Prisma.Include;
    select?: Prisma.Select;
}
export interface PaginationOptions {
    page?: number;
    limit?: number;
    orderBy?: Prisma.OrderByInput;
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
export declare abstract class BaseRepository<T, CreateInput, UpdateInput> {
    protected readonly prisma: PrismaClient;
    protected readonly model: any;
    constructor(prisma: PrismaClient, modelName: string);
    create(data: CreateInput): Promise<T>;
    createMany(data: CreateInput[]): Promise<number>;
    findById(id: string, options?: {
        include?: Prisma.Include;
        select?: Prisma.Select;
    }): Promise<T | null>;
    findFirst(where: Prisma.WhereInput, options?: {
        include?: Prisma.Include;
        select?: Prisma.Select;
    }): Promise<T | null>;
    findMany(options?: BaseQueryOptions): Promise<T[]>;
    findWithPagination(options?: PaginationOptions & {
        where?: Prisma.WhereInput;
        include?: Prisma.Include;
        select?: Prisma.Select;
    }): Promise<PaginatedResult<T>>;
    updateById(id: string, data: UpdateInput): Promise<T>;
    updateMany(where: Prisma.WhereInput, data: UpdateInput): Promise<number>;
    deleteById(id: string): Promise<T>;
    deleteMany(where: Prisma.WhereInput): Promise<number>;
    count(where?: Prisma.WhereInput): Promise<number>;
    exists(where: Prisma.WhereInput): Promise<boolean>;
    transaction<R>(fn: (tx: Prisma.TransactionClient) => Promise<R>): Promise<R>;
}
//# sourceMappingURL=base.repository.d.ts.map