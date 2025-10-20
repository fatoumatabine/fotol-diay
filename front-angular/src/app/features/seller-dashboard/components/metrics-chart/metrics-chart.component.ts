import { Component, Input, OnInit, ElementRef, ViewChild, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface DashboardMetrics {
  vues: number;
  contacts: number;
  favoris: number;
  performance: Array<{
    date: string;
    vues: number;
    contacts: number;
    ventes: number;
  }>;
}

@Component({
  selector: 'app-metrics-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative h-full">
      <canvas #chartCanvas [width]="width" [height]="height"></canvas>
      <div *ngIf="!metrics || !metrics.performance || metrics.performance.length === 0"
           class="absolute inset-0 flex items-center justify-center text-gray-400">
        <div class="text-center">
          <svg class="mx-auto h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <p class="mt-2 text-sm">Aucune donnée disponible</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    canvas {
      max-width: 100%;
      height: auto;
    }
  `]
})
export class MetricsChartComponent implements AfterViewInit, OnChanges {
  @Input() metrics: DashboardMetrics | null = null;
  @Input() type: 'line' | 'bar' = 'line';
  @Input() title: string = '';
  @Input() width: number = 400;
  @Input() height: number = 200;

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit(): void {
    this.drawChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['metrics'] || changes['type']) {
      setTimeout(() => this.drawChart(), 0);
    }
  }

  private drawChart(): void {
    const canvas = this.chartCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Nettoyer le canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!this.metrics || !this.metrics.performance || this.metrics.performance.length === 0) {
      return;
    }

    const chartData = this.metrics.performance;

    if (this.type === 'line') {
      this.drawLineChart(ctx, canvas.width, canvas.height, chartData);
    } else if (this.type === 'bar') {
      this.drawBarChart(ctx, canvas.width, canvas.height, chartData);
    }
  }

  private drawLineChart(ctx: CanvasRenderingContext2D, width: number, height: number, data: any[]): void {
    const padding = 40;
    const chartWidth = width - (padding * 2);
    const chartHeight = height - (padding * 2);

    // Trouver les valeurs max
    const maxViews = Math.max(...data.map(d => d.views || 0));
    const maxContacts = Math.max(...data.map(d => d.contacts || 0));
    const maxValue = Math.max(maxViews, maxContacts);

    // Tracer les axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;

    // Axe X
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Axe Y
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.stroke();

    // Tracer les lignes de données
    this.drawDataLine(ctx, data, 'views', maxValue, padding, chartWidth, chartHeight, height, '#3b82f6', 'Vues');
    this.drawDataLine(ctx, data, 'contacts', maxValue, padding, chartWidth, chartHeight, height, '#10b981', 'Contacts');

    // Ajouter les étiquettes
    this.addLabels(ctx, data, padding, width, height);
  }

  private drawDataLine(
    ctx: CanvasRenderingContext2D,
    data: any[],
    field: string,
    maxValue: number,
    padding: number,
    chartWidth: number,
    chartHeight: number,
    height: number,
    color: string,
    label: string
  ): void {
    if (data.length === 0) return;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();

    const stepX = chartWidth / (data.length - 1);

    data.forEach((point, index) => {
      const x = padding + (index * stepX);
      const y = height - padding - ((point[field] || 0) / maxValue * chartHeight);

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Ajouter les points
    ctx.fillStyle = color;
    data.forEach((point, index) => {
      const x = padding + (index * stepX);
      const y = height - padding - ((point[field] || 0) / maxValue * chartHeight);

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
  }

  private addLabels(ctx: CanvasRenderingContext2D, data: any[], padding: number, width: number, height: number): void {
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px Arial';

    // Étiquettes Y
    for (let i = 0; i <= 5; i++) {
      const y = height - padding - (i * (height - padding * 2) / 5);
      const value = Math.round((i * 25) / 5);
      ctx.fillText(value.toString(), 10, y + 4);
    }

    // Étiquettes X
    const stepX = (width - padding * 2) / (data.length - 1);
    data.forEach((point, index) => {
      const x = padding + (index * stepX);
      const date = new Date(point.date);
      const label = date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
      ctx.fillText(label, x - 20, height - 10);
    });
  }

  private drawBarChart(ctx: CanvasRenderingContext2D, width: number, height: number, data: any[]): void {
    const padding = 40;
    const chartWidth = width - (padding * 2);
    const chartHeight = height - (padding * 2);

    // Trouver les valeurs max
    const maxValue = Math.max(...data.map(d => Math.max(d.views || 0, d.contacts || 0, d.ventes || 0)));

    // Tracer les axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;

    // Axe X
    ctx.beginPath();
    ctx.moveTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Axe Y
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.stroke();

    if (data.length === 0) return;

    const barWidth = chartWidth / (data.length * 3); // 3 barres par point de données
    const groupWidth = chartWidth / data.length;

    data.forEach((point, index) => {
      const groupX = padding + (index * groupWidth);

      // Barre pour les vues
      const viewsHeight = (point.views || 0) / maxValue * chartHeight;
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(groupX, height - padding - viewsHeight, barWidth, viewsHeight);

      // Barre pour les contacts
      const contactsHeight = (point.contacts || 0) / maxValue * chartHeight;
      ctx.fillStyle = '#10b981';
      ctx.fillRect(groupX + barWidth, height - padding - contactsHeight, barWidth, contactsHeight);

      // Barre pour les ventes
      const ventesHeight = (point.ventes || 0) / maxValue * chartHeight;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(groupX + (barWidth * 2), height - padding - ventesHeight, barWidth, ventesHeight);
    });

    // Ajouter les étiquettes
    this.addLabels(ctx, data, padding, width, height);
  }
}