"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.passwordSchema = exports.emailSchema = exports.phoneSchema = exports.dateRangeSchema = exports.sortSchema = exports.paginationSchema = exports.cuidSchema = exports.uuidSchema = exports.categoryParamsValidator = exports.annonceIdValidator = exports.systemConfigSchema = exports.adminAnnoncesListSchema = exports.statsQuerySchema = exports.manageUserSchema = exports.categoryParamsSchemaAdmin = exports.updateCategorySchemaAdmin = exports.createCategorySchemaAdmin = exports.updateAnnonceStatusSchema = exports.updateUserStatusSchema = exports.validateAnnonceSchema = void 0;
// Export validation schemas with explicit names to avoid conflicts
__exportStar(require("./auth"), exports);
__exportStar(require("./annonces"), exports);
__exportStar(require("./payments"), exports);
__exportStar(require("./contact"), exports);
var admin_1 = require("./admin");
Object.defineProperty(exports, "validateAnnonceSchema", { enumerable: true, get: function () { return admin_1.validateAnnonceSchema; } });
Object.defineProperty(exports, "updateUserStatusSchema", { enumerable: true, get: function () { return admin_1.updateUserStatusSchema; } });
Object.defineProperty(exports, "updateAnnonceStatusSchema", { enumerable: true, get: function () { return admin_1.updateAnnonceStatusSchema; } });
Object.defineProperty(exports, "createCategorySchemaAdmin", { enumerable: true, get: function () { return admin_1.createCategorySchema; } });
Object.defineProperty(exports, "updateCategorySchemaAdmin", { enumerable: true, get: function () { return admin_1.updateCategorySchema; } });
Object.defineProperty(exports, "categoryParamsSchemaAdmin", { enumerable: true, get: function () { return admin_1.categoryParamsSchema; } });
Object.defineProperty(exports, "manageUserSchema", { enumerable: true, get: function () { return admin_1.manageUserSchema; } });
Object.defineProperty(exports, "statsQuerySchema", { enumerable: true, get: function () { return admin_1.statsQuerySchema; } });
Object.defineProperty(exports, "adminAnnoncesListSchema", { enumerable: true, get: function () { return admin_1.adminAnnoncesListSchema; } });
Object.defineProperty(exports, "systemConfigSchema", { enumerable: true, get: function () { return admin_1.systemConfigSchema; } });
// Re-export common schemas with different names if needed
var annonces_1 = require("./annonces");
Object.defineProperty(exports, "annonceIdValidator", { enumerable: true, get: function () { return annonces_1.annonceIdSchema; } });
var annonces_2 = require("./annonces");
Object.defineProperty(exports, "categoryParamsValidator", { enumerable: true, get: function () { return annonces_2.categoryParamsSchema; } });
// Common validation schemas
const zod_1 = require("zod");
// UUID/CUID validation
exports.uuidSchema = zod_1.z.string().uuid('Invalid UUID format');
exports.cuidSchema = zod_1.z.string().cuid('Invalid CUID format');
// Pagination schema
exports.paginationSchema = zod_1.z.object({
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
});
// Sort schema
exports.sortSchema = zod_1.z.object({
    sortBy: zod_1.z.string().default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
// Date range schema
exports.dateRangeSchema = zod_1.z
    .object({
    startDate: zod_1.z.string().datetime('Invalid start date format').optional(),
    endDate: zod_1.z.string().datetime('Invalid end date format').optional(),
})
    .refine(data => {
    if (data.startDate && data.endDate && new Date(data.startDate) > new Date(data.endDate)) {
        return false;
    }
    return true;
}, {
    message: 'Start date must be before end date',
    path: ['startDate'],
});
// Phone number validation (Senegal)
exports.phoneSchema = zod_1.z
    .string()
    .regex(/^(\+221|221)?[7-9]\d{7}$/, 'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX');
// Email validation
exports.emailSchema = zod_1.z.string().email('Invalid email format');
// Password validation
exports.passwordSchema = zod_1.z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number');
