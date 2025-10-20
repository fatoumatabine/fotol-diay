import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import {
  User,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  AuthResponse
} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = environment.apiUrl;
  private readonly TOKEN_KEY = 'fotol_diayye_token';
  private readonly USER_KEY = 'fotol_diayye_user';

  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.checkAuthState();
    // Connexion automatique pour le développement
    this.autoLoginForDevelopment();
  }

  /**
   * Vérifier l'état d'authentification au démarrage
   */
  private checkAuthState(): void {
    const token = this.getToken();
    const user = this.getCurrentUser();

    if (token && user) {
      this.currentUserSubject.next(user);
      this.isAuthenticatedSubject.next(true);
    }
  }

  /**
   * Connexion utilisateur
   */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setSession(response.data);
            this.currentUserSubject.next(response.data.user);
            this.isAuthenticatedSubject.next(true);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Inscription utilisateur
   */
  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, userData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setSession(response.data);
            this.currentUserSubject.next(response.data.user);
            this.isAuthenticatedSubject.next(true);
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Déconnexion utilisateur
   */
  logout(): void {
    this.http.post(`${this.API_URL}/auth/logout`, {}).subscribe({
      next: () => {
        this.clearSession();
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        // Même en cas d'erreur, on nettoie la session côté client
        this.clearSession();
        this.router.navigate(['/auth/login']);
      }
    });
  }

  /**
   * Obtenir le profil utilisateur actuel
   */
  getCurrentUserProfile(): Observable<User> {
    return this.http.get<{ success: boolean; data: { user: User } }>(`${this.API_URL}/auth/profile`)
      .pipe(
        map(response => response.data.user),
        catchError(this.handleError)
      );
  }

  /**
   * Mettre à jour le profil utilisateur
   */
  updateProfile(userData: Partial<User>): Observable<User> {
    return this.http.put<{ success: boolean; data: { user: User } }>(`${this.API_URL}/auth/profile`, userData)
      .pipe(
        map(response => {
          const updatedUser = response.data.user;
          this.updateStoredUser(updatedUser);
          this.currentUserSubject.next({
            id: updatedUser.id,
            email: updatedUser.email,
            firstName: updatedUser.firstName,
            lastName: updatedUser.lastName,
            role: updatedUser.role,
            avatar: updatedUser.avatar
          });
          return updatedUser;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Gestionnaire d'erreurs
   */
  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'Une erreur inattendue s\'est produite';

    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = error.error.message;
    } else {
      // Erreur côté serveur
      if (error.error && error.error.error && error.error.error.message) {
        errorMessage = error.error.error.message;
      } else if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else {
        switch (error.status) {
          case 400:
            errorMessage = 'Données invalides';
            break;
          case 401:
            errorMessage = 'Non autorisé';
            break;
          case 403:
            errorMessage = 'Accès refusé';
            break;
          case 404:
            errorMessage = 'Ressource non trouvée';
            break;
          case 500:
            errorMessage = 'Erreur serveur interne';
            break;
        }
      }
    }

    return throwError(() => new Error(errorMessage));
  };

  /**
   * Sauvegarder la session utilisateur
   */
  private setSession(authData: { user: AuthUser; token: string }): void {
    localStorage.setItem(this.TOKEN_KEY, authData.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(authData.user));
  }

  /**
   * Nettoyer la session utilisateur
   */
  private clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Mettre à jour l'utilisateur stocké
   */
  private updateStoredUser(user: User): void {
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      const updatedUser = { ...currentUser };
      localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
    }
  }

  /**
   * Récupérer le token JWT
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Récupérer l'utilisateur actuel
   */
  getCurrentUser(): AuthUser | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token;
  }

  /**
   * Vérifier si l'utilisateur a un rôle spécifique
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  /**
   * Vérifier si l'utilisateur est administrateur
   */
  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  /**
   * Vérifier si l'utilisateur est vendeur
   */
  isSeller(): boolean {
    return this.hasRole('SELLER') || this.isAdmin();
  }

  /**
   * Connexion automatique pour le développement
   */
  private autoLoginForDevelopment(): void {
    // Désactiver la connexion automatique pour éviter les conflits avec l'authentification réelle
    // if (!environment.production && !this.isLoggedIn()) {
    //   // Simuler une connexion avec des données de test
    //   const mockUser: AuthUser = {
    //     id: 'dev-user-123',
    //     email: 'vendeur1@test.com', // Même email que dans les données de seed
    //     firstName: 'Vendeur',
    //     lastName: 'Test',
    //     role: 'SELLER'
    //   };

    //   const mockToken = 'dev-token-123456789';

    //   // Sauvegarder la session mockée
    //   this.setSession({ user: mockUser, token: mockToken });

    //   // Mettre à jour les observables
    //   this.currentUserSubject.next(mockUser);
    //   this.isAuthenticatedSubject.next(true);

    //   console.log('🔧 Connexion automatique activée pour le développement');
    // }
  }
}