"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteImage = exports.upload = void 0;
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
        folder: 'fotol_diayye', // Dossier dans Cloudinary
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'], // Formats autorisés
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }], // Redimensionnement des images
    },
});
// Middleware Multer avec stockage Cloudinary
exports.upload = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // Limite à 5MB
    },
});
// Fonction pour supprimer une image
const deleteImage = async (publicId) => {
    try {
        const result = await cloudinary_1.v2.uploader.destroy(publicId);
        return result;
    }
    catch (error) {
        throw new Error(`Erreur lors de la suppression de l'image: ${error.message}`);
    }
};
exports.deleteImage = deleteImage;
exports.default = cloudinary_1.v2;
