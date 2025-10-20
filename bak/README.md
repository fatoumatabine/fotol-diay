# Fotol Diayye - Backend

[![Node.js Version](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8+-orange.svg)](https://www.mysql.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5+-lightgrey.svg)](https://www.prisma.io/)

Backend complet pour la plateforme **Fotol Diayye**, une plateforme de petites annonces inspirée d'Expat-Dakar.

## 🚀 Fonctionnalités

- **API REST complète** avec Express.js et TypeScript
- **Authentification JWT** avec gestion des rôles (vendeur/admin)
- **Base de données MySQL** avec Prisma ORM
- **Validation des données** avec Zod
- **Upload d'images** avec compression et redimensionnement
- **Paiements intégrés** (Wave, Orange Money, Paytech, Stripe)
- **Notifications email**
- **Modération des annonces**
- **Recherche et filtres avancés**
- **Gestion des rôles et permissions**
- **Logging et monitoring**
- **Tests unitaires et d'intégration**
- **Documentation API automatique**

## 📋 Prérequis

- Node.js 18+
- MySQL 8+
- Redis (optionnel, pour le cache)

## 🛠️ Installation

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd fotol-diayye-backend
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer l'environnement**
   ```bash
   cp .env.example .env
   # Éditer le fichier .env avec vos configurations
   ```

4. **Configurer la base de données**
   ```bash
   # Générer le client Prisma
   npm run db:generate

   # Appliquer les migrations
   npm run db:migrate

   # (Optionnel) Ouvrir Prisma Studio
   npm run db:studio
   ```

5. **Démarrer le serveur**
   ```bash
   # Développement
   npm run dev

   # Production
   npm run build
   npm start
   ```

## 📁 Structure du projet

```
src/
├── config/           # Configuration (database, email, etc.)
├── controllers/      # Contrôleurs API
├── middleware/       # Middlewares personnalisés
├── models/          # Modèles de données (Prisma)
├── repositories/    # Couche d'accès aux données
├── routes/          # Définition des routes
├── services/        # Logique métier
├── types/           # Types TypeScript
├── utils/           # Utilitaires
├── validations/     # Schémas de validation Zod
└── index.ts         # Point d'entrée
```

## 🔧 Configuration

### Variables d'environnement

Voir le fichier `.env.example` pour toutes les variables disponibles.

### Base de données

Le projet utilise **Prisma** avec **MySQL**. Les schémas sont définis dans `prisma/schema.prisma`.

### Authentification

- JWT pour l'authentification stateless
- Bcrypt pour le hashage des mots de passe
- Gestion des rôles (vendeur/admin)

## 📚 API Documentation

Une fois le serveur démarré, la documentation Swagger est disponible à l'adresse :
```
http://localhost:3000/api-docs
```

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Tests en mode watch
npm run test:watch

# Coverage
npm run test:coverage
```

## 🚀 Endpoints principaux

### Authentification
- `POST /api/auth/register` - Inscription vendeur
- `POST /api/auth/login` - Connexion
- `POST /api/auth/refresh` - Rafraîchir le token

### Annonces
- `GET /api/annonces` - Liste publique des annonces
- `GET /api/annonces/:id` - Détail d'une annonce
- `POST /api/annonces` - Créer une annonce (vendeur)
- `PUT /api/annonces/:id` - Modifier une annonce (vendeur)
- `DELETE /api/annonces/:id` - Supprimer une annonce (vendeur)

### Administration
- `GET /api/admin/annonces` - Liste des annonces (admin)
- `POST /api/admin/annonces/:id/validate` - Valider une annonce (admin)
- `POST /api/admin/annonces/:id/reject` - Refuser une annonce (admin)

### Paiements
- `POST /api/annonces/:id/payment` - Initier un paiement
- `POST /api/webhooks/payment` - Webhook de paiement

## 🔒 Sécurité

- **CORS** configuré
- **Rate limiting** pour prévenir les attaques
- **Helmet** pour sécuriser les headers HTTP
- **Validation** de toutes les entrées avec Zod
- **Sanitization** des fichiers uploadés
- **Logs de sécurité** pour l'audit

## 📧 Notifications

Le système envoie automatiquement des emails pour :
- Confirmation d'inscription
- Validation d'annonce
- Confirmation de paiement
- Notifications administrateur

## 🚢 Déploiement

### Avec Docker

```bash
docker build -t fotol-diayye-backend .
docker run -p 3000:3000 --env-file .env fotol-diayye-backend
```

### Variables d'environnement de production

Assurez-vous de définir :
- `NODE_ENV=production`
- `DATABASE_URL` avec les vraies credentials
- `JWT_SECRET` sécurisé
- Tous les secrets de paiement

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 License

Ce projet est sous licence MIT - voir le fichier `LICENSE` pour plus de détails.

## 🆘 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Contacter l'équipe technique

---

**Fotol Diayye** - La plateforme de petites annonces de confiance 🇸🇳