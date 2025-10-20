import { Request, Response } from 'express';
import { prisma } from '@/index';
import { logger } from '@/config/logger';

export const createContact = async (req: Request, res: Response) => {
  try {
    const { annonceId } = req.params;
    const { name, email, phone, message } = req.body;

    // Vérifier que l'annonce existe et est publiée
    const annonce = await prisma.annonce.findUnique({
      where: { id: annonceId },
      select: { id: true, title: true, status: true },
    });

    if (!annonce) {
      return res.status(404).json({
        success: false,
        error: { message: 'Annonce non trouvée' },
      });
    }

    if (annonce.status !== 'PUBLISHED') {
      return res.status(400).json({
        success: false,
        error: { message: 'Impossible de contacter le vendeur pour cette annonce' },
      });
    }

    // Créer le contact
    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        phone,
        message,
        annonceId,
        userId: annonce.id, // Utiliser l'ID de l'annonce comme userId temporairement
      },
    });

    // Incrémenter le compteur de contacts de l'annonce
    await prisma.annonce.update({
      where: { id: annonceId },
      data: { contactCount: { increment: 1 } },
    });

    logger.info(`Nouveau contact créé pour l'annonce: ${annonce.title}`);

    res.status(201).json({
      success: true,
      data: { contact },
      message: 'Message envoyé avec succès',
    });
  } catch (error) {
    logger.error('Erreur lors de la création du contact:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getContacts = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, annonceId } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (annonceId) {
      where.annonceId = annonceId as string;
    }

    const contacts = await prisma.contact.findMany({
      where,
      include: {
        annonce: {
          select: {
            id: true,
            title: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limitNum,
    });

    const total = await prisma.contact.count({ where });

    res.json({
      success: true,
      data: {
        contacts,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des contacts:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const getContactById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        annonce: {
          select: {
            id: true,
            title: true,
            price: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: { message: 'Contact non trouvé' },
      });
    }

    res.json({
      success: true,
      data: { contact },
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du contact:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};

export const deleteContact = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const contact = await prisma.contact.findUnique({
      where: { id },
      select: { id: true, annonceId: true },
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        error: { message: 'Contact non trouvé' },
      });
    }

    await prisma.contact.delete({
      where: { id },
    });

    // Décrémenter le compteur de contacts de l'annonce
    await prisma.annonce.update({
      where: { id: contact.annonceId },
      data: { contactCount: { decrement: 1 } },
    });

    logger.info(`Contact supprimé: ${id}`);

    res.json({
      success: true,
      message: 'Contact supprimé avec succès',
    });
  } catch (error) {
    logger.error('Erreur lors de la suppression du contact:', error);
    res.status(500).json({
      success: false,
      error: { message: 'Erreur serveur interne' },
    });
  }
};
