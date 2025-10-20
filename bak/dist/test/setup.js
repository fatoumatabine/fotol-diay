"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = require("dotenv");
// Charger les variables d'environnement pour les tests
(0, dotenv_1.config)({ path: '.env' });
// Configuration spécifique pour les tests
process.env.NODE_ENV = 'test';
process.env.PORT = '4000';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.DATABASE_URL = process.env.DATABASE_URL?.replace('fotol_diayye', 'fotol_diayye_test');
