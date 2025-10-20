// Export validation schemas with explicit names to avoid conflicts
export * from './auth';
export * from './annonces';
export * from './payments';
export * from './contact';
export {
  validateAnnonceSchema,
  updateUserStatusSchema,
  updateAnnonceStatusSchema,
  createCategorySchema as createCategorySchemaAdmin,
  updateCategorySchema as updateCategorySchemaAdmin,
  categoryParamsSchema as categoryParamsSchemaAdmin,
  CategoryParams as CategoryParamsAdmin,
  manageUserSchema,
  statsQuerySchema,
  adminAnnoncesListSchema,
  systemConfigSchema,
} from './admin';

// Re-export common schemas with different names if needed
export { annonceIdSchema as annonceIdValidator, CategoryParams as CategoryParamsType } from './annonces';
export { categoryParamsSchema as categoryParamsValidator } from './annonces';

// Common validation schemas
import { z } from 'zod';

// UUID/CUID validation
export const uuidSchema = z.string().uuid('Invalid UUID format');
export const cuidSchema = z.string().cuid('Invalid CUID format');

// Pagination schema
export const paginationSchema = z.object({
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
});

// Sort schema
export const sortSchema = z.object({
  sortBy: z.string().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Date range schema
export const dateRangeSchema = z
  .object({
    startDate: z.string().datetime('Invalid start date format').optional(),
    endDate: z.string().datetime('Invalid end date format').optional(),
  })
  .refine(
    data => {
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

// Phone number validation (Senegal)
export const phoneSchema = z
  .string()
  .regex(
    /^(\+221|221)?[7-9]\d{7}$/,
    'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX',
  );

// Email validation
export const emailSchema = z.string().email('Invalid email format');

// Password validation
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one lowercase letter, one uppercase letter, and one number',
  );

// Types
export type PaginationInput = z.infer<typeof paginationSchema>;
export type SortInput = z.infer<typeof sortSchema>;
export type DateRangeInput = z.infer<typeof dateRangeSchema>;
