export interface Annonce {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  status: 'ACTIVE' | 'PENDING' | 'SOLD' | 'EXPIRED' | 'PUBLISHED' | 'REJECTED';
  condition: 'NEW' | 'USED' | 'REFURBISHED';

  // Localisation
  location?: string;
  latitude?: number;
  longitude?: number;

  // Options
  isNegotiable: boolean;
  isDelivery: boolean;
  deliveryPrice?: number;

  // Métadonnées
  views: number;
  contactCount: number;
  isPromoted: boolean;
  promotedUntil?: Date;

  // Relations
  userId: string;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatar?: string;
  };
  categoryId: string;
  category: Category;
  images: Image[];

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Image {
  id: string;
  url: string;
  publicId: string;
  isMain: boolean;
  filename?: string;
  originalName?: string;
  mimetype?: string;
  size?: number;
  width?: number;
  height?: number;
  isPrimary: boolean;
  sortOrder: number;
  annonceId: string;
  createdAt: Date;
}

export interface CreateAnnonceRequest {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  condition?: 'NEW' | 'USED' | 'REFURBISHED';
  isNegotiable?: boolean;
  isDelivery?: boolean;
  deliveryPrice?: number;
  images?: File[];
}

export interface UpdateAnnonceRequest {
  title?: string;
  description?: string;
  price?: number;
  location?: string;
  latitude?: number;
  longitude?: number;
  condition?: 'NEW' | 'USED' | 'REFURBISHED';
  isNegotiable?: boolean;
  isDelivery?: boolean;
  deliveryPrice?: number;
  status?: 'ACTIVE' | 'PENDING' | 'SOLD' | 'EXPIRED' | 'PUBLISHED' | 'REJECTED';
}

export interface AnnoncesResponse {
  success: boolean;
  data: {
    annonces: Annonce[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface SearchFilters {
  q?: string;
  category?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}