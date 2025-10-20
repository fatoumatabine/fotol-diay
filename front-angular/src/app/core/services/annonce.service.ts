import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, delay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Annonce,
  CreateAnnonceRequest,
  UpdateAnnonceRequest,
  AnnoncesResponse,
  SearchFilters
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class AnnonceService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Récupérer toutes les annonces avec filtres
   */
  getAnnonces(filters: SearchFilters = {}): Observable<any> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get(`${this.API_URL}/annonces`, {
      params,
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    })
      .pipe(
        map((response: any) => {
          console.log('📡 Réponse API reçue:', response);
          if (response && response.data) {
            return response.data;
          } else {
            console.error('❌ Structure de réponse inattendue:', response);
            throw new Error('Format de réponse invalide');
          }
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer une annonce par son ID
   */
  getAnnonceById(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/annonces/${id}`)
      .pipe(
        map((response: any) => response.data.annonce),
        catchError(this.handleError)
      );
  }

  /**
   * Créer une nouvelle annonce
   */
  createAnnonce(annonceData: CreateAnnonceRequest): Observable<any> {
    const formData = new FormData();

    // Ajouter les données texte
    Object.entries(annonceData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'images' && Array.isArray(value)) {
          // Gérer les images
          value.forEach((file, index) => {
            formData.append(`images`, file);
          });
        } else {
          formData.append(key, value.toString());
        }
      }
    });

    return this.http.post(`${this.API_URL}/annonces`, formData)
      .pipe(
        map((response: any) => response.data.annonce),
        catchError(this.handleError)
      );
  }

  /**
   * Mettre à jour une annonce
   */
  updateAnnonce(id: string, annonceData: UpdateAnnonceRequest): Observable<any> {
    return this.http.put(`${this.API_URL}/annonces/${id}`, annonceData)
      .pipe(
        map((response: any) => response.data.annonce),
        catchError(this.handleError)
      );
  }

  /**
   * Supprimer une annonce
   */
  deleteAnnonce(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/annonces/${id}`)
      .pipe(
        map(() => void 0),
        catchError(this.handleError)
      );
  }

  /**
    * Récupérer les annonces de l'utilisateur connecté
    */
   getMyAnnonces(filters: SearchFilters = {}): Observable<any> {
     let params = new HttpParams();

     Object.entries(filters).forEach(([key, value]) => {
       if (value !== undefined && value !== null && value !== '') {
         params = params.set(key, value.toString());
       }
     });

     return this.http.get(`${this.API_URL}/annonces/user/annonces`, { params })
       .pipe(catchError(this.handleError));
   }

   /**
    * Récupérer les annonces du vendeur (pour le dashboard)
    */
   getSellerAnnonces(page: number = 1, limit: number = 5): Observable<any> {
     let params = new HttpParams()
       .set('page', page.toString())
       .set('limit', limit.toString());

     return this.http.get(`${this.API_URL}/annonces/user/annonces`, { params })
       .pipe(catchError(this.handleError));
   }

  /**
   * Rechercher des annonces
   */
  searchAnnonces(query: string, filters: SearchFilters = {}): Observable<any> {
    let params = new HttpParams().set('q', query);

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get(`${this.API_URL}/annonces/search`, { params })
      .pipe(
        map((response: any) => response.data.annonces),
        catchError(this.handleError)
      );
  }

  /**
   * Incrémenter le compteur de vues d'une annonce
   */
  incrementViews(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/annonces/${id}/view`, {})
      .pipe(
        map(() => void 0),
        catchError(this.handleError)
      );
  }

  /**
   * Récupérer les catégories
   */
  getCategories(): Observable<any> {
    // Données mockées pour les catégories
    const mockCategories = [
      {
        id: 'cat1',
        name: 'Électronique',
        description: 'Téléphones, ordinateurs, tablettes et accessoires',
        isActive: true,
        sortOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        count: 234
      },
      {
        id: 'cat2',
        name: 'Immobilier',
        description: 'Appartements, maisons, terrains et locaux commerciaux',
        isActive: true,
        sortOrder: 2,
        createdAt: new Date(),
        updatedAt: new Date(),
        count: 156
      },
      {
        id: 'cat3',
        name: 'Véhicules',
        description: 'Voitures, motos, pièces détachées et accessoires',
        isActive: true,
        sortOrder: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
        count: 89
      },
      {
        id: 'cat4',
        name: 'Mode & Beauté',
        description: 'Vêtements, chaussures, sacs, bijoux et cosmétiques',
        isActive: true,
        sortOrder: 4,
        createdAt: new Date(),
        updatedAt: new Date(),
        count: 345
      },
      {
        id: 'cat5',
        name: 'Maison & Jardin',
        description: 'Meubles, électroménager, décoration et jardinage',
        isActive: true,
        sortOrder: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
        count: 178
      },
      {
        id: 'cat6',
        name: 'Emploi & Services',
        description: 'Offres d\'emploi, services à domicile et prestations',
        isActive: true,
        sortOrder: 6,
        createdAt: new Date(),
        updatedAt: new Date(),
        count: 67
      }
    ];

    return of(mockCategories).pipe(delay(200));
  }

  /**
   * Gestionnaire d'erreurs
   */
  private handleError = (error: any) => {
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
            errorMessage = 'Annonce non trouvée';
            break;
          case 500:
            errorMessage = 'Erreur serveur interne';
            break;
        }
      }
    }

    return new Observable(observer => {
      observer.error(new Error(errorMessage));
    });
  };

  /**
   * Récupérer les statistiques du vendeur
   */
  getSellerStats(): Observable<any> {
    return this.http.get(`${this.API_URL}/annonces/seller/stats`).pipe(
      map((response: any) => response.data),
      catchError(this.handleError)
    );
  }

  /**
   * Récupérer les métriques de performance
   */
  getSellerMetrics(): Observable<any> {
    return this.http.get(`${this.API_URL}/annonces/seller/metrics`).pipe(
      map((response: any) => response.data),
      catchError(this.handleError)
    );
  }

  /**
   * Obtenir les statistiques d'une annonce spécifique
   */
  getAnnonceStats(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/annonces/${id}/stats`).pipe(
      map((response: any) => response.data),
      catchError(this.handleError)
    );
  }

  /**
   * Marquer une annonce comme vendue
   */
  markAsSold(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/annonces/${id}/sold`, {}).pipe(
      map((response: any) => response.data.annonce),
      catchError(this.handleError)
    );
  }

  /**
   * Renouveler une annonce
   */
  renewAnnonce(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/annonces/${id}/renew`, {}).pipe(
      map((response: any) => response.data.annonce),
      catchError(this.handleError)
    );
  }

  /**
   * Promouvoir une annonce
   */
  promoteAnnonce(id: string, promotionType: 'premium' | 'spotlight' | 'urgent'): Observable<any> {
    return this.http.post(`${this.API_URL}/annonces/${id}/promote`, { promotionType }).pipe(
      map((response: any) => response.data.annonce),
      catchError(this.handleError)
    );
  }

  /**
   * Créer une annonce avec fichiers
   */
  createAnnonceWithFiles(formData: FormData): Observable<any> {
    return this.http.post(`${this.API_URL}/annonces/multiple`, formData)
      .pipe(
        map((response: any) => response.data.annonce),
        catchError(this.handleError)
      );
  }
}