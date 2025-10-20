export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  paymentMethod: string;

  // Informations du prestataire
  provider: 'wave' | 'orange_money' | 'paytech' | 'stripe';
  providerRef?: string;

  // Métadonnées
  description?: string;
  metadata?: string;

  // Relations
  userId: string;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  annonceId: string;
  annonce: {
    id: string;
    title: string;
    price: number;
  };

  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePaymentRequest {
  annonceId: string;
  amount: number;
  paymentMethod: string;
  provider: 'wave' | 'orange_money' | 'paytech' | 'stripe';
  description?: string;
}

export interface PaymentResponse {
  success: boolean;
  data: {
    payment: Payment;
    paymentUrl?: string;
    providerRef?: string;
  };
}