import { z } from 'zod';

// Schéma de validation pour la création d'annonce
export const createAnnonceSchema = z
  .object({
    title: z
      .string()
      .min(1, 'Title is required')
      .min(5, 'Title must be at least 5 characters long')
      .max(100, 'Title must not exceed 100 characters'),

    description: z
      .string()
      .min(1, 'Description is required')
      .min(20, 'Description must be at least 20 characters long')
      .max(5000, 'Description must not exceed 5000 characters'),

    price: z
      .number()
      .positive('Price must be positive')
      .min(100, 'Price must be at least 100 FCFA')
      .max(100000000, 'Price must not exceed 100,000,000 FCFA'),

    currency: z.string().default('XOF'),

    categoryId: z.string().min(1, 'Category is required').cuid('Invalid category ID'),

    condition: z.enum(['NEW', 'USED', 'REFURBISHED']).default('USED'),

    location: z
      .string()
      .min(1, 'Location is required')
      .min(2, 'Location must be at least 2 characters long')
      .max(100, 'Location must not exceed 100 characters'),

    latitude: z.number().min(-90).max(90).optional(),

    longitude: z.number().min(-180).max(180).optional(),

    isNegotiable: z.boolean().default(true),

    isDelivery: z.boolean().default(false),

    deliveryPrice: z.number().positive('Delivery price must be positive').optional(),

    images: z
      .array(z.string().url('Invalid image URL'))
      .min(1, 'At least one image is required')
      .max(10, 'Maximum 10 images allowed'),
  })
  .refine(
    data => {
      // Si la livraison est activée, le prix de livraison doit être défini
      if (data.isDelivery && !data.deliveryPrice) {
        return false;
      }
      return true;
    },
    {
      message: 'Delivery price is required when delivery is enabled',
      path: ['deliveryPrice'],
    },
  );

// Schéma de validation pour la mise à jour d'annonce
export const updateAnnonceSchema = z
  .object({
    title: z
      .string()
      .min(5, 'Title must be at least 5 characters long')
      .max(100, 'Title must not exceed 100 characters')
      .optional(),

    description: z
      .string()
      .min(20, 'Description must be at least 20 characters long')
      .max(5000, 'Description must not exceed 5000 characters')
      .optional(),

    price: z
      .number()
      .positive('Price must be positive')
      .min(100, 'Price must be at least 100 FCFA')
      .max(100000000, 'Price must not exceed 100,000,000 FCFA')
      .optional(),

    currency: z.string().optional(),

    categoryId: z.string().cuid('Invalid category ID').optional(),

    condition: z.enum(['NEW', 'USED', 'REFURBISHED']).optional(),

    location: z
      .string()
      .min(2, 'Location must be at least 2 characters long')
      .max(100, 'Location must not exceed 100 characters')
      .optional(),

    latitude: z.number().min(-90).max(90).optional(),

    longitude: z.number().min(-180).max(180).optional(),

    isNegotiable: z.boolean().optional(),

    isDelivery: z.boolean().optional(),

    deliveryPrice: z.number().positive('Delivery price must be positive').optional(),

    status: z.enum(['PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'EXPIRED', 'SUSPENDED']).optional(),
  })
  .refine(
    data => {
      // Si la livraison est activée, le prix de livraison doit être défini
      if (data.isDelivery && !data.deliveryPrice) {
        return false;
      }
      return true;
    },
    {
      message: 'Delivery price is required when delivery is enabled',
      path: ['deliveryPrice'],
    },
  );

// Schéma de validation pour les paramètres d'ID
export const annonceIdSchema = z.object({
  id: z.string().cuid('Invalid annonce ID'),
});

// Schéma de validation pour les paramètres de catégorie
export const categoryParamsSchema = z.object({
  categoryId: z.string().cuid('Invalid category ID'),
});

// Schéma de validation pour la recherche d'annonces
export const searchAnnoncesSchema = z
  .object({
    q: z.string().optional(), // Recherche textuelle

    categoryId: z.string().cuid().optional(),

    minPrice: z.number().positive().optional(),

    maxPrice: z.number().positive().optional(),

    condition: z.enum(['NEW', 'USED', 'REFURBISHED']).optional(),

    location: z.string().optional(),

    isNegotiable: z
      .string()
      .transform(val => val === 'true')
      .optional(),

    isDelivery: z
      .string()
      .transform(val => val === 'true')
      .optional(),

    status: z.enum(['PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'EXPIRED', 'SUSPENDED']).optional(),

    // Pagination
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

    // Tri
    sortBy: z.enum(['createdAt', 'price', 'title', 'views']).default('createdAt'),

    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  })
  .refine(
    data => {
      // Si minPrice et maxPrice sont définis, minPrice doit être <= maxPrice
      if (data.minPrice && data.maxPrice && data.minPrice > data.maxPrice) {
        return false;
      }
      return true;
    },
    {
      message: 'Minimum price must be less than or equal to maximum price',
      path: ['minPrice'],
    },
  );

// Schéma de validation pour l'ajout d'images à une annonce
export const addImagesSchema = z.object({
  annonceId: z.string().cuid('Invalid annonce ID'),

  images: z
    .array(
      z.object({
        url: z.string().url('Invalid image URL'),
        filename: z.string().optional(),
        isPrimary: z.boolean().default(false),
      }),
    )
    .min(1, 'At least one image is required')
    .max(10, 'Maximum 10 images allowed'),
});

// Schéma de validation pour les fichiers uploadés
export const imageFileSchema = z.object({
  fieldname: z.string(),
  originalname: z.string(),
  encoding: z.string(),
  mimetype: z.enum(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'], {
    errorMap: () => ({ message: 'Le fichier doit être une image (JPEG, PNG, WebP)' }),
  }),
  buffer: z.instanceof(Buffer),
  size: z
    .number()
    .min(1, 'L\'image ne peut pas être vide')
    .max(5 * 1024 * 1024, 'L\'image ne doit pas dépasser 5MB'), // 5MB max
});

export type ImageFileInput = z.infer<typeof imageFileSchema>;

// Schéma de validation pour les données d'annonce avec fichiers
export const createAnnonceWithFilesSchema = z.object({
  title: z
    .string()
    .min(1, 'Le titre est requis')
    .min(5, 'Le titre doit contenir au moins 5 caractères')
    .max(100, 'Le titre ne doit pas dépasser 100 caractères'),

  description: z
    .string()
    .min(1, 'La description est requise')
    .min(20, 'La description doit contenir au moins 20 caractères')
    .max(5000, 'La description ne doit pas dépasser 5000 caractères'),

  price: z
    .number({
      required_error: 'Le prix est requis',
      invalid_type_error: 'Le prix doit être un nombre',
    })
    .positive('Le prix doit être positif')
    .min(100, 'Le prix doit être d\'au moins 100 FCFA')
    .max(100000000, 'Le prix ne doit pas dépasser 100 000 000 FCFA'),

  categoryId: z.string().min(1, 'La catégorie est requise').cuid('ID de catégorie invalide'),

  location: z
    .string()
    .min(1, 'La localisation est requise')
    .min(2, 'La localisation doit contenir au moins 2 caractères')
    .max(100, 'La localisation ne doit pas dépasser 100 caractères'),

  condition: z.enum(['NEW', 'USED'], {
    errorMap: () => ({ message: 'L\'état doit être "Neuf" ou "Occasion"' }),
  }).default('USED'),

  isNegotiable: z.boolean().default(true),

  isDelivery: z.boolean().default(false),

  deliveryPrice: z.number().positive('Le prix de livraison doit être positif').optional(),

}).refine(
  (data) => {
    // Si la livraison est activée, le prix de livraison doit être défini
    if (data.isDelivery && !data.deliveryPrice) {
      return false;
    }
    return true;
  },
  {
    message: 'Le prix de livraison est requis quand la livraison est activée',
    path: ['deliveryPrice'],
  },
);

// Types inférés des schémas
export type CreateAnnonceInput = z.infer<typeof createAnnonceSchema>;
export type UpdateAnnonceInput = z.infer<typeof updateAnnonceSchema>;
export type AnnonceIdParams = z.infer<typeof annonceIdSchema>;
export type CategoryParams = z.infer<typeof categoryParamsSchema>;
export type SearchAnnoncesInput = z.infer<typeof searchAnnoncesSchema>;
export type AddImagesInput = z.infer<typeof addImagesSchema>;
export type CreateAnnonceWithFilesInput = z.infer<typeof createAnnonceWithFilesSchema>;
