import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

interface ReportData {
  period: string;
  totalAnnonces: number;
  publishedAnnonces: number;
  rejectedAnnonces: number;
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  totalRevenue: number;
  averagePrice: number;
  topCategories: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  dailyStats: Array<{
    date: string;
    annonces: number;
    users: number;
    revenue: number;
  }>;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Modern Admin Reports with Sidebar -->
    <div class="flex h-screen bg-gray-100">
      <!-- Sidebar -->
      <div class="w-64 bg-white shadow-lg">
        <div class="flex items-center justify-center h-16 bg-gradient-to-r from-blue-600 to-purple-600">
          <h1 class="text-xl font-bold text-white">Fotol Diayye Admin</h1>
        </div>

        <nav class="mt-8">
          <div class="px-4">
            <a routerLink="/admin/dashboard" class="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z"/>
              </svg>
              <span class="font-medium">Dashboard</span>
            </a>
          </div>

          <div class="mt-8">
            <div class="px-4 mb-2">
              <p class="text-xs font-semibold text-gray-600 uppercase tracking-wider">Gestion</p>
            </div>

            <a routerLink="/admin/annonces" class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              <span class="font-medium">Annonces</span>
              <span class="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">{{ reportData.totalAnnonces - reportData.publishedAnnonces - reportData.rejectedAnnonces }}</span>
            </a>

            <a routerLink="/admin/users" class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
              </svg>
              <span class="font-medium">Utilisateurs</span>
            </a>

            <a routerLink="/admin/categories" class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
              </svg>
              <span class="font-medium">Catégories</span>
            </a>

            <a routerLink="/admin/reports" class="flex items-center px-6 py-3 text-gray-700 bg-gray-200 rounded-lg">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              <span class="font-medium">Rapports</span>
            </a>
          </div>

          <div class="mt-8">
            <div class="px-4 mb-2">
              <p class="text-xs font-semibold text-gray-600 uppercase tracking-wider">Système</p>
            </div>

            <a href="#" class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-1.756.426-2.924-.213-3.35-1.742a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              <span class="font-medium">Paramètres</span>
            </a>
          </div>
        </nav>
      </div>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Top Bar -->
        <header class="bg-white shadow-sm border-b border-gray-200">
          <div class="flex items-center justify-between px-6 py-4">
            <div>
              <h2 class="text-2xl font-bold text-gray-900">Rapports & Statistiques</h2>
              <p class="text-gray-600">Analysez les performances de votre plateforme</p>
            </div>
            <div class="flex items-center space-x-4">
              <div class="flex items-center space-x-2">
                <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span class="text-sm text-gray-600">Système opérationnel</span>
              </div>
              <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <span class="text-sm font-medium text-white">A</span>
              </div>
            </div>
          </div>
        </header>

        <!-- Content -->
        <main class="flex-1 overflow-y-auto p-6">
        <!-- Période de rapport -->
        <div class="bg-white rounded-lg shadow mb-6">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Période du rapport</h2>
          </div>
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Période</label>
                <select [(ngModel)]="selectedPeriod" (change)="generateReport()"
                        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                  <option value="7d">7 derniers jours</option>
                  <option value="30d">30 derniers jours</option>
                  <option value="90d">90 derniers jours</option>
                  <option value="1y">Cette année</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Date de début</label>
                <input type="date" [(ngModel)]="startDate" (change)="generateReport()"
                       class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Date de fin</label>
                <input type="date" [(ngModel)]="endDate" (change)="generateReport()"
                       class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              </div>
            </div>
          </div>
        </div>

        <!-- Métriques principales -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600 mb-1">Total Annonces</p>
                <p class="text-3xl font-bold text-blue-600">{{ reportData.totalAnnonces }}</p>
                <p class="text-sm text-green-600 mt-1">+15% vs période précédente</p>
              </div>
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600 mb-1">Utilisateurs Actifs</p>
                <p class="text-3xl font-bold text-green-600">{{ reportData.activeUsers }}</p>
                <p class="text-sm text-green-600 mt-1">+8% vs période précédente</p>
              </div>
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600 mb-1">Revenus</p>
                <p class="text-3xl font-bold text-purple-600">{{ reportData.totalRevenue | number }}</p>
                <p class="text-sm text-purple-600 mt-1">FCFA</p>
              </div>
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                </svg>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600 mb-1">Prix Moyen</p>
                <p class="text-3xl font-bold text-orange-600">{{ reportData.averagePrice | number }}</p>
                <p class="text-sm text-orange-600 mt-1">FCFA</p>
              </div>
              <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- Graphiques et analyses -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Top Catégories -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Top Catégories</h3>
            <div class="space-y-4">
              <div *ngFor="let category of reportData.topCategories" class="flex items-center justify-between">
                <div class="flex items-center">
                  <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span class="text-sm font-medium text-blue-600">{{ category.name.charAt(0) }}</span>
                  </div>
                  <span class="font-medium text-gray-900">{{ category.name }}</span>
                </div>
                <div class="flex items-center space-x-2">
                  <span class="text-sm text-gray-600">{{ category.count }}</span>
                  <div class="w-16 bg-gray-200 rounded-full h-2">
                    <div class="bg-blue-600 h-2 rounded-full" [style.width.%]="category.percentage"></div>
                  </div>
                  <span class="text-sm font-medium text-gray-900">{{ category.percentage }}%</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Évolution quotidienne -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Évolution Quotidienne</h3>
            <div class="space-y-3">
              <div *ngFor="let day of reportData.dailyStats.slice(-7)" class="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p class="font-medium text-gray-900">{{ day.date | date:'dd/MM' }}</p>
                  <p class="text-sm text-gray-600">{{ day.annonces }} annonces, {{ day.users }} utilisateurs</p>
                </div>
                <div class="text-right">
                  <p class="font-medium text-green-600">{{ day.revenue | number }} FCFA</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Statistiques détaillées -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Répartition des annonces -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Répartition des Annonces</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Publiées</span>
                <span class="text-sm font-bold text-green-600">{{ reportData.publishedAnnonces }}</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-green-600 h-2 rounded-full" [style.width.%]="(reportData.publishedAnnonces / reportData.totalAnnonces) * 100"></div>
              </div>

              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Rejetées</span>
                <span class="text-sm font-bold text-red-600">{{ reportData.rejectedAnnonces }}</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-red-600 h-2 rounded-full" [style.width.%]="(reportData.rejectedAnnonces / reportData.totalAnnonces) * 100"></div>
              </div>
            </div>
          </div>

          <!-- Statistiques utilisateurs -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Utilisateurs</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Total inscrits</span>
                <span class="text-sm font-bold text-blue-600">{{ reportData.totalUsers }}</span>
              </div>

              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Actifs</span>
                <span class="text-sm font-bold text-green-600">{{ reportData.activeUsers }}</span>
              </div>

              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-600">Nouveaux</span>
                <span class="text-sm font-bold text-purple-600">{{ reportData.newUsers }}</span>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
            <div class="space-y-3">
              <button (click)="exportReport()"
                      class="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center font-medium">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                Exporter le rapport
              </button>

              <button (click)="generatePDF()"
                      class="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center font-medium">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                Générer PDF
              </button>

              <button (click)="sendReport()"
                      class="w-full bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center font-medium">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
                Envoyer par email
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ReportsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  selectedPeriod = '30d';
  startDate = '';
  endDate = '';

  reportData: ReportData = {
    period: '30d',
    totalAnnonces: 0,
    publishedAnnonces: 0,
    rejectedAnnonces: 0,
    totalUsers: 0,
    activeUsers: 0,
    newUsers: 0,
    totalRevenue: 0,
    averagePrice: 0,
    topCategories: [],
    dailyStats: []
  };

  constructor() {}

  ngOnInit(): void {
    this.setDefaultDates();
    this.generateReport();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setDefaultDates(): void {
    const endDate = new Date();
    const startDate = new Date();

    switch (this.selectedPeriod) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
    }

    this.startDate = startDate.toISOString().split('T')[0];
    this.endDate = endDate.toISOString().split('T')[0];
  }

  generateReport(): void {
    // Simulation des données de rapport
    this.reportData = {
      period: this.selectedPeriod,
      totalAnnonces: 145,
      publishedAnnonces: 132,
      rejectedAnnonces: 13,
      totalUsers: 568,
      activeUsers: 423,
      newUsers: 45,
      totalRevenue: 1250000,
      averagePrice: 85000,
      topCategories: [
        { name: 'Électronique', count: 45, percentage: 31 },
        { name: 'Véhicules', count: 32, percentage: 22 },
        { name: 'Immobilier', count: 28, percentage: 19 },
        { name: 'Mode', count: 25, percentage: 17 },
        { name: 'Maison', count: 15, percentage: 11 }
      ],
      dailyStats: [
        { date: '2024-01-15', annonces: 12, users: 8, revenue: 95000 },
        { date: '2024-01-16', annonces: 15, users: 12, revenue: 120000 },
        { date: '2024-01-17', annonces: 8, users: 5, revenue: 65000 },
        { date: '2024-01-18', annonces: 22, users: 18, revenue: 185000 },
        { date: '2024-01-19', annonces: 18, users: 14, revenue: 145000 },
        { date: '2024-01-20', annonces: 25, users: 20, revenue: 210000 },
        { date: '2024-01-21', annonces: 20, users: 16, revenue: 175000 }
      ]
    };
  }

  exportReport(): void {
    // Simulation d'export
    alert('Rapport exporté avec succès !');
  }

  generatePDF(): void {
    // Simulation de génération PDF
    alert('Rapport PDF généré avec succès !');
  }

  sendReport(): void {
    // Simulation d'envoi par email
    alert('Rapport envoyé par email avec succès !');
  }
}