import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  autoClose: boolean;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications$ = new BehaviorSubject<Notification[]>([]);

  constructor() {}

  /**
   * Ajouter une notification
   */
  addNotification(notification: Omit<Notification, 'id' | 'timestamp'>): string {
    const id = this.generateId();
    const newNotification: Notification = {
      id,
      timestamp: new Date(),
      duration: 5000,
      ...notification
    };

    const currentNotifications = this.notifications$.value;
    this.notifications$.next([...currentNotifications, newNotification]);

    // Fermeture automatique
    if (newNotification.autoClose && newNotification.duration) {
      setTimeout(() => {
        this.removeNotification(id);
      }, newNotification.duration);
    }

    return id;
  }

  /**
   * Notification de succès
   */
  showSuccess(title: string, message: string): string {
    return this.addNotification({
      type: 'success',
      title,
      message,
      autoClose: true,
      duration: 3000
    });
  }

  /**
   * Notification d'erreur
   */
  showError(title: string, message: string): string {
    return this.addNotification({
      type: 'error',
      title,
      message,
      autoClose: false
    });
  }

  /**
   * Notification d'avertissement
   */
  showWarning(title: string, message: string): string {
    return this.addNotification({
      type: 'warning',
      title,
      message,
      autoClose: true,
      duration: 4000
    });
  }

  /**
   * Notification d'information
   */
  showInfo(title: string, message: string): string {
    return this.addNotification({
      type: 'info',
      title,
      message,
      autoClose: true,
      duration: 4000
    });
  }

  /**
   * Alias pour showInfo (pour compatibilité)
   */
  notify(type: 'success' | 'error' | 'warning' | 'info', title: string, message?: string): string {
    const msg = message || title;
    switch (type) {
      case 'success':
        return this.showSuccess(title, msg);
      case 'error':
        return this.showError(title, msg);
      case 'warning':
        return this.showWarning(title, msg);
      case 'info':
        return this.showInfo(title, msg);
      default:
        return this.showInfo(title, msg);
    }
  }

  /**
   * Supprimer une notification
   */
  removeNotification(id: string): void {
    const currentNotifications = this.notifications$.value;
    this.notifications$.next(currentNotifications.filter(n => n.id !== id));
  }

  /**
   * Vider toutes les notifications
   */
  clearAll(): void {
    this.notifications$.next([]);
  }

  /**
   * Observer les notifications
   */
  getNotifications$(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  /**
   * Générer un ID unique
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}