import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap, catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class MockAuthService {

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Connexion automatique pour les tests
   */
  autoLogin(): Observable<any> {
    console.log('🔐 Tentative de connexion automatique...');

    // Essayer d'abord une vraie connexion
    const mockCredentials = {
      email: 'vendeur@test.com',
      password: 'password123'
    };

    return this.http.post(`${this.getApiUrl()}/auth/login`, mockCredentials).pipe(
      tap((response: any) => {
        if (response.success && response.data) {
          console.log('✅ Connexion automatique réussie');
          this.setAuthSession(response.data);
        }
      }),
      catchError(error => {
        console.log('❌ Connexion automatique échouée, utilisation du mode démo');
        this.setDemoMode();
        return of({ demo: true });
      })
    );
  }

  /**
   * Mode démo sans authentification
   */
  private setDemoMode(): void {
    console.log('🎭 Activation du mode démonstration');

    // Créer un utilisateur de démonstration
    const demoUser = {
      id: 'demo-user',
      email: 'demo@seller.com',
      firstName: 'Demo',
      lastName: 'Vendeur',
      role: 'SELLER',
      avatar: undefined
    };

    // Stocker en localStorage pour simuler l'authentification
    localStorage.setItem('fotol_diayye_token', 'demo-token-' + Date.now());
    localStorage.setItem('fotol_diayye_user', JSON.stringify(demoUser));

    // Mettre à jour le service d'authentification en utilisant les méthodes publiques
    this.authService['currentUserSubject']?.next(demoUser);
    this.authService['isAuthenticatedSubject']?.next(true);
  }

  /**
   * Définir la session d'authentification
   */
  private setAuthSession(authData: { user: any; token: string }): void {
    localStorage.setItem('fotol_diayye_token', authData.token);
    localStorage.setItem('fotol_diayye_user', JSON.stringify(authData.user));
  }

  /**
   * Obtenir l'URL de l'API depuis le service d'authentification
   */
  private getApiUrl(): string {
    return (this.authService as any).API_URL || 'http://localhost:3000/api';
  }

  /**
   * Vérifier si l'utilisateur est en mode démo
   */
  isDemoMode(): boolean {
    const token = localStorage.getItem('fotol_diayye_token');
    return token ? token.startsWith('demo-token-') : false;
  }
}