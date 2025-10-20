"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.systemConfigSchema = exports.adminAnnoncesListSchema = exports.statsQuerySchema = exports.manageUserSchema = exports.categoryParamsSchema = exports.updateCategorySchema = exports.createCategorySchema = exports.updateAnnonceStatusSchema = exports.updateUserStatusSchema = exports.validateAnnonceSchema = void 0;
const zod_1 = require("zod");
// Schéma de validation pour la validation d'annonce
exports.validateAnnonceSchema = zod_1.z
    .object({
    annonceId: zod_1.z.string().cuid('Invalid annonce ID'),
    status: zod_1.z.enum(['PUBLISHED', 'REJECTED'], {
        errorMap: () => ({ message: 'Status must be PUBLISHED or REJECTED' }),
    }),
    reason: zod_1.z.string().max(500, 'Reason must not exceed 500 characters').optional(),
})
    .refine(data => {
    // Si le statut est REJECTED, une raison doit être fournie
    if (data.status === 'REJECTED' && !data.reason) {
        return false;
    }
    return true;
}, {
    message: 'Reason is required when rejecting an annonce',
    path: ['reason'],
});
// Schéma de validation pour la mise à jour du statut utilisateur
exports.updateUserStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean({
        required_error: 'Status is required',
        invalid_type_error: 'Status must be a boolean',
    }),
});
// Schéma de validation pour la mise à jour du statut d'annonce
exports.updateAnnonceStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['ACTIVE', 'PENDING', 'SOLD', 'EXPIRED', 'DRAFT'], {
        errorMap: () => ({ message: 'Invalid status value' }),
    }),
    reason: zod_1.z.string().max(500, 'Reason must not exceed 500 characters').optional(),
});
// Schéma de validation pour la création de catégorie
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(1, 'Category name is required')
        .min(2, 'Category name must be at least 2 characters long')
        .max(50, 'Category name must not exceed 50 characters'),
    description: zod_1.z.string().max(255, 'Description must not exceed 255 characters').optional(),
    icon: zod_1.z.string().max(50, 'Icon name must not exceed 50 characters').optional(),
    isActive: zod_1.z.boolean().default(true),
    sortOrder: zod_1.z.number().int().min(0, 'Sort order must be positive').default(0),
});
// Schéma de validation pour la mise à jour de catégorie
exports.updateCategorySchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(2, 'Category name must be at least 2 characters long')
        .max(50, 'Category name must not exceed 50 characters')
        .optional(),
    description: zod_1.z.string().max(255, 'Description must not exceed 255 characters').optional(),
    icon: zod_1.z.string().max(50, 'Icon name must not exceed 50 characters').optional(),
    isActive: zod_1.z.boolean().optional(),
    sortOrder: zod_1.z.number().int().min(0, 'Sort order must be positive').optional(),
});
// Schéma de validation pour les paramètres de catégorie
exports.categoryParamsSchema = zod_1.z.object({
    id: zod_1.z.string().cuid('Invalid category ID'),
});
// Schéma de validation pour la gestion des utilisateurs
exports.manageUserSchema = zod_1.z.object({
    userId: zod_1.z.string().cuid('Invalid user ID'),
    action: zod_1.z.enum(['ACTIVATE', 'DEACTIVATE', 'VERIFY', 'UNVERIFY', 'PROMOTE', 'DEMOTE'], {
        errorMap: () => ({ message: 'Invalid action' }),
    }),
    reason: zod_1.z.string().max(255, 'Reason must not exceed 255 characters').optional(),
});
// Schéma de validation pour les statistiques
exports.statsQuerySchema = zod_1.z
    .object({
    startDate: zod_1.z.string().datetime('Invalid start date format'),
    endDate: zod_1.z.string().datetime('Invalid end date format'),
    period: zod_1.z.enum(['day', 'week', 'month', 'year']).default('month'),
})
    .refine(data => {
    // startDate doit être avant endDate
    if (new Date(data.startDate) > new Date(data.endDate)) {
        return false;
    }
    return true;
}, {
    message: 'Start date must be before end date',
    path: ['startDate'],
});
// Schéma de validation pour la liste des annonces admin
exports.adminAnnoncesListSchema = zod_1.z
    .object({
    page: zod_1.z
        .string()
        .transform(val => parseInt(val, 10))
        .refine(val => val > 0, 'Page must be greater than 0')
        .default('1'),
    limit: zod_1.z
        .string()
        .transform(val => parseInt(val, 10))
        .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
        .default('20'),
    status: zod_1.z.enum(['PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'EXPIRED', 'SUSPENDED']).optional(),
    categoryId: zod_1.z.string().cuid().optional(),
    userId: zod_1.z.string().cuid().optional(),
    startDate: zod_1.z.string().datetime('Invalid start date format').optional(),
    endDate: zod_1.z.string().datetime('Invalid end date format').optional(),
    sortBy: zod_1.z.enum(['createdAt', 'updatedAt', 'price', 'title', 'views']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
})
    .refine(data => {
    // Si les deux dates sont définies, startDate doit être avant endDate
    if (data.startDate && data.endDate && new Date(data.startDate) > new Date(data.endDate)) {
        return false;
    }
    return true;
}, {
    message: 'Start date must be before end date',
    path: ['startDate'],
});
// Schéma de validation pour la configuration système
exports.systemConfigSchema = zod_1.z.object({
    key: zod_1.z
        .string()
        .min(1, 'Configuration key is required')
        .regex(/^[A-Z_][A-Z0-9_]*$/, 'Key must be uppercase with underscores only'),
    value: zod_1.z.string().min(1, 'Configuration value is required'),
    description: zod_1.z.string().max(255, 'Description must not exceed 255 characters').optional(),
});
