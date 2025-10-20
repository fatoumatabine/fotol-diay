"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const message_controller_1 = require("../controllers/message.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Toutes les routes nécessitent une authentification
router.use(auth_1.authenticate);
// Routes pour les conversations
router.get('/conversations', message_controller_1.MessageController.getConversations);
router.post('/conversations', message_controller_1.MessageController.createConversation);
// Routes pour les messages dans une conversation
router.get('/conversations/:conversationId/messages', message_controller_1.MessageController.getMessages);
router.post('/conversations/:conversationId/messages', message_controller_1.MessageController.sendMessage);
// Marquer les messages comme lus
router.patch('/conversations/:conversationId/read', message_controller_1.MessageController.markAsRead);
exports.default = router;
