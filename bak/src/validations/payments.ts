import { z } from 'zod';

// Schéma de validation pour l'initialisation d'un paiement
export const createPaymentSchema = z.object({
  annonceId: z.string().cuid('Invalid annonce ID'),

  amount: z.number().positive('Amount must be positive'),

  currency: z.string().default('XOF'),

  paymentMethod: z.enum(['WAVE', 'ORANGE_MONEY', 'PAYTECH', 'CARD', 'BANK_TRANSFER'], {
    errorMap: () => ({ message: 'Invalid payment method' }),
  }),

  description: z.string().max(255, 'Description must not exceed 255 characters').optional(),

  customerInfo: z.object({
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(50, 'First name must not exceed 50 characters'),

    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(50, 'Last name must not exceed 50 characters'),

    email: z.string().email('Invalid email format'),

    phone: z.string().regex(/^(\+221|221)?[7-9]\d{7}$/, 'Invalid phone number format'),

    address: z.string().max(255, 'Address must not exceed 255 characters').optional(),
  }),

  // Informations spécifiques aux méthodes de paiement
  paymentData: z
    .object({
      // Pour Wave
      wavePhone: z
        .string()
        .regex(/^(\+221|221)?[7-9]\d{7}$/)
        .optional(),

      // Pour Orange Money
      orangePhone: z
        .string()
        .regex(/^(\+221|221)?[7-9]\d{7}$/)
        .optional(),

      // Pour Paytech
      paytechPhone: z
        .string()
        .regex(/^(\+221|221)?[7-9]\d{7}$/)
        .optional(),

      // Pour carte bancaire
      cardToken: z.string().optional(),

      // Pour virement bancaire
      bankAccount: z.string().optional(),
    })
    .optional(),
});

// Schéma de validation pour la confirmation de paiement
export const confirmPaymentSchema = z.object({
  paymentId: z.string().cuid('Invalid payment ID'),

  providerRef: z.string().min(1, 'Provider reference is required'),

  status: z.enum(['COMPLETED', 'FAILED', 'CANCELLED'], {
    errorMap: () => ({ message: 'Invalid payment status' }),
  }),

  metadata: z.record(z.any()).optional(),
});

// Schéma de validation pour le webhook de paiement
export const paymentWebhookSchema = z.object({
  id: z.string(),
  status: z.enum(['COMPLETED', 'FAILED', 'CANCELLED']),
  amount: z.number(),
  currency: z.string(),
  provider: z.string(),
  providerRef: z.string(),
  metadata: z.record(z.any()).optional(),
  signature: z.string().optional(), // Pour vérifier l'authenticité du webhook
});

// Schéma de validation pour les paramètres de paiement
export const paymentParamsSchema = z.object({
  id: z.string().cuid('Invalid payment ID'),
  annonceId: z.string().cuid('Invalid annonce ID').optional(),
});

// Schéma de validation pour l'historique des paiements
export const paymentHistorySchema = z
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

    status: z
      .enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED'])
      .optional(),

    paymentMethod: z.enum(['WAVE', 'ORANGE_MONEY', 'PAYTECH', 'CARD', 'BANK_TRANSFER']).optional(),

    startDate: z.string().datetime('Invalid start date format').optional(),

    endDate: z.string().datetime('Invalid end date format').optional(),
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

// Types inférés des schémas
export type InitiatePaymentInput = z.infer<typeof createPaymentSchema>;
export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>;
export type PaymentWebhookInput = z.infer<typeof paymentWebhookSchema>;
export type PaymentParams = z.infer<typeof paymentParamsSchema>;
export type PaymentHistoryInput = z.infer<typeof paymentHistorySchema>;
