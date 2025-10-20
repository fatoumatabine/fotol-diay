import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { AnnonceService } from '../../../../core/services/annonce.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Annonce, SearchFilters } from '../../../../core/models';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, HeaderComponent, FooterComponent],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.css']
})
export class HomePageComponent implements OnInit, OnDestroy {
  annonces: Annonce[] = [];
  categories: any[] = [];
  isLoading = false;
  errorMessage = '';

  // Pagination
  currentPage = 1;
  totalPages = 1;
  totalAnnonces = 0;
  hasNextPage = false;
  hasPrevPage = false;

  // Filtres
  searchForm!: FormGroup;
  showFilters = false;

  private destroy$ = new Subject<void>();

  // Configuration des annonces par page
  private readonly annoncesPerPage = 12;

  constructor(
    private annonceService: AnnonceService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initSearchForm();
    this.loadAnnonces();
    this.loadCategories();

    // Écouter les changements de recherche avec debounce
    this.searchForm.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.onSearch();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initSearchForm(): void {
    this.searchForm = this.fb.group({
      q: [''],
      category: [''],
      location: [''],
      minPrice: [''],
      maxPrice: [''],
      condition: ['']
    });
  }

  loadAnnonces(page: number = 1): void {
    this.isLoading = true;
    this.errorMessage = '';

    const filters: SearchFilters = {
      page,
      limit: this.annoncesPerPage,
      ...this.searchForm.value
    };

    this.annonceService.getAnnonces(filters).subscribe({
      next: (response) => {
        console.log('🏠 Réponse reçue dans home-page:', response);
        this.isLoading = false;

        if (response && response.annonces) {
          this.annonces = response.annonces;
          this.currentPage = response.pagination?.page || 1;
          this.totalPages = response.pagination?.pages || 1;
          this.totalAnnonces = response.pagination?.total || 0;
          this.hasNextPage = this.currentPage < this.totalPages;
          this.hasPrevPage = this.currentPage > 1;

          console.log('✅ Annonces affichées:', this.annonces.length);
          console.log('📊 Pagination:', { currentPage: this.currentPage, totalPages: this.totalPages, totalAnnonces: this.totalAnnonces });
        } else {
          console.error('❌ Structure de réponse inattendue dans home-page:', response);
          this.annonces = [];
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.message || 'Erreur lors du chargement des annonces';
        console.error('Erreur lors du chargement des annonces:', error);
      }
    });
  }

  loadCategories(): void {
    this.annonceService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des catégories:', error);
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadAnnonces(1);
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadAnnonces(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  clearFilters(): void {
    this.searchForm.reset();
    this.onSearch();
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  isSeller(): boolean {
    return this.authService.isSeller();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  /**
   * Générer les numéros de page pour la pagination
   */
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;

    if (this.totalPages <= maxVisiblePages) {
      // Afficher toutes les pages si moins de maxVisiblePages
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Logique pour afficher les pages avec des ellipses
      if (this.currentPage <= 3) {
        // Début de la pagination
        pages.push(1, 2, 3, 4, 5);
      } else if (this.currentPage >= this.totalPages - 2) {
        // Fin de la pagination
        pages.push(
          this.totalPages - 4,
          this.totalPages - 3,
          this.totalPages - 2,
          this.totalPages - 1,
          this.totalPages
        );
      } else {
        // Milieu de la pagination
        pages.push(
          this.currentPage - 2,
          this.currentPage - 1,
          this.currentPage,
          this.currentPage + 1,
          this.currentPage + 2
        );
      }
    }

    return pages;
  }

  // Getters pour faciliter l'accès dans le template
  get q() { return this.searchForm.get('q'); }
  get category() { return this.searchForm.get('category'); }
  get location() { return this.searchForm.get('location'); }
  get minPrice() { return this.searchForm.get('minPrice'); }
  get maxPrice() { return this.searchForm.get('maxPrice'); }
  get condition() { return this.searchForm.get('condition'); }

  /**
   * Appliquer un filtre rapide
   */
  applyQuickFilter(filterType: string, value: string): void {
    switch (filterType) {
      case 'condition':
        this.searchForm.patchValue({ condition: value });
        break;
      case 'location':
        this.searchForm.patchValue({ location: value });
        break;
      case 'negotiable':
        // Logique pour filtrer les annonces négociables
        break;
      case 'urgent':
        // Logique pour filtrer les annonces urgentes
        break;
    }
    this.onSearch();
  }

  /**
   * Naviguer vers une catégorie spécifique
   */
  navigateToCategory(categoryName: string): void {
    this.searchForm.patchValue({ category: categoryName });
    this.onSearch();
  }

  /**
   * Naviguer vers la page de création d'annonce
   */
  navigateToCreateAnnonce(): void {
    if (this.isLoggedIn()) {
      // TODO: Rediriger vers le formulaire de création d'annonce
      console.log('Redirection vers la création d\'annonce');
    } else {
      // TODO: Rediriger vers la page de connexion avec callback
      console.log('Redirection vers la connexion pour créer une annonce');
    }
  }

  /**
   * Naviguer vers la liste des annonces
   */
  navigateToAnnonces(): void {
    // TODO: Rediriger vers la page des annonces
    console.log('Redirection vers la liste des annonces');
  }

  /**
   * Voir les détails d'une annonce
   */
  viewAnnonceDetails(annonceId: string): void {
    // TODO: Implémenter la navigation vers les détails de l'annonce
    console.log('Voir les détails de l\'annonce:', annonceId);
  }

  /**
   * Contacter un vendeur
   */
  contactSeller(annonceId: string): void {
    if (this.isLoggedIn()) {
      // TODO: Ouvrir le formulaire de contact ou la messagerie
      console.log('Contacter le vendeur pour l\'annonce:', annonceId);
    } else {
      // TODO: Rediriger vers la connexion
      console.log('Connexion requise pour contacter le vendeur');
    }
  }
}