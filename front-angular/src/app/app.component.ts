import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    <div class="app-container">
      
      <main class="app-main">
        <router-outlet></router-outlet>
      </main>

     
    </div>
  `,
  
})
export class AppComponent {
  title = 'Fotol Diayye - Plateforme de petites annonces';

  constructor(private router: Router) {}

  /**
   * Navigation vers la page d'accueil
   */
  navigateToHome(): void {
    this.router.navigate(['/home']);
  }

  /**
   * Navigation vers la liste des annonces
   */
  navigateToAnnonces(): void {
    this.router.navigate(['/annonces']);
  }

  /**
   * Navigation vers les catégories
   */
  navigateToCategories(): void {
    this.router.navigate(['/categories']);
  }

  /**
   * Navigation vers la page de dépôt d'annonce
   */
  navigateToCreateAnnonce(): void {
    // TODO: Implémenter la logique d'authentification
    // Si utilisateur connecté -> redirection vers formulaire
    // Sinon -> redirection vers login avec callback
    this.router.navigate(['/auth/login'], {
      queryParams: { redirectTo: '/seller/create-annonce' }
    });
  }

  /**
   * Navigation vers la page de connexion
   */
  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  /**
   * Navigation vers la page d'inscription
   */
  navigateToRegister(): void {
    this.router.navigate(['/auth/register']);
  }

  /**
   * Recherche d'annonces
   */
  onSearch(query: string): void {
    if (query && query.trim()) {
      this.router.navigate(['/annonces'], {
        queryParams: { q: query.trim() }
      });
    } else {
      this.router.navigate(['/annonces']);
    }
  }

  /**
   * Gestion de la recherche depuis le header
   */
  performSearch(searchInput: HTMLInputElement): void {
    this.onSearch(searchInput.value);
    searchInput.value = ''; // Vider le champ après recherche
  }

  /**
   * Gestion du menu utilisateur
   */
  toggleUserMenu(): void {
    // TODO: Implémenter le menu déroulant utilisateur
    console.log('Menu utilisateur ouvert');
  }

  /**
   * Vérifier si l'utilisateur est sur une page spécifique
   */
  isActiveRoute(route: string): boolean {
    return this.router.url === route;
  }

  /**
   * Obtenir la classe CSS pour les liens de navigation actifs
   */
  getNavLinkClass(route: string): string {
    const baseClasses = 'px-3 py-2 text-sm font-medium transition-colors duration-200';
    const isActive = this.isActiveRoute(route);

    if (isActive) {
      return `${baseClasses} text-primary-600 border-b-2 border-primary-600`;
    }

    return `${baseClasses} text-gray-700 hover:text-primary-600`;
  }
}
