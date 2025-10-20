import { Request, Response } from 'express';
import { prisma } from '@/index';
import { logger } from '@/config/logger';

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    res.json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des catégories:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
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
  } catch (error) {
    logger.error('Erreur lors de la récupération de la catégorie:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};
