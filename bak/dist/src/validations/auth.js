"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.changePasswordSchema = exports.updateProfileSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// Schéma de validation pour l'inscription
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().min(1, 'Email is required').email('Invalid email format'),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters long')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    firstName: zod_1.z
        .string()
        .min(1, 'First name is required')
        .min(2, 'First name must be at least 2 characters long')
        .max(50, 'First name must not exceed 50 characters'),
    lastName: zod_1.z
        .string()
        .min(1, 'Last name is required')
        .min(2, 'Last name must be at least 2 characters long')
        .max(50, 'Last name must not exceed 50 characters'),
    phone: zod_1.z
        .string()
        .regex(/^(\+221|221)?[7-9]\d{7}$/, 'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX')
        .optional(),
    role: zod_1.z.enum(['SELLER', 'ADMIN']).default('SELLER'),
});
// Schéma de validation pour la connexion
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().min(1, 'Email is required').email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
// Schéma de validation pour le refresh token
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
// Schéma de validation pour la demande de réinitialisation de mot de passe
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().min(1, 'Email is required').email('Invalid email format'),
});
// Schéma de validation pour la réinitialisation de mot de passe
exports.resetPasswordSchema = zod_1.z
    .object({
    token: zod_1.z.string().min(1, 'Reset token is required'),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters long')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    confirmPassword: zod_1.z.string().min(1, 'Password confirmation is required'),
})
    .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords don\'t match',
    path: ['confirmPassword'],
});
// Schéma de validation pour la mise à jour du profil
exports.updateProfileSchema = zod_1.z.object({
    firstName: zod_1.z
        .string()
        .min(2, 'First name must be at least 2 characters long')
        .max(50, 'First name must not exceed 50 characters')
        .optional(),
    lastName: zod_1.z
        .string()
        .min(2, 'Last name must be at least 2 characters long')
        .max(50, 'Last name must not exceed 50 characters')
        .optional(),
    phone: zod_1.z
        .string()
        .regex(/^(\+221|221)?[7-9]\d{7}$/, 'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX')
        .optional(),
    avatar: zod_1.z.string().url('Avatar must be a valid URL').optional(),
});
// Schéma de validation pour le changement de mot de passe
exports.changePasswordSchema = zod_1.z
    .object({
    currentPassword: zod_1.z.string().min(1, 'Current password is required'),
    newPassword: zod_1.z
        .string()
        .min(8, 'New password must be at least 8 characters long')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'New password must contain at least one lowercase letter, one uppercase letter, and one number'),
    confirmPassword: zod_1.z.string().min(1, 'Password confirmation is required'),
})
    .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Passwords don\'t match',
    path: ['confirmPassword'],
})
    .refine(data => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
});
