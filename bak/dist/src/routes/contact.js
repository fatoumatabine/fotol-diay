"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const contact_controller_1 = require("@/controllers/contact.controller");
const auth_1 = require("@/middleware/auth");
const validation_1 = require("@/middleware/validation");
const contact_1 = require("@/validations/contact");
const router = (0, express_1.Router)();
// Route publique pour créer un contact
router.post('/:annonceId', (0, validation_1.validateRequest)(contact_1.createContactSchema), contact_controller_1.createContact);
// Routes protégées pour l'admin
router.use(auth_1.authenticateToken);
// router.get('/', getContacts);
// router.get('/:id', getContactById);
// router.delete('/:id', deleteContact);
exports.default = router;
