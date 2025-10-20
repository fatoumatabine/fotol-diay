"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategoryById = exports.getAllCategories = void 0;
const index_1 = require("@/index");
const logger_1 = require("@/config/logger");
const getAllCategories = async (req, res) => {
    try {
        const categories = await index_1.prisma.category.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
        });
        res.json({
            success: true,
            data: { categories },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des catégories:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getAllCategories = getAllCategories;
const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await index_1.prisma.category.findUnique({
            where: { id },
        });
        if (!category) {
            return res.status(404).json({
                success: false,
                error: { message: 'Catégorie non trouvée' },
            });
        }
        res.json({
            success: true,
            data: { category },
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération de la catégorie:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getCategoryById = getCategoryById;
