import { z } from 'zod';
export declare const validateAnnonceSchema: z.ZodEffects<z.ZodObject<{
    annonceId: z.ZodString;
    status: z.ZodEnum<["PUBLISHED", "REJECTED"]>;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "PUBLISHED" | "REJECTED";
    annonceId: string;
    reason?: string | undefined;
}, {
    status: "PUBLISHED" | "REJECTED";
    annonceId: string;
    reason?: string | undefined;
}>, {
    status: "PUBLISHED" | "REJECTED";
    annonceId: string;
    reason?: string | undefined;
}, {
    status: "PUBLISHED" | "REJECTED";
    annonceId: string;
    reason?: string | undefined;
}>;
export declare const createCategorySchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    isActive: z.ZodDefault<z.ZodBoolean>;
    sortOrder: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    sortOrder: number;
    isActive: boolean;
    name: string;
    description?: string | undefined;
    icon?: string | undefined;
}, {
    name: string;
    sortOrder?: number | undefined;
    description?: string | undefined;
    isActive?: boolean | undefined;
    icon?: string | undefined;
}>;
export declare const updateCategorySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    icon: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    sortOrder: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    sortOrder?: number | undefined;
    description?: string | undefined;
    isActive?: boolean | undefined;
    name?: string | undefined;
    icon?: string | undefined;
}, {
    sortOrder?: number | undefined;
    description?: string | undefined;
    isActive?: boolean | undefined;
    name?: string | undefined;
    icon?: string | undefined;
}>;
export declare const categoryParamsSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const manageUserSchema: z.ZodObject<{
    userId: z.ZodString;
    action: z.ZodEnum<["ACTIVATE", "DEACTIVATE", "VERIFY", "UNVERIFY", "PROMOTE", "DEMOTE"]>;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    userId: string;
    action: "ACTIVATE" | "DEACTIVATE" | "VERIFY" | "UNVERIFY" | "PROMOTE" | "DEMOTE";
    reason?: string | undefined;
}, {
    userId: string;
    action: "ACTIVATE" | "DEACTIVATE" | "VERIFY" | "UNVERIFY" | "PROMOTE" | "DEMOTE";
    reason?: string | undefined;
}>;
export declare const statsQuerySchema: z.ZodEffects<z.ZodObject<{
    startDate: z.ZodString;
    endDate: z.ZodString;
    period: z.ZodDefault<z.ZodEnum<["day", "week", "month", "year"]>>;
}, "strip", z.ZodTypeAny, {
    startDate: string;
    endDate: string;
    period: "year" | "week" | "day" | "month";
}, {
    startDate: string;
    endDate: string;
    period?: "year" | "week" | "day" | "month" | undefined;
}>, {
    startDate: string;
    endDate: string;
    period: "year" | "week" | "day" | "month";
}, {
    startDate: string;
    endDate: string;
    period?: "year" | "week" | "day" | "month" | undefined;
}>;
export declare const adminAnnoncesListSchema: z.ZodEffects<z.ZodObject<{
    page: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    limit: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "PUBLISHED", "REJECTED", "SOLD", "EXPIRED", "SUSPENDED"]>>;
    categoryId: z.ZodOptional<z.ZodString>;
    userId: z.ZodOptional<z.ZodString>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "updatedAt", "price", "title", "views"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    sortBy: "createdAt" | "title" | "price" | "views" | "updatedAt";
    sortOrder: "desc" | "asc";
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    userId?: string | undefined;
    categoryId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    limit?: string | undefined;
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    userId?: string | undefined;
    page?: string | undefined;
    sortBy?: "createdAt" | "title" | "price" | "views" | "updatedAt" | undefined;
    sortOrder?: "desc" | "asc" | undefined;
    categoryId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}>, {
    limit: number;
    page: number;
    sortBy: "createdAt" | "title" | "price" | "views" | "updatedAt";
    sortOrder: "desc" | "asc";
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    userId?: string | undefined;
    categoryId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    limit?: string | undefined;
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    userId?: string | undefined;
    page?: string | undefined;
    sortBy?: "createdAt" | "title" | "price" | "views" | "updatedAt" | undefined;
    sortOrder?: "desc" | "asc" | undefined;
    categoryId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}>;
export declare const systemConfigSchema: z.ZodObject<{
    key: z.ZodString;
    value: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    value: string;
    key: string;
    description?: string | undefined;
}, {
    value: string;
    key: string;
    description?: string | undefined;
}>;
export type ValidateAnnonceInput = z.infer<typeof validateAnnonceSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryParams = z.infer<typeof categoryParamsSchema>;
export type ManageUserInput = z.infer<typeof manageUserSchema>;
export type StatsQueryInput = z.infer<typeof statsQuerySchema>;
export type AdminAnnoncesListInput = z.infer<typeof adminAnnoncesListSchema>;
export type SystemConfigInput = z.infer<typeof systemConfigSchema>;
//# sourceMappingURL=admin.d.ts.map