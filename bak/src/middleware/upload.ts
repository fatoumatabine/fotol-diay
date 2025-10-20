import { Request, Response, NextFunction } from 'express';
import { ValidationError } from './errorHandler';
import { logger } from '@/config/logger';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

// Configuration de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configuration du stockage Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'fotol_diayye',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
  } as any,
});

// Configuration de Multer avec stockage Cloudinary
const uploadConfig = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880'), // 5MB par défaut
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedMimes = (
      process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp'
    ).split(',');

    if (!allowedMimes.includes(file.mimetype)) {
      const error = new ValidationError(
        `Type de fichier invalide. Types autorisés : ${allowedMimes.join(', ')}`,
      );
      logger.warn('Type de fichier invalide:', {
        mimetype: file.mimetype,
        originalname: file.originalname,
        allowedTypes: allowedMimes,
      });
      return cb(error as any);
    }
    cb(null, true);
  },
});

// Middleware pour upload une seule image
export const uploadSingleImage = uploadConfig.single('image');

// Middleware pour upload multiple images (max 5)
export const uploadMultipleImages = uploadConfig.array('images', 5);

// Interface pour les fichiers Cloudinary
export interface CloudinaryFile extends Express.Multer.File {
  path: string;
  filename: string;
  public_id: string;
}

// Gestionnaire d'erreurs Multer
export const handleUploadError = (error: any, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof multer.MulterError) {
    logger.error('Erreur Multer:', error);
    return res.status(400).json({
      success: false,
      message: 'Erreur lors de l\'upload du fichier',
      error: error.message,
    });
  }

  if (error instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  logger.error('Erreur inattendue lors de l\'upload:', error);
  next(error);
};

// Fonction pour supprimer une image de Cloudinary
export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    logger.error('Erreur lors de la suppression de l\'image:', error);
    throw new Error('Erreur lors de la suppression de l\'image');
  }
};
