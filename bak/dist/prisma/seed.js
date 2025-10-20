"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database with complete data...');
    // Créer l'administrateur par défaut
    const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@fotoldiayye.com';
    const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin123456';
    const hashedPassword = await bcryptjs_1.default.hash(adminPassword, 12);
    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            email: adminEmail,
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'Fotol Diayye',
            role: 'ADMIN',
            isVerified: true,
        },
    });
    console.log('✅ Admin created:', admin.email);
    // Créer des catégories par défaut
    const categories = [
        { name: 'Électronique', description: 'Téléphones, ordinateurs, tablettes', icon: 'device' },
        { name: 'Véhicules', description: 'Voitures, motos, pièces détachées', icon: 'car' },
        { name: 'Immobilier', description: 'Appartements, maisons, terrains', icon: 'home' },
        { name: 'Mode & Beauté', description: 'Vêtements, chaussures, cosmétiques', icon: 'shirt' },
        { name: 'Maison & Jardin', description: 'Meubles, électroménager, décoration', icon: 'sofa' },
        { name: 'Emploi & Services', description: 'Offres d\'emploi et services', icon: 'briefcase' },
        { name: 'Sports & Loisirs', description: 'Articles de sport et loisirs', icon: 'ball' },
        { name: 'Animaux', description: 'Animaux domestiques et accessoires', icon: 'paw' },
    ];
    for (const category of categories) {
        await prisma.category.upsert({
            where: { name: category.name },
            update: {},
            create: category,
        });
    }
    console.log('✅ Categories created');
    // Créer plusieurs vendeurs
    const sellersData = [
        { email: 'vendeur1@test.com', firstName: 'Jean', lastName: 'Dupont', phone: '+221771234567' },
        { email: 'vendeur2@test.com', firstName: 'Marie', lastName: 'Martin', phone: '+221772345678' },
        { email: 'vendeur3@test.com', firstName: 'Pierre', lastName: 'Dubois', phone: '+221773456789' },
        { email: 'vendeur4@test.com', firstName: 'Sophie', lastName: 'Garcia', phone: '+221774567890' },
        { email: 'vendeur5@test.com', firstName: 'Ahmed', lastName: 'Diallo', phone: '+221775678901' },
    ];
    const sellers = [];
    for (const sellerData of sellersData) {
        const sellerPassword = await bcryptjs_1.default.hash('password123', 12);
        const seller = await prisma.user.upsert({
            where: { email: sellerData.email },
            update: {},
            create: {
                email: sellerData.email,
                password: sellerPassword,
                firstName: sellerData.firstName,
                lastName: sellerData.lastName,
                phone: sellerData.phone,
                role: 'SELLER',
                isVerified: true,
            },
        });
        sellers.push(seller);
    }
    console.log('✅ Sellers created:', sellers.length);
    // Créer des annonces complètes
    const allCategories = await prisma.category.findMany();
    const annoncesData = [
        // Électronique
        {
            title: 'iPhone 13 Pro Max 256GB',
            description: 'iPhone 13 Pro Max en excellent état, couleur bleu alpin. Acheté il y a 6 mois, toujours sous garantie. Livré avec boîte et accessoires d\'origine.',
            price: 450000,
            location: 'Dakar, Plateau',
            categoryName: 'Électronique',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&h=600&fit=crop'],
        },
        {
            title: 'MacBook Pro M1 16"',
            description: 'MacBook Pro 16 pouces avec puce M1, 16GB RAM, 512GB SSD. Parfait pour le développement et la création de contenu.',
            price: 850000,
            location: 'Dakar, Yoff',
            categoryName: 'Électronique',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=600&fit=crop'],
        },
        {
            title: 'Samsung Galaxy S22 Ultra',
            description: 'Samsung Galaxy S22 Ultra 512GB, couleur noire, avec S Pen. État neuf, sous garantie.',
            price: 400000,
            location: 'Thiès',
            categoryName: 'Électronique',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&h=600&fit=crop'],
        },
        // Véhicules
        {
            title: 'Toyota Corolla 2018',
            description: 'Toyota Corolla année 2018, kilométrage 85000km, moteur essence, boîte automatique. Très bien entretenue.',
            price: 2500000,
            location: 'Dakar, Parcelles Assainies',
            categoryName: 'Véhicules',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=600&fit=crop'],
        },
        {
            title: 'Honda CB 600 Hornet',
            description: 'Moto Honda CB 600 Hornet 2022, couleur rouge, 600cc, parfaite pour la ville et la route.',
            price: 1200000,
            location: 'Saint-Louis',
            categoryName: 'Véhicules',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&h=600&fit=crop'],
        },
        // Immobilier
        {
            title: 'Appartement F3 meublé à Mermoz',
            description: 'Bel appartement de 3 pièces meublé dans une résidence sécurisée à Mermoz. Climatisation, parking, ascenseur. Idéal pour jeune couple.',
            price: 300000,
            location: 'Dakar, Mermoz',
            categoryName: 'Immobilier',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop'],
        },
        {
            title: 'Terrain constructible à Keur Massar',
            description: 'Terrain de 500m² constructible à Keur Massar, titre foncier disponible, viabilisé.',
            price: 1500000,
            location: 'Keur Massar',
            categoryName: 'Immobilier',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&h=600&fit=crop'],
        },
        // Mode & Beauté
        {
            title: 'Robe de soirée taille 38',
            description: 'Robe de soirée noire en soie, taille 38, portée une seule fois. Parfaite pour une occasion spéciale.',
            price: 25000,
            location: 'Dakar, Plateau',
            categoryName: 'Mode & Beauté',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&h=600&fit=crop'],
        },
        {
            title: 'Palette de maquillage professionnelle',
            description: 'Palette de maquillage 24 couleurs, professionnelle, neuve. Idéale pour les maquilleuses.',
            price: 15000,
            location: 'Dakar, Medina',
            categoryName: 'Mode & Beauté',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=600&fit=crop'],
        },
        // Maison & Jardin
        {
            title: 'Canapé d\'angle 4 places',
            description: 'Canapé d\'angle en tissu beige, 4 places, très confortable. État impeccable.',
            price: 120000,
            location: 'Dakar, Ouakam',
            categoryName: 'Maison & Jardin',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=600&fit=crop'],
        },
        {
            title: 'Réfrigérateur Samsung 300L',
            description: 'Réfrigérateur Samsung double porte 300L, froid ventilé, économie d\'énergie. Garantie 2 ans.',
            price: 180000,
            location: 'Thiès',
            categoryName: 'Maison & Jardin',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://images.unsplash.com/photo-1584568694244-14e61257b8b5?w=800&h=600&fit=crop', 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop'],
        },
        // Emploi & Services
        {
            title: 'Développeur Web Full Stack',
            description: 'Offre d\'emploi: Développeur Web Full Stack expérimenté. Technologies: React, Node.js, PostgreSQL.',
            price: 0,
            location: 'Dakar',
            categoryName: 'Emploi & Services',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: [],
        },
        {
            title: 'Service de ménage à domicile',
            description: 'Service de ménage professionnel à domicile. Tarif horaire: 5000 FCFA. Zones: Dakar et environs.',
            price: 5000,
            location: 'Dakar',
            categoryName: 'Emploi & Services',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: [],
        },
        // Sports & Loisirs
        {
            title: 'Vélo de course Trek',
            description: 'Vélo de course Trek carbone, taille M, équipé groupe Shimano 105. Parfait état.',
            price: 250000,
            location: 'Dakar, Plateau',
            categoryName: 'Sports & Loisirs',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://example.com/velo1.jpg'],
        },
        {
            title: 'Raquette de tennis Wilson',
            description: 'Raquette de tennis Wilson Pro Staff, poids 340g, cordage neuf. Idéale pour joueur intermédiaire.',
            price: 35000,
            location: 'Saint-Louis',
            categoryName: 'Sports & Loisirs',
            status: 'PUBLISHED',
            condition: 'USED',
            images: ['https://example.com/raquette1.jpg'],
        },
        // Animaux
        {
            title: 'Chaton persan 3 mois',
            description: 'Chaton persan mâle de 3 mois, vacciné, pedigree. Couleur gris.',
            price: 150000,
            location: 'Dakar, Yoff',
            categoryName: 'Animaux',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://example.com/chat1.jpg', 'https://example.com/chat2.jpg'],
        },
        {
            title: 'Chiens de race Berger Allemand',
            description: 'Portée de chiots Berger Allemand, 8 semaines, vaccinés. Parents champions.',
            price: 200000,
            location: 'Keur Massar',
            categoryName: 'Animaux',
            status: 'PUBLISHED',
            condition: 'NEW',
            images: ['https://example.com/chien1.jpg'],
        },
    ];
    const annonces = [];
    for (let i = 0; i < annoncesData.length; i++) {
        const annonceData = annoncesData[i];
        const category = allCategories.find(c => c.name === annonceData.categoryName);
        if (!category) {
            continue;
        }
        const seller = sellers[i % sellers.length]; // Rotate sellers
        const annonce = await prisma.annonce.create({
            data: {
                title: annonceData.title,
                description: annonceData.description,
                price: annonceData.price,
                location: annonceData.location,
                categoryId: category.id,
                userId: seller.id,
                status: annonceData.status,
                condition: annonceData.condition,
                isPromoted: i % 3 === 0, // Every 3rd annonce is promoted
            },
        });
        // Add images
        for (let j = 0; j < annonceData.images.length; j++) {
            await prisma.image.create({
                data: {
                    url: annonceData.images[j],
                    publicId: `mock_${annonce.id}_${j}`,
                    isMain: j === 0,
                    filename: `image_${j + 1}.jpg`,
                    originalName: `image_${j + 1}.jpg`,
                    mimetype: 'image/jpeg',
                    size: 1024000,
                    width: 800,
                    height: 600,
                    isPrimary: j === 0,
                    sortOrder: j,
                    annonceId: annonce.id,
                },
            });
        }
        annonces.push(annonce);
    }
    console.log('✅ Annonces created:', annonces.length);
    // Créer des paiements pour les annonces promues
    const promotedAnnonces = annonces.filter(a => a.isPromoted);
    for (const annonce of promotedAnnonces) {
        await prisma.payment.create({
            data: {
                amount: 5000, // Prix de promotion
                currency: 'XOF',
                status: 'COMPLETED',
                paymentMethod: 'WAVE',
                provider: 'wave',
                providerRef: `promo_${annonce.id}`,
                description: `Promotion de l'annonce: ${annonce.title}`,
                userId: annonce.userId,
                annonceId: annonce.id,
            },
        });
    }
    console.log('✅ Payments created for promoted annonces');
    // Créer des contacts pour certaines annonces
    const contactsData = [
        { name: 'Alice Johnson', email: 'alice@example.com', phone: '+221776543210', message: 'Bonjour, je suis intéressé par votre annonce. Pouvez-vous me donner plus de détails?' },
        { name: 'Bob Smith', email: 'bob@example.com', phone: '+221777654321', message: 'Le prix est-il négociable? Merci.' },
        { name: 'Claire Dupont', email: 'claire@example.com', phone: '+221778765432', message: 'Article toujours disponible?' },
    ];
    for (let i = 0; i < Math.min(contactsData.length, annonces.length); i++) {
        const contactData = contactsData[i];
        const annonce = annonces[i];
        await prisma.contact.create({
            data: {
                name: contactData.name,
                email: contactData.email,
                phone: contactData.phone,
                message: contactData.message,
                userId: annonce.userId,
                annonceId: annonce.id,
            },
        });
    }
    console.log('✅ Contacts created');
    // Créer des notifications
    const notificationsData = [
        { type: 'ANNONCE_VALIDATED', title: 'Annonce validée', message: 'Votre annonce a été validée et publiée.', userId: sellers[0].id },
        { type: 'PAYMENT_RECEIVED', title: 'Paiement reçu', message: 'Votre paiement pour la promotion a été reçu.', userId: sellers[1].id },
        { type: 'CONTACT_RECEIVED', title: 'Nouveau contact', message: 'Vous avez reçu un nouveau message concernant votre annonce.', userId: sellers[2].id },
    ];
    for (const notifData of notificationsData) {
        await prisma.notification.create({
            data: notifData,
        });
    }
    console.log('✅ Notifications created');
    // Configuration système par défaut
    const systemConfigs = [
        { key: 'MAX_ANNONCES_PER_USER', value: '50', description: 'Nombre maximum d\'annonces par vendeur' },
        { key: 'ANNONCE_EXPIRY_DAYS', value: '90', description: 'Durée de validité des annonces en jours' },
        { key: 'MODERATION_ENABLED', value: 'true', description: 'Modération activée pour les nouvelles annonces' },
        { key: 'PAYMENT_ENABLED', value: 'true', description: 'Paiements en ligne activés' },
        { key: 'SITE_NAME', value: 'Fotol Diayye', description: 'Nom du site' },
        { key: 'SUPPORT_EMAIL', value: 'support@fotoldiayye.com', description: 'Email de support' },
    ];
    for (const config of systemConfigs) {
        await prisma.systemConfig.upsert({
            where: { key: config.key },
            update: { value: config.value, description: config.description },
            create: config,
        });
    }
    console.log('✅ System configuration created');
    console.log('🎉 Database seeded with complete data successfully!');
}
main()
    .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
