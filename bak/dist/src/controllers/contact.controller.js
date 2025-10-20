"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteContact = exports.getContactById = exports.getContacts = exports.createContact = void 0;
const index_1 = require("@/index");
const logger_1 = require("@/config/logger");
const createContact = async (req, res) => {
    try {
        const { annonceId } = req.params;
        const { name, email, phone, message } = req.body;
        // Vérifier que l'annonce existe et est publiée
        const annonce = await index_1.prisma.annonce.findUnique({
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
        const contact = await index_1.prisma.contact.create({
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
        await index_1.prisma.annonce.update({
            where: { id: annonceId },
            data: { contactCount: { increment: 1 } },
        });
        logger_1.logger.info(`Nouveau contact créé pour l'annonce: ${annonce.title}`);
        res.status(201).json({
            success: true,
            data: { contact },
            message: 'Message envoyé avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la création du contact:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.createContact = createContact;
const getContacts = async (req, res) => {
    try {
        const { page = 1, limit = 10, annonceId } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        const where = {};
        if (annonceId) {
            where.annonceId = annonceId;
        }
        const contacts = await index_1.prisma.contact.findMany({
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
        const total = await index_1.prisma.contact.count({ where });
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
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération des contacts:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getContacts = getContacts;
const getContactById = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await index_1.prisma.contact.findUnique({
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
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la récupération du contact:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.getContactById = getContactById;
const deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await index_1.prisma.contact.findUnique({
            where: { id },
            select: { id: true, annonceId: true },
        });
        if (!contact) {
            return res.status(404).json({
                success: false,
                error: { message: 'Contact non trouvé' },
            });
        }
        await index_1.prisma.contact.delete({
            where: { id },
        });
        // Décrémenter le compteur de contacts de l'annonce
        await index_1.prisma.annonce.update({
            where: { id: contact.annonceId },
            data: { contactCount: { decrement: 1 } },
        });
        logger_1.logger.info(`Contact supprimé: ${id}`);
        res.json({
            success: true,
            message: 'Contact supprimé avec succès',
        });
    }
    catch (error) {
        logger_1.logger.error('Erreur lors de la suppression du contact:', error);
        res.status(500).json({
            success: false,
            error: { message: 'Erreur serveur interne' },
        });
    }
};
exports.deleteContact = deleteContact;
