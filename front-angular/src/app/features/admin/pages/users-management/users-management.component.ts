import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'SELLER' | 'ADMIN';
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  _count?: {
    annonces: number;
  };
}

@Component({
  selector: 'app-users-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Modern Admin Users Management with Sidebar -->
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
              <span class="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">{{ stats.pending }}</span>
            </a>

            <a routerLink="/admin/users" class="flex items-center px-6 py-3 text-gray-700 bg-gray-200 rounded-lg">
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

            <a routerLink="/admin/reports" class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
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
              <h2 class="text-2xl font-bold text-gray-900">Gestion des Utilisateurs</h2>
              <p class="text-gray-600">Gérez les comptes utilisateurs et leurs permissions</p>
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
        <!-- Statistiques -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Total Utilisateurs</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.total }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Utilisateurs Actifs</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.active }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Vérifiés</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.verified }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Vendeurs</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.sellers }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Filtres et recherche -->
        <div class="bg-white rounded-lg shadow mb-6">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Filtres</h2>
          </div>
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Statut</label>
                <select [(ngModel)]="statusFilter" (change)="applyFilters()"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                  <option value="">Tous</option>
                  <option value="true">Actif</option>
                  <option value="false">Inactif</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Rôle</label>
                <select [(ngModel)]="roleFilter" (change)="applyFilters()"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                  <option value="">Tous</option>
                  <option value="SELLER">Vendeur</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Recherche</label>
                <input type="text" [(ngModel)]="searchFilter" (input)="applyFilters()"
                       placeholder="Nom, email..."
                       class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
              </div>
              <div class="flex items-end">
                <button (click)="resetFilters()"
                        class="w-full bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors">
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Liste des utilisateurs -->
        <div class="bg-white shadow overflow-hidden sm:rounded-md">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Utilisateurs ({{ filteredUsers.length }})</h2>
          </div>

          <ul class="divide-y divide-gray-200">
            <li *ngFor="let user of filteredUsers; trackBy: trackById"
                class="px-6 py-4 hover:bg-gray-50">
              <div class="flex items-center justify-between">
                <div class="flex items-center flex-1 min-w-0">
                  <div class="flex-shrink-0 h-12 w-12">
                    <div class="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <span class="text-sm font-medium text-white">{{ getInitials(user.firstName, user.lastName) }}</span>
                    </div>
                  </div>

                  <div class="ml-4 flex-1 min-w-0">
                    <div class="flex items-center justify-between">
                      <h3 class="text-lg font-medium text-gray-900 truncate">{{ user.firstName }} {{ user.lastName }}</h3>
                      <div class="flex items-center space-x-2">
                        <span [ngClass]="getRoleBadgeClass(user.role)"
                              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                          {{ getRoleText(user.role) }}
                        </span>
                        <span [ngClass]="getStatusBadgeClass(user.isActive)"
                              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                          {{ user.isActive ? 'Actif' : 'Inactif' }}
                        </span>
                      </div>
                    </div>

                    <div class="mt-1 flex items-center text-sm text-gray-500">
                      <span class="truncate">{{ user.email }}</span>
                      <span class="mx-2">•</span>
                      <span>{{ user.phone }}</span>
                    </div>

                    <div class="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                      <span>{{ user._count?.annonces || 0 }} annonce(s)</span>
                      <span *ngIf="user.isVerified" class="text-green-600">✓ Vérifié</span>
                      <span class="text-xs text-gray-400">Inscrit le {{ user.createdAt | date:'dd/MM/yyyy' }}</span>
                    </div>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex items-center space-x-2 ml-4">
                  <button (click)="viewUser(user)"
                          class="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-blue-100">
                    Voir
                  </button>

                  <button *ngIf="user.isActive"
                          (click)="deactivateUser(user)"
                          class="bg-red-50 text-red-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-red-100">
                    Désactiver
                  </button>

                  <button *ngIf="!user.isActive"
                          (click)="activateUser(user)"
                          class="bg-green-50 text-green-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-green-100">
                    Activer
                  </button>
                </div>
              </div>
            </li>
          </ul>

          <!-- Message vide -->
          <div *ngIf="filteredUsers.length === 0" class="px-6 py-12 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">Aucun utilisateur trouvé</h3>
            <p class="mt-1 text-sm text-gray-500">Aucun utilisateur ne correspond aux critères de recherche.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class UsersManagementComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  users: User[] = [];
  filteredUsers: User[] = [];

  // Filtres
  statusFilter = '';
  roleFilter = '';
  searchFilter = '';

  // Statistiques
  stats = {
    total: 0,
    active: 0,
    verified: 0,
    sellers: 0
  };

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    // Simulation des données utilisateurs
    this.users = [
      {
        id: '1',
        email: 'vendeur1@example.com',
        firstName: 'Marie',
        lastName: 'Dupont',
        phone: '+221771234567',
        role: 'SELLER',
        isActive: true,
        isVerified: true,
        createdAt: '2024-01-15T10:00:00Z',
        _count: { annonces: 5 }
      },
      {
        id: '2',
        email: 'vendeur2@example.com',
        firstName: 'Jean',
        lastName: 'Martin',
        phone: '+221781234567',
        role: 'SELLER',
        isActive: true,
        isVerified: false,
        createdAt: '2024-02-20T14:30:00Z',
        _count: { annonces: 2 }
      },
      {
        id: '3',
        email: 'admin@fotoldiayye.com',
        firstName: 'Admin',
        lastName: 'System',
        phone: '+221701234567',
        role: 'ADMIN',
        isActive: true,
        isVerified: true,
        createdAt: '2023-12-01T09:00:00Z',
        _count: { annonces: 0 }
      }
    ];
    this.updateStats();
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesStatus = !this.statusFilter || user.isActive.toString() === this.statusFilter;
      const matchesRole = !this.roleFilter || user.role === this.roleFilter;
      const matchesSearch = !this.searchFilter ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(this.searchFilter.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchFilter.toLowerCase());

      return matchesStatus && matchesRole && matchesSearch;
    });
  }

  resetFilters(): void {
    this.statusFilter = '';
    this.roleFilter = '';
    this.searchFilter = '';
    this.applyFilters();
  }

  updateStats(): void {
    this.stats = {
      total: this.users.length,
      active: this.users.filter(u => u.isActive).length,
      verified: this.users.filter(u => u.isVerified).length,
      sellers: this.users.filter(u => u.role === 'SELLER').length
    };
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'ADMIN': return 'bg-purple-100 text-purple-800';
      case 'SELLER': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getRoleText(role: string): string {
    switch (role) {
      case 'ADMIN': return 'Admin';
      case 'SELLER': return 'Vendeur';
      default: return role;
    }
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  viewUser(user: User): void {
    console.log('Voir utilisateur:', user);
    // TODO: Ouvrir une modal ou naviguer vers la page de détail
  }

  activateUser(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir activer le compte de ${user.firstName} ${user.lastName} ?`)) {
      user.isActive = true;
      this.updateStats();
      this.applyFilters();
      alert('Utilisateur activé avec succès !');
    }
  }

  deactivateUser(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir désactiver le compte de ${user.firstName} ${user.lastName} ?`)) {
      user.isActive = false;
      this.updateStats();
      this.applyFilters();
      alert('Utilisateur désactivé avec succès !');
    }
  }

  trackById(index: number, item: User): string {
    return item.id;
  }
}