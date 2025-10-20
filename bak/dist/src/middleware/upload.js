"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteImage = exports.handleUploadError = exports.uploadMultipleImages = exports.uploadSingleImage = void 0;
const errorHandler_1 = require("./errorHandler");
const logger_1 = require("@/config/logger");
const cloudinary_1 = require("cloudinary");
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const multer_1 = __importDefault(require("multer"));
// Configuration de Cloudinary
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
// Configuration du stockage Cloudinary
const storage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary_1.v2,
    params: {
        folder: 'fotol_diayye',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }],
    },
});
// Configuration de Multer avec stockage Cloudinary
const uploadConfig = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880'), // 5MB par défaut
    },
    fileFilter: (req, file, cb) => {
        const allowedMimes = (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp').split(',');
        if (!allowedMimes.includes(file.mimetype)) {
            const error = new errorHandler_1.ValidationError(`Type de fichier invalide. Types autorisés : ${allowedMimes.join(', ')}`);
            logger_1.logger.warn('Type de fichier invalide:', {
                mimetype: file.mimetype,
                originalname: file.originalname,
                allowedTypes: allowedMimes,
            });
            return cb(error);
        }
        cb(null, true);
    },
});
// Middleware pour upload une seule image
exports.uploadSingleImage = uploadConfig.single('image');
// Middleware pour upload multiple images (max 5)
exports.uploadMultipleImages = uploadConfig.array('images', 5);
// Gestionnaire d'erreurs Multer
const handleUploadError = (error, req, res, next) => {
    if (error instanceof multer_1.default.MulterError) {
        logger_1.logger.error('Erreur Multer:', error);
        return res.status(400).json({
            success: false,
            message: 'Erreur lors de l\'upload du fichier',
            error: error.message,
        });
    }
    if (error instanceof errorHandler_1.ValidationError) {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }
    logger_1.logger.error('Erreur inattendue lors de l\'upload:', error);
    next(error);
};
exports.handleUploadError = handleUploadError;
// Fonction pour supprimer une image de Cloudinary
const deleteImage = async (publicId) => {
    try {
        await cloudinary_1.v2.uploader.destroy(publicId);
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la suppression de l\'image:', error);
        throw new Error('Erreur lors de la suppression de l\'image');
    }
};
exports.deleteImage = deleteImage;
