import { Router } from 'express';
import { MessageController } from '../controllers/message.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Routes pour les conversations
router.get('/conversations', MessageController.getConversations);
router.post('/conversations', MessageController.createConversation);

// Routes pour les messages dans une conversation
router.get('/conversations/:conversationId/messages', MessageController.getMessages);
router.post('/conversations/:conversationId/messages', MessageController.sendMessage);

// Marquer les messages comme lus
router.patch('/conversations/:conversationId/read', MessageController.markAsRead);

export default router;