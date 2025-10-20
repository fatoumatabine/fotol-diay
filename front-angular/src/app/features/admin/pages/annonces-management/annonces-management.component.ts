import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { AnnonceService } from '../../../../core/services/annonce.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Annonce } from '../../../../core/models/annonce.model';

interface AnnonceWithDetails extends Annonce {
  userName: string;
  userEmail: string;
  categoryName: string;
  imageCount: number;
  mainImage?: string;
}

@Component({
  selector: 'app-annonces-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white shadow">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="py-6">
            <h1 class="text-3xl font-bold text-gray-900">Gestion des Annonces</h1>
            <p class="mt-2 text-sm text-gray-600">Validez ou refusez les annonces soumises par les vendeurs</p>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Filtres -->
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
                  <option value="PENDING">En attente</option>
                  <option value="APPROVED">Approuvé</option>
                  <option value="REJECTED">Refusé</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Catégorie</label>
                <select [(ngModel)]="categoryFilter" (change)="applyFilters()"
                        class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                  <option value="">Toutes</option>
                  <option *ngFor="let category of categories" [value]="category.id">{{ category.name }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700">Recherche</label>
                <input type="text" [(ngModel)]="searchFilter" (input)="applyFilters()"
                       placeholder="Titre, vendeur..."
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

        <!-- Statistiques -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">En attente</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.pending }}</p>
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
                <p class="text-sm font-medium text-gray-600">Approuvées</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.approved }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                  <svg class="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                  </svg>
                </div>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-600">Refusées</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.rejected }}</p>
              </div>
            </div>
          </div>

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
                <p class="text-sm font-medium text-gray-600">Total</p>
                <p class="text-2xl font-bold text-gray-900">{{ stats.total }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Liste des annonces -->
        <div class="bg-white shadow overflow-hidden sm:rounded-md">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Annonces ({{ filteredAnnonces.length }})</h2>
          </div>

          <ul class="divide-y divide-gray-200">
            <li *ngFor="let annonce of filteredAnnonces; trackBy: trackById"
                class="px-6 py-4 hover:bg-gray-50">
              <div class="flex items-center justify-between">
                <div class="flex items-center flex-1 min-w-0">
                  <!-- Image -->
                  <div class="flex-shrink-0 h-16 w-16">
                    <img *ngIf="annonce.mainImage" [src]="annonce.mainImage"
                         [alt]="annonce.title"
                         class="h-16 w-16 rounded-lg object-cover">
                    <div *ngIf="!annonce.mainImage"
                         class="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
                      <svg class="h-8 w-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 7v10h16V7H4zm8 2l5 4H7l5-4z"/>
                      </svg>
                    </div>
                  </div>

                  <!-- Contenu -->
                  <div class="ml-4 flex-1 min-w-0">
                    <div class="flex items-center justify-between">
                      <h3 class="text-lg font-medium text-gray-900 truncate">{{ annonce.title }}</h3>
                      <span [ngClass]="getStatusBadgeClass(annonce.status)"
                            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {{ getStatusText(annonce.status) }}
                      </span>
                    </div>

                    <div class="mt-1 flex items-center text-sm text-gray-500">
                      <span class="truncate">{{ annonce.description | slice:0:100 }}...</span>
                    </div>

                    <div class="mt-2 flex items-center text-sm text-gray-500 space-x-4">
                      <span>Vendeur: {{ annonce.userName }} ({{ annonce.userEmail }})</span>
                      <span>Catégorie: {{ annonce.categoryName }}</span>
                      <span>Prix: {{ annonce.price }} {{ annonce.currency }}</span>
                      <span>{{ annonce.imageCount }} photo(s)</span>
                    </div>

                    <div class="mt-1 text-xs text-gray-400">
                      Créée le {{ annonce.createdAt | date:'dd/MM/yyyy à HH:mm' }}
                    </div>
                  </div>
                </div>

                <!-- Actions -->
                <div class="flex items-center space-x-2 ml-4">
                  <button (click)="viewAnnonce(annonce)"
                          class="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-blue-100">
                    Voir
                  </button>

                  <button *ngIf="annonce.status === 'PENDING'"
                          (click)="approveAnnonce(annonce)"
                          class="bg-green-50 text-green-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-green-100">
                    Approuver
                  </button>

                  <button *ngIf="annonce.status === 'PENDING'"
                          (click)="rejectAnnonce(annonce)"
                          class="bg-red-50 text-red-700 px-3 py-1 rounded-md text-sm font-medium hover:bg-red-100">
                    Refuser
                  </button>
                </div>
              </div>
            </li>
          </ul>

          <!-- Message vide -->
          <div *ngIf="filteredAnnonces.length === 0" class="px-6 py-12 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">Aucune annonce trouvée</h3>
            <p class="mt-1 text-sm text-gray-500">Aucune annonce ne correspond aux critères de recherche.</p>
          </div>
        </div>
      </div>

      <!-- Modal de rejet -->
      <div *ngIf="showRejectModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Refuser l'annonce</h3>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Motif du refus</label>
              <textarea [(ngModel)]="rejectReason"
                       placeholder="Expliquez pourquoi cette annonce est refusée..."
                       rows="4"
                       class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
            <div class="flex justify-end space-x-3">
              <button (click)="cancelReject()"
                      class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">
                Annuler
              </button>
              <button (click)="confirmReject()"
                      [disabled]="!rejectReason.trim()"
                      class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
                Refuser
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AnnoncesManagementComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  annonces: AnnonceWithDetails[] = [];
  filteredAnnonces: AnnonceWithDetails[] = [];
  categories: any[] = [];

  // Filtres
  statusFilter = '';
  categoryFilter = '';
  searchFilter = '';

  // Statistiques
  stats = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  // Modal de rejet
  showRejectModal = false;
  selectedAnnonce: AnnonceWithDetails | null = null;
  rejectReason = '';

  constructor(
    private annonceService: AnnonceService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadAnnonces();
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAnnonces(): void {
    // Pour l'admin, on récupère toutes les annonces sans filtres
    this.annonceService.getAnnonces().subscribe({
      next: (annonces: any[]) => {
        this.annonces = annonces.map((annonce: any) => ({
          ...annonce,
          userName: `${annonce.user?.firstName || ''} ${annonce.user?.lastName || ''}`.trim(),
          userEmail: annonce.user?.email || '',
          categoryName: annonce.category?.name || '',
          imageCount: annonce.images?.length || 0,
          mainImage: annonce.images?.find((img: any) => img.isMain)?.url
        }));
        this.updateStats();
        this.applyFilters();
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des annonces:', error);
      }
    });
  }

  loadCategories(): void {
    // TODO: Implémenter le chargement des catégories
    this.categories = [
      { id: '1', name: 'Électronique' },
      { id: '2', name: 'Véhicules' },
      { id: '3', name: 'Immobilier' }
    ];
  }

  applyFilters(): void {
    this.filteredAnnonces = this.annonces.filter(annonce => {
      const matchesStatus = !this.statusFilter || annonce.status === this.statusFilter;
      const matchesCategory = !this.categoryFilter || annonce.categoryId === this.categoryFilter;
      const matchesSearch = !this.searchFilter ||
        annonce.title.toLowerCase().includes(this.searchFilter.toLowerCase()) ||
        annonce.userName.toLowerCase().includes(this.searchFilter.toLowerCase()) ||
        annonce.userEmail.toLowerCase().includes(this.searchFilter.toLowerCase());

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }

  resetFilters(): void {
    this.statusFilter = '';
    this.categoryFilter = '';
    this.searchFilter = '';
    this.applyFilters();
  }

  updateStats(): void {
    this.stats = {
      total: this.annonces.length,
      pending: this.annonces.filter(a => a.status === 'PENDING').length,
      approved: this.annonces.filter(a => a.status === 'PUBLISHED').length,
      rejected: this.annonces.filter(a => a.status === 'REJECTED').length
    };
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'PENDING': return 'En attente';
      case 'APPROVED': return 'Approuvée';
      case 'REJECTED': return 'Refusée';
      default: return status;
    }
  }

  viewAnnonce(annonce: AnnonceWithDetails): void {
    // TODO: Ouvrir une modal ou naviguer vers la page de détail
    console.log('Voir annonce:', annonce);
  }

  approveAnnonce(annonce: AnnonceWithDetails): void {
    if (confirm(`Êtes-vous sûr de vouloir approuver l'annonce "${annonce.title}" ?`)) {
      this.annonceService.updateAnnonce(annonce.id, { status: 'PUBLISHED' }).subscribe({
        next: (response: any) => {
          annonce.status = 'PUBLISHED';
          this.updateStats();
          this.applyFilters();
          alert('Annonce approuvée avec succès ! Le vendeur sera notifié.');
          // TODO: Envoyer notification au vendeur
        },
        error: (error: any) => {
          console.error('Erreur lors de l\'approbation:', error);
          alert('Erreur lors de l\'approbation de l\'annonce');
        }
      });
    }
  }

  rejectAnnonce(annonce: AnnonceWithDetails): void {
    this.selectedAnnonce = annonce;
    this.rejectReason = '';
    this.showRejectModal = true;
  }

  confirmReject(): void {
    if (!this.selectedAnnonce || !this.rejectReason.trim()) return;

    this.annonceService.updateAnnonce(this.selectedAnnonce.id, { status: 'REJECTED' }).subscribe({
      next: (response: any) => {
        this.selectedAnnonce!.status = 'REJECTED';
        this.updateStats();
        this.applyFilters();
        this.showRejectModal = false;
        this.selectedAnnonce = null;
        alert('Annonce refusée avec succès. Le vendeur sera notifié avec le motif.');
        // TODO: Envoyer notification au vendeur avec le motif
      },
      error: (error: any) => {
        console.error('Erreur lors du refus:', error);
        alert('Erreur lors du refus de l\'annonce');
      }
    });
  }

  cancelReject(): void {
    this.showRejectModal = false;
    this.selectedAnnonce = null;
    this.rejectReason = '';
  }

  trackById(index: number, item: AnnonceWithDetails): string {
    return item.id;
  }
}