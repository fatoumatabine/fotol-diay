import { z } from 'zod';
export declare const sendContactSchema: z.ZodObject<{
    annonceId: z.ZodString;
    name: z.ZodString;
    email: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
    email: string;
    annonceId: string;
    name: string;
    phone?: string | undefined;
}, {
    message: string;
    email: string;
    annonceId: string;
    name: string;
    phone?: string | undefined;
}>;
export declare const replyContactSchema: z.ZodObject<{
    contactId: z.ZodString;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
    contactId: string;
}, {
    message: string;
    contactId: string;
}>;
export declare const contactParamsSchema: z.ZodObject<{
    id: z.ZodString;
    annonceId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    annonceId?: string | undefined;
}, {
    id: string;
    annonceId?: string | undefined;
}>;
export declare const contactListSchema: z.ZodEffects<z.ZodObject<{
    page: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    limit: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    annonceId: z.ZodOptional<z.ZodString>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
    isReplied: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    annonceId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    isReplied?: boolean | undefined;
}, {
    limit?: string | undefined;
    page?: string | undefined;
    annonceId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    isReplied?: string | undefined;
}>, {
    limit: number;
    page: number;
    annonceId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    isReplied?: boolean | undefined;
}, {
    limit?: string | undefined;
    page?: string | undefined;
    annonceId?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    isReplied?: string | undefined;
}>;
export type SendContactInput = z.infer<typeof sendContactSchema>;
export type ReplyContactInput = z.infer<typeof replyContactSchema>;
export type ContactParams = z.infer<typeof contactParamsSchema>;
export type ContactListInput = z.infer<typeof contactListSchema>;
//# sourceMappingURL=contact.d.ts.map