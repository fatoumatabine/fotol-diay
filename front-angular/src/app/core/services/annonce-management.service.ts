import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Annonce {
  id: string;
  title: string;
  description: string;
  price: number;
  category: {
    id: string;
    name: string;
  };
  location: string;
  condition: 'NEW' | 'USED' | 'REFURBISHED';
  status: 'ACTIVE' | 'PENDING' | 'SOLD' | 'EXPIRED';
  images: Array<{
    id: string;
    url: string;
    isPrimary: boolean;
  }>;
  views: number;
  contactCount: number;
  isNegotiable: boolean;
  isDelivery: boolean;
  deliveryPrice?: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

export interface CreateAnnonceRequest {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  location: string;
  condition: 'NEW' | 'USED' | 'REFURBISHED';
  isNegotiable: boolean;
  isDelivery: boolean;
  deliveryPrice?: number;
  images?: File[];
}

export interface UpdateAnnonceRequest extends Partial<CreateAnnonceRequest> {
  status?: 'ACTIVE' | 'PENDING' | 'SOLD' | 'EXPIRED';
}

@Injectable({
  providedIn: 'root'
})
export class AnnonceManagementService {
  private readonly API_URL = environment.apiUrl;

  private annonces$ = new BehaviorSubject<Annonce[]>([]);
  private loading$ = new BehaviorSubject<boolean>(false);
  private error$ = new BehaviorSubject<string | null>(null);

  constructor(private http: HttpClient) {}

  /**
   * Récupérer toutes les annonces du vendeur
   */
  getAnnonces(filters: {
    status?: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Observable<Annonce[]> {
    this.loading$.next(true);
    this.error$.next(null);

    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<{ success: boolean; data: { annonces: any[] } }>(
      `${this.API_URL}/annonces/user/annonces`,
      { params }
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          const annonces = response.data.annonces.map(this.mapAnnonceFromApi);
          this.annonces$.next(annonces);
          return annonces;
        }
        throw new Error('Format de réponse invalide');
      }),
      tap(() => this.loading$.next(false)),
      catchError(error => {
        this.error$.next(this.getErrorMessage(error));
        this.loading$.next(false);
        return of([]);
      })
    );
  }

  /**
   * Créer une nouvelle annonce
   */
  createAnnonce(annonceData: CreateAnnonceRequest): Observable<Annonce> {
    this.loading$.next(true);
    this.error$.next(null);

    const formData = new FormData();

    // Ajouter les données texte
    Object.entries(annonceData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'images' && Array.isArray(value)) {
          value.forEach((file, index) => {
            formData.append(`images`, file);
          });
        } else {
          formData.append(key, value.toString());
        }
      }
    });

    return this.http.post<{ success: boolean; data: { annonce: any } }>(
      `${this.API_URL}/annonces`,
      formData
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          const annonce = this.mapAnnonceFromApi(response.data.annonce);
          // Ajouter à la liste existante
          const currentAnnonces = this.annonces$.value;
          this.annonces$.next([annonce, ...currentAnnonces]);
          return annonce;
        }
        throw new Error('Erreur lors de la création');
      }),
      tap(() => this.loading$.next(false)),
      catchError(error => {
        this.error$.next(this.getErrorMessage(error));
        this.loading$.next(false);
        throw error;
      })
    );
  }

  /**
   * Mettre à jour une annonce
   */
  updateAnnonce(id: string, annonceData: UpdateAnnonceRequest): Observable<Annonce> {
    this.loading$.next(true);
    this.error$.next(null);

    return this.http.put<{ success: boolean; data: { annonce: any } }>(
      `${this.API_URL}/annonces/${id}`,
      annonceData
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          const annonce = this.mapAnnonceFromApi(response.data.annonce);
          // Mettre à jour dans la liste
          const currentAnnonces = this.annonces$.value;
          const index = currentAnnonces.findIndex(a => a.id === id);
          if (index !== -1) {
            currentAnnonces[index] = annonce;
            this.annonces$.next([...currentAnnonces]);
          }
          return annonce;
        }
        throw new Error('Erreur lors de la mise à jour');
      }),
      tap(() => this.loading$.next(false)),
      catchError(error => {
        this.error$.next(this.getErrorMessage(error));
        this.loading$.next(false);
        throw error;
      })
    );
  }

  /**
   * Supprimer une annonce
   */
  deleteAnnonce(id: string): Observable<void> {
    this.loading$.next(true);
    this.error$.next(null);

    return this.http.delete<{ success: boolean }>(
      `${this.API_URL}/annonces/${id}`
    ).pipe(
      map(response => {
        if (response.success) {
          // Retirer de la liste
          const currentAnnonces = this.annonces$.value;
          this.annonces$.next(currentAnnonces.filter(a => a.id !== id));
        } else {
          throw new Error('Erreur lors de la suppression');
        }
      }),
      tap(() => this.loading$.next(false)),
      catchError(error => {
        this.error$.next(this.getErrorMessage(error));
        this.loading$.next(false);
        throw error;
      })
    );
  }

  /**
   * Marquer une annonce comme vendue
   */
  markAsSold(id: string): Observable<Annonce> {
    return this.updateAnnonce(id, { status: 'SOLD' });
  }

  /**
   * Renouveler une annonce
   */
  renewAnnonce(id: string): Observable<Annonce> {
    return this.http.post<{ success: boolean; data: { annonce: any } }>(
      `${this.API_URL}/annonces/${id}/renew`,
      {}
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          return this.mapAnnonceFromApi(response.data.annonce);
        }
        throw new Error('Erreur lors du renouvellement');
      })
    );
  }

  /**
   * Récupérer les statistiques du vendeur
   */
  getSellerStats(): Observable<{
    totalAnnonces: number;
    annoncesActives: number;
    annoncesEnAttente: number;
    annoncesVendues: number;
    vuesTotales: number;
    contactsTotal: number;
    tauxConversion: number;
    revenusTotal: number;
  }> {
    return this.http.get<{ success: boolean; data: any }>(
      `${this.API_URL}/annonces/seller/stats`
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          return response.data;
        }
        throw new Error('Erreur lors de la récupération des statistiques');
      }),
      catchError(() => of({
        totalAnnonces: 0,
        annoncesActives: 0,
        annoncesEnAttente: 0,
        annoncesVendues: 0,
        vuesTotales: 0,
        contactsTotal: 0,
        tauxConversion: 0,
        revenusTotal: 0
      }))
    );
  }

  /**
   * Récupérer les métriques de performance
   */
  getSellerMetrics(): Observable<{
    vues: number;
    contacts: number;
    favoris: number;
    performance: Array<{
      date: string;
      vues: number;
      contacts: number;
      ventes: number;
    }>;
  }> {
    return this.http.get<{ success: boolean; data: any }>(
      `${this.API_URL}/annonces/seller/metrics`
    ).pipe(
      map(response => {
        if (response.success && response.data) {
          return response.data;
        }
        throw new Error('Erreur lors de la récupération des métriques');
      }),
      catchError(() => of({
        vues: 0,
        contacts: 0,
        favoris: 0,
        performance: []
      }))
    );
  }

  /**
   * Observer les annonces
   */
  getAnnonces$(): Observable<Annonce[]> {
    return this.annonces$.asObservable();
  }

  /**
   * Observer l'état de chargement
   */
  getLoading$(): Observable<boolean> {
    return this.loading$.asObservable();
  }

  /**
   * Observer les erreurs
   */
  getError$(): Observable<string | null> {
    return this.error$.asObservable();
  }

  /**
   * Mapper les données depuis l'API
   */
  private mapAnnonceFromApi(apiAnnonce: any): Annonce {
    return {
      id: apiAnnonce.id,
      title: apiAnnonce.title,
      description: apiAnnonce.description,
      price: apiAnnonce.price,
      category: apiAnnonce.category || { id: '', name: 'Non catégorisé' },
      location: apiAnnonce.location,
      condition: apiAnnonce.condition,
      status: apiAnnonce.status,
      images: apiAnnonce.images || [],
      views: apiAnnonce.views || 0,
      contactCount: apiAnnonce.contactCount || 0,
      isNegotiable: apiAnnonce.isNegotiable || false,
      isDelivery: apiAnnonce.isDelivery || false,
      deliveryPrice: apiAnnonce.deliveryPrice,
      createdAt: new Date(apiAnnonce.createdAt),
      updatedAt: new Date(apiAnnonce.updatedAt),
      expiresAt: apiAnnonce.expiresAt ? new Date(apiAnnonce.expiresAt) : undefined
    };
  }

  /**
   * Obtenir le message d'erreur
   */
  private getErrorMessage(error: any): string {
    if (error.error?.message) {
      return error.error.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'Une erreur inattendue s\'est produite';
  }
}