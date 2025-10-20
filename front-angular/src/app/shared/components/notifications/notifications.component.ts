import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 space-y-2">
      <div
        *ngFor="let notification of notifications; trackBy: trackById"
        class="max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 transform transition-all duration-300 ease-in-out"
        [class]="'notification-' + notification.type"
        [class.notification-enter]="notification.show"
        [class.notification-leave]="!notification.show">

        <div class="p-4">
          <div class="flex items-start">
            <div class="flex-shrink-0">
              <div [class]="getIconClass(notification.type)">
                <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 20 20">
                  <!-- Icône de succès -->
                  <path *ngIf="notification.type === 'success'" fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>

                  <!-- Icône d'erreur -->
                  <path *ngIf="notification.type === 'error'" fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>

                  <!-- Icône d'avertissement -->
                  <path *ngIf="notification.type === 'warning'" fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>

                  <!-- Icône d'information -->
                  <path *ngIf="notification.type === 'info'" fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
                </svg>
              </div>
            </div>

            <div class="ml-3 w-0 flex-1">
              <p class="text-sm font-medium text-gray-900">
                {{ notification.title }}
              </p>
              <p class="mt-1 text-sm text-gray-500">
                {{ notification.message }}
              </p>
            </div>

            <div class="ml-4 flex-shrink-0 flex">
              <button
                (click)="removeNotification(notification.id)"
                class="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                <span class="sr-only">Fermer</span>
                <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notification-success {
      @apply border-green-200 bg-green-50;
    }

    .notification-error {
      @apply border-red-200 bg-red-50;
    }

    .notification-warning {
      @apply border-yellow-200 bg-yellow-50;
    }

    .notification-info {
      @apply border-blue-200 bg-blue-50;
    }

    .notification-enter {
      @apply opacity-100 translate-y-0;
    }

    .notification-leave {
      @apply opacity-0 translate-y-2;
    }

    /* Icônes stylisées */
    .icon-success {
      @apply text-green-400;
    }

    .icon-error {
      @apply text-red-400;
    }

    .icon-warning {
      @apply text-yellow-400;
    }

    .icon-info {
      @apply text-blue-400;
    }
  `]
})
export class NotificationsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  notifications: (Notification & { show: boolean })[] = [];

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.getNotifications$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        // Animation d'entrée pour les nouvelles notifications
        const newNotifications = notifications.map(notification => ({
          ...notification,
          show: true
        }));

        this.notifications = newNotifications;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  removeNotification(id: string): void {
    // Animation de sortie
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.show = false;

      // Supprimer après l'animation
      setTimeout(() => {
        this.notificationService.removeNotification(id);
      }, 300);
    }
  }

  trackById(index: number, item: Notification): string {
    return item.id;
  }

  getIconClass(type: string): string {
    return `icon-${type}`;
  }
}