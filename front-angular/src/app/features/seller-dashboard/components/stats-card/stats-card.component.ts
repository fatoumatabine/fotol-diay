import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200 stats-card hover:shadow-lg transition-all duration-200">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <div [class]="getIconContainerClass()" class="rounded-lg p-3">
            <svg [class]="getIconSize()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="getIconPath()"></path>
            </svg>
          </div>
        </div>
        <div class="ml-5 w-0 flex-1">
          <dl>
            <dt class="text-sm font-medium text-gray-500 truncate">
              {{ title }}
            </dt>
            <dd class="text-2xl font-bold text-gray-900">
              <span *ngIf="isCurrency; else normalValue">{{ value | currency:'XOF':'symbol':'1.0-0' }}</span>
              <ng-template #normalValue>{{ value | number:'1.0-0' }}</ng-template>
            </dd>
            <dd *ngIf="description" class="text-xs text-gray-400 mt-1">
              {{ description }}
            </dd>
          </dl>
        </div>
      </div>
      <div *ngIf="showProgress" class="mt-4">
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div [class]="getProgressClass()" [style.width.%]="getProgressValue()"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .icon-green { @apply bg-green-100 text-green-600; }
    .icon-blue { @apply bg-blue-100 text-blue-600; }
    .icon-yellow { @apply bg-yellow-100 text-yellow-600; }
    .icon-red { @apply bg-red-100 text-red-600; }
    .icon-purple { @apply bg-purple-100 text-purple-600; }

    .progress-green { @apply bg-green-500; }
    .progress-blue { @apply bg-blue-500; }
    .progress-yellow { @apply bg-yellow-500; }
    .progress-red { @apply bg-red-500; }
  `]
})
export class StatsCardComponent {
  @Input() title: string = '';
  @Input() value: number = 0;
  @Input() icon: string = '';
  @Input() color: string = 'blue';
  @Input() description: string = '';
  @Input() isCurrency: boolean = false;
  @Input() showProgress: boolean = false;
  @Input() progressValue: number = 0;

  getIconContainerClass(): string {
    return `icon-${this.color}`;
  }

  getIconSize(): string {
    return 'w-6 h-6';
  }

  getIconPath(): string {
    const icons: { [key: string]: string } = {
      'shopping-bag': 'M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z',
      'eye': 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
      'dollar-sign': 'M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
      'chart-line': 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      'check-circle': 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      'clock': 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      'shopping-cart': 'M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19M7 13l-1.1-5M7 13v8a2 2 0 002 2h10a2 2 0 002-2v-3'
    };
    return icons[this.icon] || icons['chart-line'];
  }

  getProgressClass(): string {
    return `progress-${this.color}`;
  }

  getProgressValue(): number {
    return Math.min(this.progressValue, 100);
  }
}