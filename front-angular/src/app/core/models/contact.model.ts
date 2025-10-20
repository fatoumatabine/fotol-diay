export interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;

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
}

export interface CreateContactRequest {
  annonceId: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  data: {
    contact: Contact;
  };
  message?: string;
}