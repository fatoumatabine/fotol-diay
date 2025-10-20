import { z } from 'zod';

// Schéma de validation pour l'inscription
export const registerSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),

  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one lowercase letter, one uppercase letter, and one number',
    ),

  firstName: z
    .string()
    .min(1, 'First name is required')
    .min(2, 'First name must be at least 2 characters long')
    .max(50, 'First name must not exceed 50 characters'),

  lastName: z
    .string()
    .min(1, 'Last name is required')
    .min(2, 'Last name must be at least 2 characters long')
    .max(50, 'Last name must not exceed 50 characters'),

  phone: z
    .string()
    .regex(
      /^(\+221|221)?[7-9]\d{7}$/,
      'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX',
    )
    .optional(),

  role: z.enum(['SELLER', 'ADMIN']).default('SELLER'),
});

// Schéma de validation pour la connexion
export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),

  password: z.string().min(1, 'Password is required'),
});

// Schéma de validation pour le refresh token
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// Schéma de validation pour la demande de réinitialisation de mot de passe
export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
});

// Schéma de validation pour la réinitialisation de mot de passe
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),

    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain at least one lowercase letter, one uppercase letter, and one number',
      ),

    confirmPassword: z.string().min(1, 'Password confirmation is required'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords don\'t match',
    path: ['confirmPassword'],
  });

// Schéma de validation pour la mise à jour du profil
export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters long')
    .max(50, 'First name must not exceed 50 characters')
    .optional(),

  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters long')
    .max(50, 'Last name must not exceed 50 characters')
    .optional(),

  phone: z
    .string()
    .regex(
      /^(\+221|221)?[7-9]\d{7}$/,
      'Invalid phone number format. Use format: +221XXXXXXXX or 221XXXXXXXX',
    )
    .optional(),

  avatar: z.string().url('Avatar must be a valid URL').optional(),
});

// Schéma de validation pour le changement de mot de passe
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),

    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters long')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'New password must contain at least one lowercase letter, one uppercase letter, and one number',
      ),

    confirmPassword: z.string().min(1, 'Password confirmation is required'),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Passwords don\'t match',
    path: ['confirmPassword'],
  })
  .refine(data => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

// Types inférés des schémas
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
