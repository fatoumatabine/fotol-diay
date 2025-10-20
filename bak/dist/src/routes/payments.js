"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const payment_controller_1 = require("@/controllers/payment.controller");
const auth_1 = require("@/middleware/auth");
const validation_1 = require("@/middleware/validation");
const payments_1 = require("@/validations/payments");
const router = (0, express_1.Router)();
// Routes publiques
router.get('/methods', payment_controller_1.getPaymentMethods);
router.post('/webhook', payment_controller_1.handlePaymentWebhook);
// Routes protégées
router.use(auth_1.authenticateToken);
router.post('/', (0, validation_1.validateRequest)(payments_1.createPaymentSchema), payment_controller_1.createPayment);
router.get('/:id', payment_controller_1.getPaymentById);
router.get('/user/my-payments', payment_controller_1.getPaymentsByUser);
exports.default = router;
