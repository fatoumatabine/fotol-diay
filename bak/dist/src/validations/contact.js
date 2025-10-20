"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactListSchema = exports.contactParamsSchema = exports.replyContactSchema = exports.createContactSchema = void 0;
const zod_1 = require("zod");
// Schéma de validation pour l'envoi d'un message de contact
exports.createContactSchema = zod_1.z.object({
    annonceId: zod_1.z.string().cuid('Invalid annonce ID'),
    name: zod_1.z
        .string()
        .min(1, 'Name is required')
        .min(2, 'Name must be at least 2 characters long')
        .max(100, 'Name must not exceed 100 characters'),
    email: zod_1.z.string().min(1, 'Email is required').email('Invalid email format'),
    phone: zod_1.z
        .string()
        .regex(/^(\+221|221)?[7-9]\d{7}$/, 'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX')
        .optional(),
    message: zod_1.z
        .string()
        .min(1, 'Message is required')
        .min(10, 'Message must be at least 10 characters long')
        .max(2000, 'Message must not exceed 2000 characters'),
});
// Schéma de validation pour la réponse à un message de contact
exports.replyContactSchema = zod_1.z.object({
    contactId: zod_1.z.string().cuid('Invalid contact ID'),
    message: zod_1.z
        .string()
        .min(1, 'Reply message is required')
        .min(10, 'Reply message must be at least 10 characters long')
        .max(2000, 'Reply message must not exceed 2000 characters'),
});
// Schéma de validation pour les paramètres de contact
exports.contactParamsSchema = zod_1.z.object({
    id: zod_1.z.string().cuid('Invalid contact ID'),
    annonceId: zod_1.z.string().cuid('Invalid annonce ID').optional(),
});
// Schéma de validation pour la liste des contacts
exports.contactListSchema = zod_1.z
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
    annonceId: zod_1.z.string().cuid().optional(),
    startDate: zod_1.z.string().datetime('Invalid start date format').optional(),
    endDate: zod_1.z.string().datetime('Invalid end date format').optional(),
    isReplied: zod_1.z
        .string()
        .transform(val => val === 'true')
        .optional(),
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
