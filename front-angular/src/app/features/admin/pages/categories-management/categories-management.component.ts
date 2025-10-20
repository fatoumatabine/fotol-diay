import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  _count?: {
    annonces: number;
  };
}

@Component({
  selector: 'app-categories-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Modern Admin Categories Management with Sidebar -->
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

            <a routerLink="/admin/users" class="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-200 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
              </svg>
              <span class="font-medium">Utilisateurs</span>
            </a>

            <a routerLink="/admin/categories" class="flex items-center px-6 py-3 text-gray-700 bg-gray-200 rounded-lg">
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
              <h2 class="text-2xl font-bold text-gray-900">Gestion des Catégories</h2>
              <p class="text-gray-600">Organisez les annonces par catégories</p>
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
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Total Catégories</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.total }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Catégories Actives</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.active }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Total Annonces</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.totalAnnonces }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="bg-white rounded-lg shadow mb-6">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Actions</h2>
          </div>
          <div class="px-6 py-4">
            <button (click)="showAddModal = true"
                    class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
              Ajouter une catégorie
            </button>
          </div>
        </div>

        <!-- Liste des catégories -->
        <div class="bg-white shadow overflow-hidden sm:rounded-md">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Catégories ({{ categories.length }})</h2>
          </div>

          <ul class="divide-y divide-gray-200">
            <li *ngFor="let category of categories; trackBy: trackById"
                class="px-6 py-4 hover:bg-gray-50">
              <div class="flex items-center justify-between">
                <div class="flex items-center flex-1 min-w-0">
                  <div class="flex-shrink-0 h-12 w-12">
                    <div class="h-12 w-12 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <span class="text-lg">{{ category.icon || '📁' }}</span>
                    </div>
                  </div>

                  <div class="ml-4 flex-1 min-w-0">
                    <div class="flex items-center justify-between">
                      <h3 class="text-lg font-medium text-gray-900 truncate">{{ category.name }}</h3>
                      <div class="flex items-center space-x-2">
                        <span [ngClass]="getStatusBadgeClass(category.isActive)"
                              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                          {{ category.isActive ? 'Active' : 'Inactive' }}
                        </span>
                        <span class="text-sm text-gray-500">Ordre: {{ category.sortOrder }}</span>
                      </div>
                    </div>

                    <div class="mt-1 text-sm text-gray-500">
                      {{ category.description || 'Aucune description' }}
                    </div>

                    <div class="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                      <span>{{ category._count?.annonces || 0 }} annonce(s)</span>
                      <span class="text-xs text-gray-400">Créée le {{ category.createdAt | date:'dd/MM/yyyy' }}</span>
                    </div>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex items-center space-x-2 ml-4">
                  <button (click)="editCategory(category)"
                          class="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-blue-100">
                    Modifier
                  </button>

                  <button *ngIf="category.isActive"
                          (click)="toggleCategoryStatus(category)"
                          class="bg-red-50 text-red-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-red-100">
                    Désactiver
                  </button>

                  <button *ngIf="!category.isActive"
                          (click)="toggleCategoryStatus(category)"
                          class="bg-green-50 text-green-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-green-100">
                    Activer
                  </button>
                </div>
              </div>
            </li>
          </ul>

          <!-- Message vide -->
          <div *ngIf="categories.length === 0" class="px-6 py-12 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">Aucune catégorie trouvée</h3>
            <p class="mt-1 text-sm text-gray-500">Commencez par créer votre première catégorie.</p>
          </div>
        </div>
      </div>

      <!-- Modal d'ajout/modification -->
      <div *ngIf="showAddModal || showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">
              {{ showEditModal ? 'Modifier la catégorie' : 'Ajouter une catégorie' }}
            </h3>
            <form (ngSubmit)="saveCategory()" #categoryForm="ngForm">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                <input type="text" [(ngModel)]="currentCategory.name" name="name" required
                       class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              </div>

              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea [(ngModel)]="currentCategory.description" name="description" rows="3"
                          class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
              </div>

              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Icône (emoji)</label>
                <input type="text" [(ngModel)]="currentCategory.icon" name="icon"
                       placeholder="📱"
                       class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              </div>

              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Ordre d'affichage</label>
                <input type="number" [(ngModel)]="currentCategory.sortOrder" name="sortOrder"
                       class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              </div>

              <div class="flex justify-end space-x-3">
                <button type="button" (click)="cancelEdit()"
                        class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">
                  Annuler
                </button>
                <button type="submit" [disabled]="!categoryForm.valid"
                        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ showEditModal ? 'Modifier' : 'Ajouter' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CategoriesManagementComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  categories: Category[] = [];

  // Statistiques
  stats = {
    total: 0,
    active: 0,
    totalAnnonces: 0
  };

  // Modal states
  showAddModal = false;
  showEditModal = false;
  currentCategory: Partial<Category> = {};

  constructor() {}

  ngOnInit(): void {
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCategories(): void {
    // Simulation des données catégories
    this.categories = [
      {
        id: '1',
        name: 'Électronique',
        description: 'Téléphones, ordinateurs, appareils électroniques',
        icon: '📱',
        isActive: true,
        sortOrder: 1,
        createdAt: '2024-01-01T10:00:00Z',
        _count: { annonces: 15 }
      },
      {
        id: '2',
        name: 'Véhicules',
        description: 'Voitures, motos, vélos',
        icon: '🚗',
        isActive: true,
        sortOrder: 2,
        createdAt: '2024-01-02T10:00:00Z',
        _count: { annonces: 8 }
      },
      {
        id: '3',
        name: 'Immobilier',
        description: 'Maisons, appartements, terrains',
        icon: '🏠',
        isActive: true,
        sortOrder: 3,
        createdAt: '2024-01-03T10:00:00Z',
        _count: { annonces: 5 }
      },
      {
        id: '4',
        name: 'Mode & Beauté',
        description: 'Vêtements, accessoires, produits de beauté',
        icon: '👗',
        isActive: false,
        sortOrder: 4,
        createdAt: '2024-01-04T10:00:00Z',
        _count: { annonces: 0 }
      }
    ];
    this.updateStats();
  }

  updateStats(): void {
    this.stats = {
      total: this.categories.length,
      active: this.categories.filter(c => c.isActive).length,
      totalAnnonces: this.categories.reduce((sum, cat) => sum + (cat._count?.annonces || 0), 0)
    };
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  editCategory(category: Category): void {
    this.currentCategory = { ...category };
    this.showEditModal = true;
  }

  toggleCategoryStatus(category: Category): void {
    const action = category.isActive ? 'désactiver' : 'activer';
    if (confirm(`Êtes-vous sûr de vouloir ${action} la catégorie "${category.name}" ?`)) {
      category.isActive = !category.isActive;
      this.updateStats();
      alert(`Catégorie ${action} avec succès !`);
    }
  }

  saveCategory(): void {
    if (this.showEditModal) {
      // Mise à jour
      const index = this.categories.findIndex(c => c.id === this.currentCategory.id);
      if (index !== -1) {
        this.categories[index] = { ...this.categories[index], ...this.currentCategory };
      }
    } else {
      // Ajout
      const newCategory: Category = {
        id: Date.now().toString(),
        name: this.currentCategory.name || '',
        description: this.currentCategory.description || '',
        icon: this.currentCategory.icon || '📁',
        isActive: true,
        sortOrder: this.currentCategory.sortOrder || 0,
        createdAt: new Date().toISOString(),
        _count: { annonces: 0 }
      };
      this.categories.push(newCategory);
    }

    this.updateStats();
    this.cancelEdit();
    alert('Catégorie sauvegardée avec succès !');
  }

  cancelEdit(): void {
    this.showAddModal = false;
    this.showEditModal = false;
    this.currentCategory = {};
  }

  trackById(index: number, item: Category): string {
    return item.id;
  }
}