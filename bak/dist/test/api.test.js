"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = require("../src/app");
const index_1 = require("../src/index");
describe('Test de l\'API', () => {
    let authToken;
    let userId;
    let annonceId;
    // Nettoyer la base de données avant les tests
    beforeAll(async () => {
        await index_1.prisma.image.deleteMany();
        await index_1.prisma.annonce.deleteMany();
        await index_1.prisma.user.deleteMany();
    });
    // Test d'inscription
    describe('Auth', () => {
        it('devrait créer un nouvel utilisateur', async () => {
            const res = await (0, supertest_1.default)(app_1.app)
                .post('/api/auth/register')
                .send({
                email: 'test@example.com',
                password: 'Test123!',
                firstName: 'Test',
                lastName: 'User'
            });
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.user.email).toBe('test@example.com');
            userId = res.body.data.user.id;
        });
        it('devrait connecter l\'utilisateur', async () => {
            const res = await (0, supertest_1.default)(app_1.app)
                .post('/api/auth/login')
                .send({
                email: 'test@example.com',
                password: 'Test123!'
            });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.token).toBeDefined();
            authToken = res.body.data.token;
        });
    });
    // Test des annonces
    describe('Annonces', () => {
        it('devrait créer une nouvelle annonce avec image', async () => {
            const res = await (0, supertest_1.default)(app_1.app)
                .post('/api/annonces')
                .set('Authorization', `Bearer ${authToken}`)
                .field('title', 'Test Annonce')
                .field('description', 'Description test')
                .field('price', '1000')
                .field('category', 'ELECTRONICS')
                .field('condition', 'NEW')
                .field('location', 'Dakar')
                .attach('image', 'test/fixtures/test-image.jpg');
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.title).toBe('Test Annonce');
            expect(res.body.data.images).toHaveLength(1);
            annonceId = res.body.data.id;
        });
        it('devrait récupérer toutes les annonces', async () => {
            const res = await (0, supertest_1.default)(app_1.app)
                .get('/api/annonces');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
        });
        it('devrait récupérer une annonce par son ID', async () => {
            const res = await (0, supertest_1.default)(app_1.app)
                .get(`/api/annonces/${annonceId}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe(annonceId);
        });
        it('devrait mettre à jour une annonce', async () => {
            const res = await (0, supertest_1.default)(app_1.app)
                .put(`/api/annonces/${annonceId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .field('title', 'Annonce Modifiée')
                .field('price', '1500');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.title).toBe('Annonce Modifiée');
            expect(res.body.data.price).toBe(1500);
        });
    });
    // Nettoyage après les tests
    afterAll(async () => {
        await index_1.prisma.image.deleteMany();
        await index_1.prisma.annonce.deleteMany();
        await index_1.prisma.user.deleteMany();
        await index_1.prisma.$disconnect();
    });
});
