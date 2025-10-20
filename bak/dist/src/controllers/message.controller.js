"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageController = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
class MessageController {
    /**
     * Récupérer toutes les conversations de l'utilisateur
     */
    static async getConversations(req, res) {
        try {
            const userId = req.user.userId;
            const conversations = await prisma.conversation.findMany({
                where: {
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId }
                    ],
                    isActive: true
                },
                include: {
                    annonce: {
                        select: {
                            id: true,
                            title: true,
                            price: true,
                            images: {
                                where: { isMain: true },
                                select: { url: true },
                                take: 1
                            }
                        }
                    },
                    buyer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    },
                    seller: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    },
                    messages: {
                        orderBy: { createdAt: 'desc' },
                        take: 1,
                        select: {
                            content: true,
                            createdAt: true,
                            senderId: true
                        }
                    }
                },
                orderBy: { updatedAt: 'desc' }
            });
            // Transformer les données pour le frontend
            const formattedConversations = conversations.map(conv => {
                const isBuyer = conv.buyerId === userId;
                const participant = isBuyer ? conv.seller : conv.buyer;
                const unreadCount = isBuyer ? conv.unreadCountBuyer : conv.unreadCountSeller;
                return {
                    id: conv.id,
                    annonceId: conv.annonceId,
                    annonceTitle: conv.annonce.title,
                    annonceImage: conv.annonce.images[0]?.url,
                    participantName: `${participant.firstName} ${participant.lastName}`,
                    participantAvatar: participant.avatar,
                    lastMessage: conv.messages[0]?.content || '',
                    lastMessageDate: conv.messages[0]?.createdAt || conv.updatedAt,
                    unreadCount,
                    isActive: conv.isActive
                };
            });
            res.json({
                success: true,
                data: formattedConversations
            });
        }
        catch (error) {
            console.error('Erreur lors de la récupération des conversations:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des conversations'
            });
        }
    }
    /**
     * Récupérer les messages d'une conversation
     */
    static async getMessages(req, res) {
        try {
            const { conversationId } = req.params;
            const userId = req.user.userId;
            // Vérifier que l'utilisateur fait partie de la conversation
            const conversation = await prisma.conversation.findFirst({
                where: {
                    id: conversationId,
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId }
                    ]
                }
            });
            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    message: 'Conversation non trouvée'
                });
            }
            const messages = await prisma.message.findMany({
                where: { conversationId },
                include: {
                    sender: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    }
                },
                orderBy: { createdAt: 'asc' }
            });
            // Marquer les messages comme lus si l'utilisateur n'est pas l'expéditeur
            await prisma.message.updateMany({
                where: {
                    conversationId,
                    senderId: { not: userId },
                    isRead: false
                },
                data: {
                    isRead: true,
                    readAt: new Date()
                }
            });
            // Mettre à jour le compteur de messages non lus
            const isBuyer = conversation.buyerId === userId;
            if (isBuyer) {
                await prisma.conversation.update({
                    where: { id: conversationId },
                    data: { unreadCountBuyer: 0 }
                });
            }
            else {
                await prisma.conversation.update({
                    where: { id: conversationId },
                    data: { unreadCountSeller: 0 }
                });
            }
            const formattedMessages = messages.map(msg => ({
                id: msg.id,
                conversationId: msg.conversationId,
                senderId: msg.senderId,
                senderName: `${msg.sender.firstName} ${msg.sender.lastName}`,
                content: msg.content,
                timestamp: msg.createdAt,
                isRead: msg.isRead,
                type: msg.type
            }));
            res.json({
                success: true,
                data: formattedMessages
            });
        }
        catch (error) {
            console.error('Erreur lors de la récupération des messages:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la récupération des messages'
            });
        }
    }
    /**
     * Envoyer un message
     */
    static async sendMessage(req, res) {
        try {
            const { conversationId } = req.params;
            const { content, type = 'text' } = req.body;
            const userId = req.user.userId;
            if (!content || content.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Le contenu du message est requis'
                });
            }
            // Vérifier que l'utilisateur fait partie de la conversation
            const conversation = await prisma.conversation.findFirst({
                where: {
                    id: conversationId,
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId }
                    ]
                }
            });
            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    message: 'Conversation non trouvée'
                });
            }
            // Créer le message
            const message = await prisma.message.create({
                data: {
                    conversationId,
                    senderId: userId,
                    content: content.trim(),
                    type
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    }
                }
            });
            // Mettre à jour la conversation
            await prisma.conversation.update({
                where: { id: conversationId },
                data: {
                    lastMessage: content.trim(),
                    lastMessageDate: new Date(),
                    updatedAt: new Date(),
                    // Incrémenter le compteur de l'autre participant
                    ...(conversation.buyerId === userId
                        ? { unreadCountSeller: { increment: 1 } }
                        : { unreadCountBuyer: { increment: 1 } })
                }
            });
            const formattedMessage = {
                id: message.id,
                conversationId: message.conversationId,
                senderId: message.senderId,
                senderName: `${message.sender.firstName} ${message.sender.lastName}`,
                content: message.content,
                timestamp: message.createdAt,
                isRead: message.isRead,
                type: message.type
            };
            res.status(201).json({
                success: true,
                data: formattedMessage
            });
        }
        catch (error) {
            console.error('Erreur lors de l\'envoi du message:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de l\'envoi du message'
            });
        }
    }
    /**
     * Créer une nouvelle conversation
     */
    static async createConversation(req, res) {
        try {
            const { annonceId, initialMessage } = req.body;
            const userId = req.user.userId;
            if (!annonceId || !initialMessage || initialMessage.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'L\'ID de l\'annonce et le message initial sont requis'
                });
            }
            // Vérifier que l'annonce existe
            const annonce = await prisma.annonce.findUnique({
                where: { id: annonceId },
                include: { user: true }
            });
            if (!annonce) {
                return res.status(404).json({
                    success: false,
                    message: 'Annonce non trouvée'
                });
            }
            // Vérifier que l'utilisateur n'est pas le vendeur de l'annonce
            if (annonce.userId === userId) {
                return res.status(400).json({
                    success: false,
                    message: 'Vous ne pouvez pas contacter votre propre annonce'
                });
            }
            // Vérifier si une conversation existe déjà
            const existingConversation = await prisma.conversation.findFirst({
                where: {
                    annonceId,
                    OR: [
                        { buyerId: userId, sellerId: annonce.userId },
                        { buyerId: annonce.userId, sellerId: userId }
                    ]
                }
            });
            if (existingConversation) {
                return res.status(400).json({
                    success: false,
                    message: 'Une conversation existe déjà pour cette annonce'
                });
            }
            // Créer la conversation
            const conversation = await prisma.conversation.create({
                data: {
                    annonceId,
                    buyerId: userId,
                    sellerId: annonce.userId,
                    lastMessage: initialMessage.trim(),
                    lastMessageDate: new Date()
                }
            });
            // Créer le premier message
            const message = await prisma.message.create({
                data: {
                    conversationId: conversation.id,
                    senderId: userId,
                    content: initialMessage.trim(),
                    type: 'text'
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            avatar: true
                        }
                    }
                }
            });
            // Incrémenter le compteur de messages non lus du vendeur
            await prisma.conversation.update({
                where: { id: conversation.id },
                data: { unreadCountSeller: 1 }
            });
            const formattedConversation = {
                id: conversation.id,
                annonceId: conversation.annonceId,
                annonceTitle: annonce.title,
                participantName: `${annonce.user.firstName} ${annonce.user.lastName}`,
                participantAvatar: annonce.user.avatar,
                lastMessage: message.content,
                lastMessageDate: message.createdAt,
                unreadCount: 0,
                isActive: conversation.isActive
            };
            res.status(201).json({
                success: true,
                data: formattedConversation
            });
        }
        catch (error) {
            console.error('Erreur lors de la création de la conversation:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors de la création de la conversation'
            });
        }
    }
    /**
     * Marquer les messages d'une conversation comme lus
     */
    static async markAsRead(req, res) {
        try {
            const { conversationId } = req.params;
            const userId = req.user.userId;
            // Vérifier que l'utilisateur fait partie de la conversation
            const conversation = await prisma.conversation.findFirst({
                where: {
                    id: conversationId,
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId }
                    ]
                }
            });
            if (!conversation) {
                return res.status(404).json({
                    success: false,
                    message: 'Conversation non trouvée'
                });
            }
            // Marquer les messages comme lus
            await prisma.message.updateMany({
                where: {
                    conversationId,
                    senderId: { not: userId },
                    isRead: false
                },
                data: {
                    isRead: true,
                    readAt: new Date()
                }
            });
            // Mettre à jour le compteur de messages non lus
            const isBuyer = conversation.buyerId === userId;
            if (isBuyer) {
                await prisma.conversation.update({
                    where: { id: conversationId },
                    data: { unreadCountBuyer: 0 }
                });
            }
            else {
                await prisma.conversation.update({
                    where: { id: conversationId },
                    data: { unreadCountSeller: 0 }
                });
            }
            res.json({
                success: true,
                message: 'Messages marqués comme lus'
            });
        }
        catch (error) {
            console.error('Erreur lors du marquage des messages:', error);
            res.status(500).json({
                success: false,
                message: 'Erreur lors du marquage des messages'
            });
        }
    }
}
exports.MessageController = MessageController;
