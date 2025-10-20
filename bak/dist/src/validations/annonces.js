"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAnnonceWithFilesSchema = exports.imageFileSchema = exports.addImagesSchema = exports.searchAnnoncesSchema = exports.categoryParamsSchema = exports.annonceIdSchema = exports.updateAnnonceSchema = exports.createAnnonceSchema = void 0;
const zod_1 = require("zod");
// Schéma de validation pour la création d'annonce
exports.createAnnonceSchema = zod_1.z
    .object({
    title: zod_1.z
        .string()
        .min(1, 'Title is required')
        .min(5, 'Title must be at least 5 characters long')
        .max(100, 'Title must not exceed 100 characters'),
    description: zod_1.z
        .string()
        .min(1, 'Description is required')
        .min(20, 'Description must be at least 20 characters long')
        .max(5000, 'Description must not exceed 5000 characters'),
    price: zod_1.z
        .number()
        .positive('Price must be positive')
        .min(100, 'Price must be at least 100 FCFA')
        .max(100000000, 'Price must not exceed 100,000,000 FCFA'),
    currency: zod_1.z.string().default('XOF'),
    categoryId: zod_1.z.string().min(1, 'Category is required').cuid('Invalid category ID'),
    condition: zod_1.z.enum(['NEW', 'USED', 'REFURBISHED']).default('USED'),
    location: zod_1.z
        .string()
        .min(1, 'Location is required')
        .min(2, 'Location must be at least 2 characters long')
        .max(100, 'Location must not exceed 100 characters'),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
    isNegotiable: zod_1.z.boolean().default(true),
    isDelivery: zod_1.z.boolean().default(false),
    deliveryPrice: zod_1.z.number().positive('Delivery price must be positive').optional(),
    images: zod_1.z
        .array(zod_1.z.string().url('Invalid image URL'))
        .min(1, 'At least one image is required')
        .max(10, 'Maximum 10 images allowed'),
})
    .refine(data => {
    // Si la livraison est activée, le prix de livraison doit être défini
    if (data.isDelivery && !data.deliveryPrice) {
        return false;
    }
    return true;
}, {
    message: 'Delivery price is required when delivery is enabled',
    path: ['deliveryPrice'],
});
// Schéma de validation pour la mise à jour d'annonce
exports.updateAnnonceSchema = zod_1.z
    .object({
    title: zod_1.z
        .string()
        .min(5, 'Title must be at least 5 characters long')
        .max(100, 'Title must not exceed 100 characters')
        .optional(),
    description: zod_1.z
        .string()
        .min(20, 'Description must be at least 20 characters long')
        .max(5000, 'Description must not exceed 5000 characters')
        .optional(),
    price: zod_1.z
        .number()
        .positive('Price must be positive')
        .min(100, 'Price must be at least 100 FCFA')
        .max(100000000, 'Price must not exceed 100,000,000 FCFA')
        .optional(),
    currency: zod_1.z.string().optional(),
    categoryId: zod_1.z.string().cuid('Invalid category ID').optional(),
    condition: zod_1.z.enum(['NEW', 'USED', 'REFURBISHED']).optional(),
    location: zod_1.z
        .string()
        .min(2, 'Location must be at least 2 characters long')
        .max(100, 'Location must not exceed 100 characters')
        .optional(),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
    isNegotiable: zod_1.z.boolean().optional(),
    isDelivery: zod_1.z.boolean().optional(),
    deliveryPrice: zod_1.z.number().positive('Delivery price must be positive').optional(),
    status: zod_1.z.enum(['PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'EXPIRED', 'SUSPENDED']).optional(),
})
    .refine(data => {
    // Si la livraison est activée, le prix de livraison doit être défini
    if (data.isDelivery && !data.deliveryPrice) {
        return false;
    }
    return true;
}, {
    message: 'Delivery price is required when delivery is enabled',
    path: ['deliveryPrice'],
});
// Schéma de validation pour les paramètres d'ID
exports.annonceIdSchema = zod_1.z.object({
    id: zod_1.z.string().cuid('Invalid annonce ID'),
});
// Schéma de validation pour les paramètres de catégorie
exports.categoryParamsSchema = zod_1.z.object({
    categoryId: zod_1.z.string().cuid('Invalid category ID'),
});
// Schéma de validation pour la recherche d'annonces
exports.searchAnnoncesSchema = zod_1.z
    .object({
    q: zod_1.z.string().optional(), // Recherche textuelle
    categoryId: zod_1.z.string().cuid().optional(),
    minPrice: zod_1.z.number().positive().optional(),
    maxPrice: zod_1.z.number().positive().optional(),
    condition: zod_1.z.enum(['NEW', 'USED', 'REFURBISHED']).optional(),
    location: zod_1.z.string().optional(),
    isNegotiable: zod_1.z
        .string()
        .transform(val => val === 'true')
        .optional(),
    isDelivery: zod_1.z
        .string()
        .transform(val => val === 'true')
        .optional(),
    status: zod_1.z.enum(['PENDING', 'PUBLISHED', 'REJECTED', 'SOLD', 'EXPIRED', 'SUSPENDED']).optional(),
    // Pagination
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
    // Tri
    sortBy: zod_1.z.enum(['createdAt', 'price', 'title', 'views']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
})
    .refine(data => {
    // Si minPrice et maxPrice sont définis, minPrice doit être <= maxPrice
    if (data.minPrice && data.maxPrice && data.minPrice > data.maxPrice) {
        return false;
    }
    return true;
}, {
    message: 'Minimum price must be less than or equal to maximum price',
    path: ['minPrice'],
});
// Schéma de validation pour l'ajout d'images à une annonce
exports.addImagesSchema = zod_1.z.object({
    annonceId: zod_1.z.string().cuid('Invalid annonce ID'),
    images: zod_1.z
        .array(zod_1.z.object({
        url: zod_1.z.string().url('Invalid image URL'),
        filename: zod_1.z.string().optional(),
        isPrimary: zod_1.z.boolean().default(false),
    }))
        .min(1, 'At least one image is required')
        .max(10, 'Maximum 10 images allowed'),
});
// Schéma de validation pour les fichiers uploadés
exports.imageFileSchema = zod_1.z.object({
    fieldname: zod_1.z.string(),
    originalname: zod_1.z.string(),
    encoding: zod_1.z.string(),
    mimetype: zod_1.z.enum(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'], {
        errorMap: () => ({ message: 'Le fichier doit être une image (JPEG, PNG, WebP)' }),
    }),
    buffer: zod_1.z.instanceof(Buffer),
    size: zod_1.z
        .number()
        .min(1, 'L\'image ne peut pas être vide')
        .max(5 * 1024 * 1024, 'L\'image ne doit pas dépasser 5MB'), // 5MB max
});
// Schéma de validation pour les données d'annonce avec fichiers
exports.createAnnonceWithFilesSchema = zod_1.z.object({
    title: zod_1.z
        .string()
        .min(1, 'Le titre est requis')
        .min(5, 'Le titre doit contenir au moins 5 caractères')
        .max(100, 'Le titre ne doit pas dépasser 100 caractères'),
    description: zod_1.z
        .string()
        .min(1, 'La description est requise')
        .min(20, 'La description doit contenir au moins 20 caractères')
        .max(5000, 'La description ne doit pas dépasser 5000 caractères'),
    price: zod_1.z
        .number({
        required_error: 'Le prix est requis',
        invalid_type_error: 'Le prix doit être un nombre',
    })
        .positive('Le prix doit être positif')
        .min(100, 'Le prix doit être d\'au moins 100 FCFA')
        .max(100000000, 'Le prix ne doit pas dépasser 100 000 000 FCFA'),
    categoryId: zod_1.z.string().min(1, 'La catégorie est requise').cuid('ID de catégorie invalide'),
    location: zod_1.z
        .string()
        .min(1, 'La localisation est requise')
        .min(2, 'La localisation doit contenir au moins 2 caractères')
        .max(100, 'La localisation ne doit pas dépasser 100 caractères'),
    condition: zod_1.z.enum(['NEW', 'USED'], {
        errorMap: () => ({ message: 'L\'état doit être "Neuf" ou "Occasion"' }),
    }).default('USED'),
    isNegotiable: zod_1.z.boolean().default(true),
    isDelivery: zod_1.z.boolean().default(false),
    deliveryPrice: zod_1.z.number().positive('Le prix de livraison doit être positif').optional(),
}).refine((data) => {
    // Si la livraison est activée, le prix de livraison doit être défini
    if (data.isDelivery && !data.deliveryPrice) {
        return false;
    }
    return true;
}, {
    message: 'Le prix de livraison est requis quand la livraison est activée',
    path: ['deliveryPrice'],
});
