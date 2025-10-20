export interface Notification {
  id: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'NEW_ANNONCE' | 'ANNONCE_APPROVED' | 'ANNONCE_REJECTED' | 'PAYMENT_RECEIVED' | 'CONTACT_RECEIVED';
  title: string;
  message: string;
  data?: string;

  // Destinataire
  userId?: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };

  // Status
  isRead: boolean;
  sentAt?: Date;

  createdAt: Date;
}

export interface NotificationResponse {
  success: boolean;
  data: {
    notifications: Notification[];
    pagination?: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface MarkNotificationReadRequest {
  notificationId: string;
}