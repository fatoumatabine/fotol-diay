import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Observable, forkJoin, BehaviorSubject, Subject, of } from 'rxjs';
import { AnnonceService } from '../../core/services/annonce.service';
import { AuthService } from '../../core/services/auth.service';
import { CameraService, CameraResult } from '../../core/services/camera.service';
import { DashboardService, DashboardStats, DashboardMetrics, RecentActivity } from '../../core/services/dashboard.service';
import { AnnonceManagementService, Annonce, CreateAnnonceRequest } from '../../core/services/annonce-management.service';
import { MessageService, Conversation } from '../../core/services/message.service';
import { NotificationService } from '../../core/services/notification.service';
import { MockAuthService } from '../../core/services/mock-auth.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { ErrorMessageComponent } from '../../shared/components/error-message/error-message.component';
import { NotificationsComponent } from '../../shared/components/notifications/notifications.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { MetricsChartComponent } from './components/metrics-chart/metrics-chart.component';
import { CreateAnnonceComponent } from '../annonces/pages/create-annonce/create-annonce.component';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { takeUntil, debounceTime, distinctUntilChanged, catchError, finalize, tap } from 'rxjs/operators';

type AnnonceStatus = 'ACTIVE' | 'PENDING' | 'SOLD' | 'EXPIRED' | 'DRAFT' | 'REJECTED';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    LoaderComponent,
    ErrorMessageComponent,
    NotificationsComponent,
    StatsCardComponent,
    MetricsChartComponent,
    CreateAnnonceComponent,
    CurrencyPipe,
    DatePipe
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-notifications></app-notifications>

    <div class="min-h-screen bg-[#176B87] flex font-sans">
      <div class="w-54 bg-[#176B87] shadow-xl fixed md:relative h-screen flex flex-col">
        <div class="flex flex-col h-full">
          <div class="flex items-center h-16 px-4 bg-black border-b border-gray-800">
            <div class="w-8 h-8 bg-blue-500 flex items-center justify-center mr-3 rounded-full">
              <span class="text-white font-bold text-sm">{{ currentUserInitials }}</span>
            </div>
            <div class="flex flex-col">
              <h2 class="text-lg font-bold text-white">{{ currentUserName }}</h2>
              <p class="text-xs text-white">Vendeur</p>
            </div>
          </div>

          <nav class="flex-1 px-2 py-4 space-y-1">
            <a href="javascript:void(0)" [class.active]="activeTab === 'overview'"
               (click)="onOverviewClick()"
               class="flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200"
               [class.bg-[#077A7D]="activeTab === 'overview'"
               [class.text-red-500]="activeTab === 'overview'"
               [class.text-white]="activeTab !== 'overview'"
               [class.hover:bg-gray-700]="activeTab !== 'overview'">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3"></path>
              </svg>
              Dashboard
            </a>

            <a href="javascript:void(0)" [class.active]="activeTab === 'annonces'"
               (click)="onAnnoncesClick()"
               class="flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200 relative"
               [class.bg-gray-800]="activeTab === 'annonces'"
               [class.text-blue-500]="activeTab === 'annonces'"
               [class.text-white]="activeTab !== 'annonces'"
               [class.hover:bg-gray-700]="activeTab !== 'annonces'">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
              </svg>
              Mes Annonces
              <span class="ml-auto px-2 py-0.5 text-xs font-semibold rounded-full bg-white text-gray-900">
                  {{ annonces.length }}
              </span>
            </a>

            <a href="javascript:void(0)" [class.active]="activeTab === 'analytics'"
               (click)="onAnalyticsClick()"
               class="flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200 relative"
               [class.bg-[#64CCC5]="activeTab === 'analytics'"
               [class.text-blue-500]="activeTab === 'analytics'"
               [class.text-white]="activeTab !== 'analytics'"
               [class.hover:bg-gray-700]="activeTab !== 'analytics'">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 8v8m-4-2v4m-4-6v6m6-11v.01M12 3v.01M8 3v.01m-2.83 2.83a9 9 0 0113.435 0"></path>
              </svg>
              Chart
              <span class="ml-auto px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-500 text-white">
                  2
              </span>
            </a>

            <a href="javascript:void(0)" [class.active]="activeTab === 'create'"
               (click)="onCreateAnnonceClick()"
               class="flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200"
               [class.bg-gray-800]="activeTab === 'create'"
               [class.text-blue-500]="activeTab === 'create'"
               [class.text-white]="activeTab !== 'create'"
               [class.hover:bg-gray-700]="activeTab !== 'create'">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
              Form
            </a>

             <a href="javascript:void(0)" [class.active]="activeTab === 'messages'"
               (click)="onMessagesClick()"
               class="flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200 relative"
               [class.bg-gray-800]="activeTab === 'messages'"
               [class.text-blue-500]="activeTab === 'messages'"
               [class.text-white]="activeTab !== 'messages'"
               [class.hover:bg-gray-700]="activeTab !== 'messages'">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
              </svg>
              Email
            </a>

            <a href="javascript:void(0)" [class.active]="activeTab === 'settings'"
               (click)="onSettingsClick()"
               class="flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors duration-200 relative"
               [class.bg-gray-800]="activeTab === 'settings'"
               [class.text-blue-500]="activeTab === 'settings'"
               [class.text-white]="activeTab !== 'settings'"
               [class.hover:bg-gray-700]="activeTab !== 'settings'">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
              </svg>
              Setting
            </a>

          </nav>

          <div class="px-2 py-4 border-t border-gray-800">
            <button (click)="logout()"
                    class="flex items-center w-full px-4 py-3 text-sm font-medium text-white rounded-md hover:bg-gray-800 transition-all duration-200">
              <svg class="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
              </svg>
              <span>SIGN OUT</span>
            </button>
          </div>
        </div>
      </div>

      <div class="flex-1 flex flex-col overflow-hidden">
        <header class="bg-white shadow-sm border-b border-gray-200">
          <div class="px-6 py-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2 text-gray-500">
                 <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3"></path>
                </svg>
                <span class="font-medium text-gray-700">{{ getPageTitle() }}</span>
              </div>

              <div class="flex items-center space-x-3 w-1/3 max-w-md">
                 <div class="relative w-full">
                    <svg class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    <input type="text" placeholder="Search"
                           class="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-green-500 transition-shadow">
                </div>
              </div>

              <div class="flex items-center space-x-3">
              

                <button (click)="refreshDashboard()"
                        [disabled]="showRefreshIndicator"
                        class="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50">
                  <svg class="-ml-1 mr-2 h-5 w-5" [class.animate-spin]="showRefreshIndicator" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                  </svg>
                  {{ showRefreshIndicator ? 'Chargement...' : 'Rafraîchir' }}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main class="flex-1 overflow-y-auto p-6 bg-gray-100">
          <div *ngIf="isLoading" class="flex justify-center items-center h-64">
            <div class="text-center">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p class="text-gray-600 font-medium">Chargement des données...</p>
            </div>
          </div>

          <div *ngIf="!isLoading">
          <div *ngIf="activeTab === 'overview'" class="space-y-6">

         

            <!-- Cartes de statistiques principales -->
            <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
              <app-stats-card
                [title]="'Annonces Actives'"
                [value]="stats.annoncesActives"
                [icon]="'shopping-bag'"
                [color]="'blue'"
                [description]="'Annonces actuellement visibles'">
              </app-stats-card>

              <app-stats-card
                [title]="'Vues Totales'"
                [value]="stats.vuesTotales"
                [icon]="'eye'"
                [color]="'blue'"
                [description]="'Nombre total de vues'">
              </app-stats-card>

              <app-stats-card
                [title]="'Revenus'"
                [value]="stats.revenusTotal"
                [icon]="'dollar-sign'"
                [color]="'yellow'"
                [description]="'Revenus générés'"
                [isCurrency]="true">
              </app-stats-card>
            </div>

            <!-- Section métriques détaillées -->
            <div class="grid grid-cols-1 gap-6 md:grid-cols-3">

                <!-- Graphique des vues et contacts -->
                <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200 col-span-1">
                    <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Activité Récente</h3>
                    <div class="space-y-3">
                        <div *ngFor="let activity of recentActivity.slice(0, 3)" class="flex items-center space-x-3">
                            <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                          [attr.d]="activity.type === 'view' ? 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z' :
                                                   activity.type === 'contact' ? 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' :
                                                   'M12 6v6m0 0v6m0-6h6m-6 0H6'"></path>
                                </svg>
                            </div>
                            <div class="flex-1">
                                <p class="text-sm font-medium text-gray-900">{{ activity.title }}</p>
                                <p class="text-xs text-gray-500">{{ activity.description }}</p>
                            </div>
                        </div>
                        <div *ngIf="recentActivity.length === 0" class="text-center text-white py-4">
                            Aucune activité récente
                        </div>
                    </div>
                </div>

                <div class="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">

                    <!-- Statut des annonces -->
                    <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Statut des Annonces</h3>
                        <dl class="space-y-3 text-sm">
                          <div class="flex justify-between items-center">
                            <dt class="text-gray-600">Actives</dt>
                            <dd class="font-medium text-gray-900 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">{{ stats.annoncesActives }}</dd>
                          </div>
                          <div class="flex justify-between items-center">
                            <dt class="text-gray-600">En attente</dt>
                            <dd class="font-medium text-gray-900 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">{{ stats.annoncesEnAttente }}</dd>
                          </div>
                          <div class="flex justify-between items-center">
                            <dt class="text-gray-600">Vendue</dt>
                            <dd class="font-medium text-gray-900 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">{{ stats.annoncesVendues }}</dd>
                          </div>
                          <div class="flex justify-between items-center">
                            <dt class="text-gray-600">Total</dt>
                            <dd class="font-medium text-gray-900 bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">{{ stats.totalAnnonces }}</dd>
                          </div>
                        </dl>
                    </div>

                    <!-- Conversions par mois -->
                    <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                        <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Conversions par Mois</h3>
                        <div class="h-32">
                          <app-metrics-chart
                            *ngIf="metrics"
                            [metrics]="metrics"
                            [type]="'bar'"
                            [title]="'Conversions'">
                          </app-metrics-chart>
                          <div *ngIf="!metrics" class="h-full flex items-center justify-center text-white border border-dashed border-gray-300 rounded-md">
                            Chargement...
                          </div>
                        </div>
                    </div>

                </div>
            </div>

             <!-- Section paiements et messages -->
             <div class="grid grid-cols-1 gap-6 md:grid-cols-3">

                <!-- Taux de conversion -->
                <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Taux de Conversion</h3>
                    <div class="flex items-center space-x-6 h-32">
                        <div class="w-24 h-24 flex-shrink-0 rounded-full border-8 border-gray-200 flex items-center justify-center font-bold text-gray-900 text-xl"
                            [style.background]="'conic-gradient(#3b82f6 0% ' + (stats.tauxConversion * 100) + '%, #d1d5db ' + (stats.tauxConversion * 100) + '% 100%)'">
                            {{ (stats.tauxConversion * 100) | number:'1.0-0' }}%
                        </div>
                        <div>
                            <p class="text-sm text-gray-600">Taux de conversion des vues en contacts</p>
                            <p class="text-xs text-gray-500 mt-1">{{ stats.contactsTotal }} contacts sur {{ stats.vuesTotales }} vues</p>
                        </div>
                    </div>
                </div>

                <!-- Messages non lus -->
                <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Messages Non Lus</h3>
                    <div class="h-32 flex items-center justify-center">
                        <div class="text-center">
                            <p class="text-5xl font-extrabold text-red-500">{{ unreadMessageCount }}</p>
                            <p class="text-sm text-gray-600 mt-1">Nouveaux messages non lus</p>
                            <button (click)="onMessagesClick()"
                                    class="mt-3 text-sm text-blue-500 hover:text-blue-600 font-medium transition-colors">
                                Voir les messages
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Contacts totaux -->
                <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                    <h3 class="text-md font-semibold text-gray-800 mb-4 border-b pb-2">Contacts Totaux</h3>
                    <div class="h-32 flex items-center justify-center">
                        <div class="text-center">
                            <p class="text-5xl font-extrabold text-blue-500">{{ stats.contactsTotal }}</p>
                            <p class="text-sm text-gray-600 mt-1">Personnes intéressées</p>
                            <div class="mt-3 flex items-center justify-center space-x-2">
                                <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                                <span class="text-xs text-gray-500">Contacts actifs</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

          </div>

          <div *ngIf="activeTab === 'annonces'" class="space-y-6">
            <div class="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
              <div class="px-6 py-5 border-b border-gray-200 bg-gray-50">
                <div class="flex items-center justify-between">
                  <div>
                    <h3 class="text-xl font-bold text-gray-900">Mes Annonces</h3>
                    <p class="text-sm text-gray-600 mt-1">{{ annonces.length }} annonce{{ annonces.length > 1 ? 's' : '' }}</p>
                  </div>
                  <button (click)="navigateToCreateAnnonce()"
                          class="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200 text-sm font-medium">
                    <svg class="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                    </svg>
                    Nouvelle Annonce
                  </button>
                </div>
              </div>

              <div class="overflow-x-auto">
                <ng-container *ngIf="annonces.length > 0; else noAnnonces">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-100">
                      <tr>
                        <th class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Annonce</th>
                        <th class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Prix</th>
                        <th class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Statut</th>
                        <th class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Performance</th>
                        <th class="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Date</th>
                        <th class="px-6 py-3 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      <tr *ngFor="let annonce of annonces; let i = index" class="annonce-row group hover:bg-gray-50">
                        <td class="px-6 py-5 whitespace-nowrap">
                          <div class="flex items-center">
                            <div class="h-12 w-12 flex-shrink-0 rounded-md overflow-hidden shadow-sm border border-gray-200">
                              <img class="h-12 w-12 object-cover"
                                   [src]="annonce.images[0].url || getDefaultImage(annonce.category.name || '')"
                                   [alt]="annonce.title"
                                   onerror="this.src='https://via.placeholder.com/48x48/059669/ffffff?text=' + this.alt.charAt(0)">
                            </div>
                            <div class="ml-4 flex-1">
                              <div class="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                                {{ annonce.title }}
                              </div>
                              <div class="text-xs text-gray-500 flex items-center mt-1">
                                <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                </svg>
                                {{ annonce.category.name || 'Non catégorisé' }}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td class="px-6 py-5 whitespace-nowrap">
                          <div class="text-md font-bold text-gray-900">
                            {{ annonce.price | currency:'XOF':'symbol':'1.0-0' }}
                          </div>
                          <div *ngIf="annonce.isNegotiable" class="text-xs text-amber-600 font-medium">⚖️ Négociable</div>
                        </td>
                        <td class="px-6 py-5 whitespace-nowrap">
                          <span [class]="'px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full status-badge ' + getStatusClass(annonce.status)">
                            <span class="w-2 h-2 rounded-full mr-2" [class]="getStatusDotClass(annonce.status)"></span>
                            {{ getStatusLabel(annonce.status) }}
                          </span>
                        </td>
                        <td class="px-6 py-5 whitespace-nowrap text-sm text-gray-600">
                          <div class="font-medium flex items-center">
                             <svg class="w-4 h-4 mr-1 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                              </svg>
                             {{ annonce.views || 0 }} vues
                          </div>
                        </td>
                        <td class="px-6 py-5 whitespace-nowrap text-sm text-gray-600">
                          <div class="font-medium">{{ annonce.createdAt | date:'dd/MM/yyyy' }}</div>
                        </td>
                        <td class="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                          <div class="flex items-center justify-end space-x-1">
                            <button (click)="editAnnonce(annonce.id)" class="action-button p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full" title="Modifier">
                              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                              </svg>
                            </button>
                            <button (click)="deleteAnnonce(annonce.id)" class="action-button p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-full" title="Supprimer">
                              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </ng-container>

                <ng-template #noAnnonces>
                   <div class="text-center py-12 bg-white">
                    <svg class="mx-auto h-12 w-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14-7H5m14 14H5"></path>
                    </svg>
                    <h3 class="mt-2 text-sm font-medium text-gray-900">Aucune annonce</h3>
                    <p class="mt-1 text-sm text-gray-500">Vous n'avez pas encore créé d'annonce.</p>
                    <div class="mt-6">
                      <button (click)="setActiveTab('create')"
                              class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600">
                        Créer votre première annonce
                      </button>
                    </div>
                  </div>
                </ng-template>
              </div>
            </div>
          </div>

          <div *ngIf="activeTab === 'create'" class="space-y-6">
            <app-create-annonce></app-create-annonce>
          </div>

          <div *ngIf="activeTab === 'analytics' || activeTab === 'messages' || activeTab === 'settings'" class="space-y-6">
            <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h3 class="text-lg font-bold text-gray-900 mb-4">{{ getPageTitle() }}</h3>
              <p class="text-gray-600">{{ getPageDescription() }}</p>
            </div>
          </div>

          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    /* Styles pour la navigation latérale */
    .bg-gray-900 a.active {
      background-color: #374151;
      color: #10B981;
      border-left: 4px solid #10B981;
      padding-left: calc(1rem - 4px);
    }

    .bg-gray-900 a {
      transition: all 0.2s;
    }

    /* Styles pour la zone de contenu */
    .bg-gray-100 {
      background-color: #f3f4f6;
    }

    /* Ajustement de la table des annonces */
    .annonce-row {
      transition: background-color 0.2s ease;
    }

    /* Animations pour les cartes de statistiques */
    .stats-card {
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .stats-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    }

    /* Indicateur de chargement personnalisé */
    .loading-spinner {
      border: 3px solid #f3f4f6;
      border-top: 3px solid #10B981;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Responsive design amélioré */
    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
      }

      .sidebar.open {
        transform: translateX(0);
      }
    }

    /* Accessibilité */
    .focus-visible:focus {
      outline: 2px solid #10B981;
      outline-offset: 2px;
    }
  `]
})
// Le reste de la logique de la classe TypeScript (SellerDashboardComponent)
// reste le même que dans ma réponse précédente, car seule la partie
// visuelle (HTML/CSS) est demandée.
export class SellerDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  // ... (Toutes les propriétés et les méthodes de la classe TypeScript) ...
  // *Veuillez copier/coller la logique de la classe TypeScript de ma réponse
  // précédente ici pour avoir un composant fonctionnel.*

  // --- Propriétés de l'état du tableau de bord ---
  public isLoading: boolean = true;
  public errorMessage: string | null = null;
  public activeTab: 'overview' | 'annonces' | 'create' | 'analytics' | 'messages' | 'settings' = 'overview';
  public showRefreshIndicator: boolean = false;

  // --- Informations utilisateur ---
  public currentUserName: string = '';
  public currentUserInitials: string = '';

  // --- Données du tableau de bord (chargées depuis l'API) ---
  public stats: DashboardStats = {
    totalAnnonces: 0,
    annoncesVendues: 0,
    annoncesActives: 0,
    annoncesEnAttente: 0,
    vuesTotales: 0,
    contactsTotal: 0,
    tauxConversion: 0,
    revenusTotal: 0,
    totalRevenue: 0
  };
  public annonces: Annonce[] = [];
  public unreadMessageCount: number = 0;
  public metrics: DashboardMetrics | null = null;
  public recentActivity: RecentActivity[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private annonceService: AnnonceService,
    private authService: AuthService,
    private mockAuthService: MockAuthService,
    private cameraService: CameraService,
    private dashboardService: DashboardService,
    private annonceManagementService: AnnonceManagementService,
    private messageService: MessageService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {
    // Les valeurs par défaut sont définies ci-dessus
  }

  // --- HOOKS DU CYCLE DE VIE ---
  ngOnInit(): void {
    this.loadUserInfo();
    this.loadDashboardData();
    this.loadUnreadMessagesCount();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ... (Toutes les autres méthodes d'état, auth, navigation, et annonce) ...

  // Méthodes requises pour le template
  public loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.dashboardService.getDashboardData().pipe(
      takeUntil(this.destroy$),
      tap(data => {
        this.stats = data.stats;
        this.annonces = data.annonces;
        this.metrics = data.metrics;
        this.recentActivity = data.activity;
        this.isLoading = false;
        this.cdr.detectChanges();
      }),
      catchError(error => {
        console.error('Erreur lors du chargement du dashboard:', error);
        this.errorMessage = 'Erreur lors du chargement des données. Veuillez réessayer.';
        this.isLoading = false;
        this.cdr.detectChanges();
        return of(null);
      })
    ).subscribe();
  }

  public refreshDashboard(): void {
    this.showRefreshIndicator = true;
    this.dashboardService.refreshData().pipe(
      takeUntil(this.destroy$),
      tap(data => {
        if (data) {
          this.stats = data.stats;
          this.annonces = data.annonces;
          this.metrics = data.metrics;
          this.recentActivity = data.activity;
        }
        this.showRefreshIndicator = false;
        this.cdr.detectChanges();
      }),
      catchError(error => {
        console.error('Erreur lors du rafraîchissement:', error);
        this.showRefreshIndicator = false;
        this.cdr.detectChanges();
        return of(null);
      })
    ).subscribe();
  }

  private loadUserInfo(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.firstName && currentUser.lastName) {
      this.currentUserName = `${currentUser.firstName} ${currentUser.lastName}`;
      this.currentUserInitials = `${currentUser.firstName.charAt(0)}${currentUser.lastName.charAt(0)}`.toUpperCase();
    } else {
      this.currentUserName = 'Utilisateur';
      this.currentUserInitials = 'U';
    }
  }

  private loadUnreadMessagesCount(): void {
    this.messageService.getUnreadCount$().pipe(
      takeUntil(this.destroy$)
    ).subscribe(count => {
      this.unreadMessageCount = count;
      this.cdr.detectChanges();
    });
  }
  public isUserAuthenticated(): boolean { return true; } // Démo
  public autoLogin(): void { /* simulation */ }
  public logout(): void {
    this.authService.logout();
  }
  public getCurrentUserName(): string { return 'Vendeur Test'; }
  public getUserInitials(): string { return 'VT'; }

  public setActiveTab(tab: typeof this.activeTab): void {
    this.activeTab = tab;
    this.cdr.detectChanges();
  }
  public onOverviewClick() { this.setActiveTab('overview'); }
  public onAnnoncesClick() { this.setActiveTab('annonces'); }
  public onCreateAnnonceClick() { this.setActiveTab('create'); }
  public onAnalyticsClick() { this.setActiveTab('analytics'); }
  public onMessagesClick() { this.setActiveTab('messages'); }
  public onSettingsClick() { this.setActiveTab('settings'); }

  public getPageTitle(): string {
    switch (this.activeTab) {
      case 'overview': return 'Dashboard';
      case 'annonces': return 'Mes Annonces';
      case 'create': return 'Form';
      case 'analytics': return 'Chart';
      case 'messages': return 'Email';
      case 'settings': return 'Setting';
      default: return 'Tableau de Bord';
    }
  }

  public getPageDescription(): string {
    return 'Gérez votre activité en tant que vendeur sur la plateforme.';
  }

  public getStatusClass(status: AnnonceStatus): string {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'SOLD': return 'bg-blue-100 text-blue-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'DRAFT': return 'bg-gray-100 text-gray-800';
      case 'REJECTED': return 'bg-red-100 text-red-800 border border-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  public getStatusDotClass(status: AnnonceStatus): string {
    switch (status) {
      case 'ACTIVE': return 'bg-green-600';
      case 'SOLD': return 'bg-blue-600';
      case 'PENDING': return 'bg-yellow-600';
      case 'EXPIRED': return 'bg-red-600';
      case 'DRAFT': return 'bg-gray-600';
      default: return 'bg-gray-600';
    }
  }

  public getStatusLabel(status: AnnonceStatus): string {
    switch (status) {
      case 'ACTIVE': return 'Actif';
      case 'SOLD': return 'Vendu';
      case 'PENDING': return 'En Attente';
      case 'EXPIRED': return 'Expiré';
      case 'DRAFT': return 'Brouillon';
      case 'REJECTED': return 'Rejeté';
      default: return 'Inconnu';
    }
  }

  public editAnnonce(id: string): void {
    // Rediriger vers la page d'édition ou ouvrir un modal
    this.notificationService.notify('info', `Modification de l'annonce ${id}`);
  }

  public deleteAnnonce(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette annonce ?')) {
      this.annonceManagementService.deleteAnnonce(id).pipe(
        takeUntil(this.destroy$),
        tap(() => {
          this.annonces = this.annonces.filter(a => a.id !== id);
          this.notificationService.notify('success', 'Annonce supprimée avec succès');
          this.cdr.detectChanges();
        }),
        catchError(error => {
          console.error('Erreur lors de la suppression:', error);
          this.notificationService.notify('error', 'Erreur lors de la suppression');
          return of(null);
        })
      ).subscribe();
    }
  }

  public navigateToCreateAnnonce(): void {
    // Redirection vers le composant de création d'annonce
    // Puisque nous sommes dans un dashboard avec onglets, nous pouvons soit :
    // 1. Changer d'onglet vers 'create'
    // 2. Naviguer vers une route séparée
    // Ici nous utilisons l'approche par onglets
    this.setActiveTab('create');
  }

  // Méthode pour gérer la navigation avec fragment
  ngAfterViewInit(): void {
    // Vérifier si on vient de la création d'annonce
    if (window.location.hash === '#annonces') {
      this.setActiveTab('annonces');
      // Recharger les données des annonces
      this.loadDashboardData();
    }
  }
  public getDefaultImage(categoryName: string): string { return ''; }
  public takePhoto(): void { /* simulation */ }

  private calculateUnreadMessages(conversations: Conversation[]): number { return this.unreadMessageCount; }
  private handleError(message: string, error: any): void { console.error(message, error); }

}