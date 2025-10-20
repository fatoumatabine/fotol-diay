const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkData() {
  try {
    console.log('🔍 Vérification des données dans la base...');

    // Compter les utilisateurs
    const userCount = await prisma.user.count();
    console.log(`👥 Utilisateurs: ${userCount}`);

    // Compter les catégories
    const categoryCount = await prisma.category.count();
    console.log(`📂 Catégories: ${categoryCount}`);

    // Compter les annonces
    const annonceCount = await prisma.annonce.count();
    console.log(`📢 Annonces: ${annonceCount}`);

    // Compter les annonces publiées
    const publishedAnnonceCount = await prisma.annonce.count({
      where: { status: 'PUBLISHED' }
    });
    console.log(`✅ Annonces publiées: ${publishedAnnonceCount}`);

    // Compter les images
    const imageCount = await prisma.image.count();
    console.log(`🖼️ Images: ${imageCount}`);

    // Lister quelques annonces récentes
    const recentAnnonces = await prisma.annonce.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        user: {
          select: { firstName: true, lastName: true, email: true }
        },
        images: {
          take: 1,
          orderBy: { sortOrder: 'asc' }
        }
      }
    });

    console.log('\n📋 Dernières annonces:');
    recentAnnonces.forEach((annonce, index) => {
      console.log(`${index + 1}. ${annonce.title}`);
      console.log(`   Prix: ${annonce.price} ${annonce.currency}`);
      console.log(`   Catégorie: ${annonce.category.name}`);
      console.log(`   Vendeur: ${annonce.user.firstName} ${annonce.user.lastName}`);
      console.log(`   Images: ${annonce.images.length}`);
      console.log(`   Statut: ${annonce.status}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();