"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentHistorySchema = exports.paymentParamsSchema = exports.paymentWebhookSchema = exports.confirmPaymentSchema = exports.createPaymentSchema = void 0;
const zod_1 = require("zod");
// Schéma de validation pour l'initialisation d'un paiement
exports.createPaymentSchema = zod_1.z.object({
    annonceId: zod_1.z.string().cuid('Invalid annonce ID'),
    amount: zod_1.z.number().positive('Amount must be positive'),
    currency: zod_1.z.string().default('XOF'),
    paymentMethod: zod_1.z.enum(['WAVE', 'ORANGE_MONEY', 'PAYTECH', 'CARD', 'BANK_TRANSFER'], {
        errorMap: () => ({ message: 'Invalid payment method' }),
    }),
    description: zod_1.z.string().max(255, 'Description must not exceed 255 characters').optional(),
    customerInfo: zod_1.z.object({
        firstName: zod_1.z
            .string()
            .min(1, 'First name is required')
            .max(50, 'First name must not exceed 50 characters'),
        lastName: zod_1.z
            .string()
            .min(1, 'Last name is required')
            .max(50, 'Last name must not exceed 50 characters'),
        email: zod_1.z.string().email('Invalid email format'),
        phone: zod_1.z.string().regex(/^(\+221|221)?[7-9]\d{7}$/, 'Invalid phone number format'),
        address: zod_1.z.string().max(255, 'Address must not exceed 255 characters').optional(),
    }),
    // Informations spécifiques aux méthodes de paiement
    paymentData: zod_1.z
        .object({
        // Pour Wave
        wavePhone: zod_1.z
            .string()
            .regex(/^(\+221|221)?[7-9]\d{7}$/)
            .optional(),
        // Pour Orange Money
        orangePhone: zod_1.z
            .string()
            .regex(/^(\+221|221)?[7-9]\d{7}$/)
            .optional(),
        // Pour Paytech
        paytechPhone: zod_1.z
            .string()
            .regex(/^(\+221|221)?[7-9]\d{7}$/)
            .optional(),
        // Pour carte bancaire
        cardToken: zod_1.z.string().optional(),
        // Pour virement bancaire
        bankAccount: zod_1.z.string().optional(),
    })
        .optional(),
});
// Schéma de validation pour la confirmation de paiement
exports.confirmPaymentSchema = zod_1.z.object({
    paymentId: zod_1.z.string().cuid('Invalid payment ID'),
    providerRef: zod_1.z.string().min(1, 'Provider reference is required'),
    status: zod_1.z.enum(['COMPLETED', 'FAILED', 'CANCELLED'], {
        errorMap: () => ({ message: 'Invalid payment status' }),
    }),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
});
// Schéma de validation pour le webhook de paiement
exports.paymentWebhookSchema = zod_1.z.object({
    id: zod_1.z.string(),
    status: zod_1.z.enum(['COMPLETED', 'FAILED', 'CANCELLED']),
    amount: zod_1.z.number(),
    currency: zod_1.z.string(),
    provider: zod_1.z.string(),
    providerRef: zod_1.z.string(),
    metadata: zod_1.z.record(zod_1.z.any()).optional(),
    signature: zod_1.z.string().optional(), // Pour vérifier l'authenticité du webhook
});
// Schéma de validation pour les paramètres de paiement
exports.paymentParamsSchema = zod_1.z.object({
    id: zod_1.z.string().cuid('Invalid payment ID'),
    annonceId: zod_1.z.string().cuid('Invalid annonce ID').optional(),
});
// Schéma de validation pour l'historique des paiements
exports.paymentHistorySchema = zod_1.z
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
    status: zod_1.z
        .enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED'])
        .optional(),
    paymentMethod: zod_1.z.enum(['WAVE', 'ORANGE_MONEY', 'PAYTECH', 'CARD', 'BANK_TRANSFER']).optional(),
    startDate: zod_1.z.string().datetime('Invalid start date format').optional(),
    endDate: zod_1.z.string().datetime('Invalid end date format').optional(),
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
