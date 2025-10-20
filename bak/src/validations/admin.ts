import { z } from 'zod';

// Schéma de validation pour la validation d'annonce
export const validateAnnonceSchema = z
  .object({
    annonceId: z.string().cuid('Invalid annonce ID'),

    status: z.enum(['PUBLISHED', 'REJECTED'], {
      errorMap: () => ({ message: 'Status must be PUBLISHED or REJECTED' }),
    }),

    reason: z.string().max(500, 'Reason must not exceed 500 characters').optional(),
  })
  .refine(
    data => {
      // Si le statut est REJECTED, une raison doit être fournie
      if (data.status === 'REJECTED' && !data.reason) {
        return false;
      }
      return true;
    },
    {
      message: 'Reason is required when rejecting an annonce',
      path: ['reason'],
    },
  );

// Schéma de validation pour la mise à jour du statut utilisateur
export const updateUserStatusSchema = z.object({
  isActive: z.boolean({
    required_error: 'Status is required',
    invalid_type_error: 'Status must be a boolean',
  }),
});

// Schéma de validation pour la mise à jour du statut d'annonce
export const updateAnnonceStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'PENDING', 'SOLD', 'EXPIRED', 'DRAFT'], {
    errorMap: () => ({ message: 'Invalid status value' }),
  }),
  reason: z.string().max(500, 'Reason must not exceed 500 characters').optional(),
});

// Schéma de validation pour la création de catégorie
export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, 'Category name is required')
    .min(2, 'Category name must be at least 2 characters long')
    .max(50, 'Category name must not exceed 50 characters'),

  description: z.string().max(255, 'Description must not exceed 255 characters').optional(),

  icon: z.string().max(50, 'Icon name must not exceed 50 characters').optional(),

  isActive: z.boolean().default(true),

  sortOrder: z.number().int().min(0, 'Sort order must be positive').default(0),
});

// Schéma de validation pour la mise à jour de catégorie
export const updateCategorySchema = z.object({
  name: z
    .string()
    .min(2, 'Category name must be at least 2 characters long')
    .max(50, 'Category name must not exceed 50 characters')
    .optional(),

  description: z.string().max(255, 'Description must not exceed 255 characters').optional(),

  icon: z.string().max(50, 'Icon name must not exceed 50 characters').optional(),

  isActive: z.boolean().optional(),

  sortOrder: z.number().int().min(0, 'Sort order must be positive').optional(),
});

// Schéma de validation pour les paramètres de catégorie
export const categoryParamsSchema = z.object({
  id: z.string().cuid('Invalid category ID'),
});

// Schéma de validation pour la gestion des utilisateurs
export const manageUserSchema = z.object({
  userId: z.string().cuid('Invalid user ID'),

  action: z.enum(['ACTIVATE', 'DEACTIVATE', 'VERIFY', 'UNVERIFY', 'PROMOTE', 'DEMOTE'], {
    errorMap: () => ({ message: 'Invalid action' }),
  }),

  reason: z.string().max(255, 'Reason must not exceed 255 characters').optional(),
});

// Schéma de validation pour les statistiques
export const statsQuerySchema = z
  .object({
    startDate: z.string().datetime('Invalid start date format'),

    endDate: z.string().datetime('Invalid end date format'),

    period: z.enum(['day', 'week', 'month', 'year']).default('month'),
  })
  .refine(
    data => {
      // startDate doit être avant endDate
      if (new Date(data.startDate) > new Date(data.endDate)) {
        return false;
      }
      return true;
    },
    {
      message: 'Start date must be before end date',
      path: ['startDate'],
    },
  );

// Schéma de validation pour la liste des annonces admin
export const adminAnnoncesListSchema = z
  .object({
    page: z
      .string()
      .transform(val => parseInt(val, 10))
      .refine(val => val > 0, 'Page must be greater than 0')
      .default('1'),

    limit: z
      .string()
      .transform(val => parseInt(val, 10))
      .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
      .default('20'),

    status: z.enum(['PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'EXPIRED', 'SUSPENDED']).optional(),

    categoryId: z.string().cuid().optional(),

    userId: z.string().cuid().optional(),

    startDate: z.string().datetime('Invalid start date format').optional(),

    endDate: z.string().datetime('Invalid end date format').optional(),

    sortBy: z.enum(['createdAt', 'updatedAt', 'price', 'title', 'views']).default('createdAt'),

    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  })
  .refine(
    data => {
      // Si les deux dates sont définies, startDate doit être avant endDate
      if (data.startDate && data.endDate && new Date(data.startDate) > new Date(data.endDate)) {
        return false;
      }
      return true;
    },
    {
      message: 'Start date must be before end date',
      path: ['startDate'],
    },
  );

// Schéma de validation pour la configuration système
export const systemConfigSchema = z.object({
  key: z
    .string()
    .min(1, 'Configuration key is required')
    .regex(/^[A-Z_][A-Z0-9_]*$/, 'Key must be uppercase with underscores only'),

  value: z.string().min(1, 'Configuration value is required'),

  description: z.string().max(255, 'Description must not exceed 255 characters').optional(),
});

// Types inférés des schémas
export type ValidateAnnonceInput = z.infer<typeof validateAnnonceSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryParams = z.infer<typeof categoryParamsSchema>;
export type ManageUserInput = z.infer<typeof manageUserSchema>;
export type StatsQueryInput = z.infer<typeof statsQuerySchema>;
export type AdminAnnoncesListInput = z.infer<typeof adminAnnoncesListSchema>;
export type SystemConfigInput = z.infer<typeof systemConfigSchema>;
