import { z } from 'zod';
export declare const initiatePaymentSchema: z.ZodObject<{
    annonceId: z.ZodString;
    amount: z.ZodNumber;
    currency: z.ZodDefault<z.ZodString>;
    paymentMethod: z.ZodEnum<["WAVE", "ORANGE_MONEY", "PAYTECH", "CARD", "BANK_TRANSFER"]>;
    description: z.ZodOptional<z.ZodString>;
    customerInfo: z.ZodObject<{
        firstName: z.ZodString;
        lastName: z.ZodString;
        email: z.ZodString;
        phone: z.ZodString;
        address: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        address?: string | undefined;
    }, {
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        address?: string | undefined;
    }>;
    paymentData: z.ZodOptional<z.ZodObject<{
        wavePhone: z.ZodOptional<z.ZodString>;
        orangePhone: z.ZodOptional<z.ZodString>;
        paytechPhone: z.ZodOptional<z.ZodString>;
        cardToken: z.ZodOptional<z.ZodString>;
        bankAccount: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        wavePhone?: string | undefined;
        orangePhone?: string | undefined;
        paytechPhone?: string | undefined;
        cardToken?: string | undefined;
        bankAccount?: string | undefined;
    }, {
        wavePhone?: string | undefined;
        orangePhone?: string | undefined;
        paytechPhone?: string | undefined;
        cardToken?: string | undefined;
        bankAccount?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    currency: string;
    annonceId: string;
    amount: number;
    paymentMethod: "CARD" | "WAVE" | "ORANGE_MONEY" | "PAYTECH" | "BANK_TRANSFER";
    customerInfo: {
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        address?: string | undefined;
    };
    description?: string | undefined;
    paymentData?: {
        wavePhone?: string | undefined;
        orangePhone?: string | undefined;
        paytechPhone?: string | undefined;
        cardToken?: string | undefined;
        bankAccount?: string | undefined;
    } | undefined;
}, {
    annonceId: string;
    amount: number;
    paymentMethod: "CARD" | "WAVE" | "ORANGE_MONEY" | "PAYTECH" | "BANK_TRANSFER";
    customerInfo: {
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        address?: string | undefined;
    };
    description?: string | undefined;
    currency?: string | undefined;
    paymentData?: {
        wavePhone?: string | undefined;
        orangePhone?: string | undefined;
        paytechPhone?: string | undefined;
        cardToken?: string | undefined;
        bankAccount?: string | undefined;
    } | undefined;
}>;
export declare const confirmPaymentSchema: z.ZodObject<{
    paymentId: z.ZodString;
    providerRef: z.ZodString;
    status: z.ZodEnum<["COMPLETED", "FAILED", "CANCELLED"]>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    status: "COMPLETED" | "FAILED" | "CANCELLED";
    paymentId: string;
    providerRef: string;
    metadata?: Record<string, any> | undefined;
}, {
    status: "COMPLETED" | "FAILED" | "CANCELLED";
    paymentId: string;
    providerRef: string;
    metadata?: Record<string, any> | undefined;
}>;
export declare const paymentWebhookSchema: z.ZodObject<{
    id: z.ZodString;
    status: z.ZodEnum<["COMPLETED", "FAILED", "CANCELLED"]>;
    amount: z.ZodNumber;
    currency: z.ZodString;
    provider: z.ZodString;
    providerRef: z.ZodString;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    signature: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "COMPLETED" | "FAILED" | "CANCELLED";
    id: string;
    currency: string;
    amount: number;
    provider: string;
    providerRef: string;
    metadata?: Record<string, any> | undefined;
    signature?: string | undefined;
}, {
    status: "COMPLETED" | "FAILED" | "CANCELLED";
    id: string;
    currency: string;
    amount: number;
    provider: string;
    providerRef: string;
    metadata?: Record<string, any> | undefined;
    signature?: string | undefined;
}>;
export declare const paymentParamsSchema: z.ZodObject<{
    id: z.ZodString;
    annonceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    annonceId?: string | undefined;
}, {
    id: string;
    annonceId?: string | undefined;
}>;
export declare const paymentHistorySchema: z.ZodEffects<z.ZodObject<{
    page: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    limit: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED", "REFUNDED"]>>;
    paymentMethod: z.ZodOptional<z.ZodEnum<["WAVE", "ORANGE_MONEY", "PAYTECH", "CARD", "BANK_TRANSFER"]>>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    status?: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "PROCESSING" | "REFUNDED" | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    paymentMethod?: "CARD" | "WAVE" | "ORANGE_MONEY" | "PAYTECH" | "BANK_TRANSFER" | undefined;
}, {
    limit?: string | undefined;
    status?: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "PROCESSING" | "REFUNDED" | undefined;
    page?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    paymentMethod?: "CARD" | "WAVE" | "ORANGE_MONEY" | "PAYTECH" | "BANK_TRANSFER" | undefined;
}>, {
    limit: number;
    page: number;
    status?: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "PROCESSING" | "REFUNDED" | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    paymentMethod?: "CARD" | "WAVE" | "ORANGE_MONEY" | "PAYTECH" | "BANK_TRANSFER" | undefined;
}, {
    limit?: string | undefined;
    status?: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED" | "PROCESSING" | "REFUNDED" | undefined;
    page?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    paymentMethod?: "CARD" | "WAVE" | "ORANGE_MONEY" | "PAYTECH" | "BANK_TRANSFER" | undefined;
}>;
export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>;
export type PaymentWebhookInput = z.infer<typeof paymentWebhookSchema>;
export type PaymentParams = z.infer<typeof paymentParamsSchema>;
export type PaymentHistoryInput = z.infer<typeof paymentHistorySchema>;
//# sourceMappingURL=payments.d.ts.map