import { z } from 'zod';
export declare const createAnnonceSchema: z.ZodEffects<z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    price: z.ZodNumber;
    currency: z.ZodDefault<z.ZodString>;
    categoryId: z.ZodString;
    condition: z.ZodDefault<z.ZodEnum<["NEW", "USED", "REFURBISHED"]>>;
    location: z.ZodString;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    isNegotiable: z.ZodDefault<z.ZodBoolean>;
    isDelivery: z.ZodDefault<z.ZodBoolean>;
    deliveryPrice: z.ZodOptional<z.ZodNumber>;
    images: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    location: string;
    condition: "USED" | "NEW" | "REFURBISHED";
    title: string;
    description: string;
    price: number;
    categoryId: string;
    isNegotiable: boolean;
    isDelivery: boolean;
    currency: string;
    latitude?: number | undefined;
    longitude?: number | undefined;
    deliveryPrice?: number | undefined;
    images?: string[] | undefined;
}, {
    location: string;
    title: string;
    description: string;
    price: number;
    categoryId: string;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    deliveryPrice?: number | undefined;
    images?: string[] | undefined;
    currency?: string | undefined;
}>, {
    location: string;
    condition: "USED" | "NEW" | "REFURBISHED";
    title: string;
    description: string;
    price: number;
    categoryId: string;
    isNegotiable: boolean;
    isDelivery: boolean;
    currency: string;
    latitude?: number | undefined;
    longitude?: number | undefined;
    deliveryPrice?: number | undefined;
    images?: string[] | undefined;
}, {
    location: string;
    title: string;
    description: string;
    price: number;
    categoryId: string;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    deliveryPrice?: number | undefined;
    images?: string[] | undefined;
    currency?: string | undefined;
}>;
export declare const updateAnnonceSchema: z.ZodEffects<z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    price: z.ZodOptional<z.ZodNumber>;
    currency: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    condition: z.ZodOptional<z.ZodEnum<["NEW", "USED", "REFURBISHED"]>>;
    location: z.ZodOptional<z.ZodString>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    isNegotiable: z.ZodOptional<z.ZodBoolean>;
    isDelivery: z.ZodOptional<z.ZodBoolean>;
    deliveryPrice: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "PUBLISHED", "REJECTED", "SOLD", "EXPIRED", "SUSPENDED"]>>;
}, "strip", z.ZodTypeAny, {
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    location?: string | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    price?: number | undefined;
    categoryId?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    deliveryPrice?: number | undefined;
    currency?: string | undefined;
}, {
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    location?: string | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    price?: number | undefined;
    categoryId?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    deliveryPrice?: number | undefined;
    currency?: string | undefined;
}>, {
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    location?: string | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    price?: number | undefined;
    categoryId?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    deliveryPrice?: number | undefined;
    currency?: string | undefined;
}, {
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    location?: string | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    title?: string | undefined;
    description?: string | undefined;
    price?: number | undefined;
    categoryId?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    deliveryPrice?: number | undefined;
    currency?: string | undefined;
}>;
export declare const annonceIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare const categoryParamsSchema: z.ZodObject<{
    categoryId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    categoryId: string;
}, {
    categoryId: string;
}>;
export declare const searchAnnoncesSchema: z.ZodEffects<z.ZodObject<{
    q: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    minPrice: z.ZodOptional<z.ZodNumber>;
    maxPrice: z.ZodOptional<z.ZodNumber>;
    condition: z.ZodOptional<z.ZodEnum<["NEW", "USED", "REFURBISHED"]>>;
    location: z.ZodOptional<z.ZodString>;
    isNegotiable: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
    isDelivery: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "PUBLISHED", "REJECTED", "SOLD", "EXPIRED", "SUSPENDED"]>>;
    page: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    limit: z.ZodDefault<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "price", "title", "views"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    sortBy: "createdAt" | "title" | "price" | "views";
    sortOrder: "desc" | "asc";
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    location?: string | undefined;
    minPrice?: number | undefined;
    maxPrice?: number | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    categoryId?: string | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    q?: string | undefined;
}, {
    limit?: string | undefined;
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    page?: string | undefined;
    location?: string | undefined;
    minPrice?: number | undefined;
    maxPrice?: number | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    sortBy?: "createdAt" | "title" | "price" | "views" | undefined;
    sortOrder?: "desc" | "asc" | undefined;
    categoryId?: string | undefined;
    isNegotiable?: string | undefined;
    isDelivery?: string | undefined;
    q?: string | undefined;
}>, {
    limit: number;
    page: number;
    sortBy: "createdAt" | "title" | "price" | "views";
    sortOrder: "desc" | "asc";
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    location?: string | undefined;
    minPrice?: number | undefined;
    maxPrice?: number | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    categoryId?: string | undefined;
    isNegotiable?: boolean | undefined;
    isDelivery?: boolean | undefined;
    q?: string | undefined;
}, {
    limit?: string | undefined;
    status?: "PUBLISHED" | "PENDING" | "REJECTED" | "SOLD" | "EXPIRED" | "SUSPENDED" | undefined;
    page?: string | undefined;
    location?: string | undefined;
    minPrice?: number | undefined;
    maxPrice?: number | undefined;
    condition?: "USED" | "NEW" | "REFURBISHED" | undefined;
    sortBy?: "createdAt" | "title" | "price" | "views" | undefined;
    sortOrder?: "desc" | "asc" | undefined;
    categoryId?: string | undefined;
    isNegotiable?: string | undefined;
    isDelivery?: string | undefined;
    q?: string | undefined;
}>;
export declare const addImagesSchema: z.ZodObject<{
    annonceId: z.ZodString;
    images: z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        filename: z.ZodOptional<z.ZodString>;
        isPrimary: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        isPrimary: boolean;
        filename?: string | undefined;
    }, {
        url: string;
        filename?: string | undefined;
        isPrimary?: boolean | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    images: {
        url: string;
        isPrimary: boolean;
        filename?: string | undefined;
    }[];
    annonceId: string;
}, {
    images: {
        url: string;
        filename?: string | undefined;
        isPrimary?: boolean | undefined;
    }[];
    annonceId: string;
}>;
export type CreateAnnonceInput = z.infer<typeof createAnnonceSchema>;
export type UpdateAnnonceInput = z.infer<typeof updateAnnonceSchema>;
export type AnnonceIdParams = z.infer<typeof annonceIdSchema>;
export type CategoryParams = z.infer<typeof categoryParamsSchema>;
export type SearchAnnoncesInput = z.infer<typeof searchAnnoncesSchema>;
export type AddImagesInput = z.infer<typeof addImagesSchema>;
//# sourceMappingURL=annonces.d.ts.map