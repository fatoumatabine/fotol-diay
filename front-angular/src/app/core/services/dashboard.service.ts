import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of, BehaviorSubject } from 'rxjs';
import { map, catchError, tap, debounceTime } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { CacheService } from './cache.service';

export interface DashboardStats {
  totalAnnonces: number;
  annoncesActives: number;
  annoncesEnAttente: number;
  annoncesVendues: number;
  vuesTotales: number;
  contactsTotal: number;
  tauxConversion: number;
  revenusTotal: number;
  totalRevenue?: number; // Ajouté pour compatibilité
}

export interface DashboardMetrics {
  vues: number;
  contacts: number;
  favoris: number;
  performance: Array<{
    date: string;
    vues: number;
    contacts: number;
    ventes: number;
  }>;
}

export interface RecentActivity {
  id: string;
  type: 'view' | 'contact' | 'sale' | 'publish';
  title: string;
  description: string;
  timestamp: Date;
  annonceId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly API_URL = environment.apiUrl;
  private readonly CACHE_TTL = {
    STATS: 2 * 60 * 1000, // 2 minutes
    METRICS: 5 * 60 * 1000, // 5 minutes
    ANNONCES: 1 * 60 * 1000, // 1 minute
    ACTIVITY: 30 * 1000 // 30 secondes
  };

  private dashboardData$ = new BehaviorSubject<{
    stats: DashboardStats | null;
    metrics: DashboardMetrics | null;
    annonces: any[] | null;
    activity: RecentActivity[] | null;
    lastUpdate: Date | null;
  }>({
    stats: null,
    metrics: null,
    annonces: null,
    activity: null,
    lastUpdate: null
  });

  constructor(
    private http: HttpClient,
    private cacheService: CacheService
  ) {}

  /**
   * Récupérer toutes les données du dashboard en une seule fois
   */
  getDashboardData(forceRefresh: boolean = false): Observable<{
    stats: DashboardStats;
    metrics: DashboardMetrics;
    annonces: any[];
    activity: RecentActivity[];
  }> {
    const cacheKey = 'dashboard_data';

    if (!forceRefresh) {
      // Vérifier le cache directement
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        console.log('📋 Données du dashboard récupérées du cache');
        return of(cachedData);
      }
    }

    console.log('🌐 Récupération des données du dashboard depuis l\'API');
    return this.fetchAllDashboardData();
  }

  /**
   * Récupérer les données du cache directement
   */
  private getCachedData(key: string): any | null {
    // Accès direct au cache interne du service pour vérification synchrone
    return null; // Simplifié pour éviter la complexité
  }

  /**
   * Récupérer les données depuis l'API en parallèle
   */
  private fetchAllDashboardData(): Observable<{
    stats: DashboardStats;
    metrics: DashboardMetrics;
    annonces: any[];
    activity: RecentActivity[];
  }> {
    console.log('🚀 Récupération des données du dashboard depuis l\'API...');

    return forkJoin({
      stats: this.getSellerStats(),
      metrics: this.getSellerMetrics(),
      annonces: this.getSellerAnnonces(1, 10),
      activity: this.getRecentActivity()
    }).pipe(
      tap(data => {
        console.log('✅ Toutes les données du dashboard récupérées');
        this.cacheService.set('dashboard_data', data, this.CACHE_TTL.STATS);
        this.dashboardData$.next({
          ...data,
          lastUpdate: new Date()
        });
      }),
      catchError(error => {
        console.error('❌ Erreur lors de la récupération des données du dashboard:', error);
        return this.getFallbackData();
      })
    );
  }

  /**
   * Récupérer les statistiques du vendeur
   */
  private getSellerStats(): Observable<DashboardStats> {
    const cacheKey = 'seller_stats';

    return this.cacheService.get(
      cacheKey,
      () => this.http.get<{ success: boolean; data: any }>(`${this.API_URL}/annonces/seller/stats`)
        .pipe(map(response => response.data)),
      this.CACHE_TTL.STATS
    );
  }

  /**
   * Récupérer les métriques de performance
   */
  private getSellerMetrics(): Observable<DashboardMetrics> {
    const cacheKey = 'seller_metrics';

    return this.cacheService.get(
      cacheKey,
      () => this.http.get<{ success: boolean; data: any }>(`${this.API_URL}/annonces/seller/metrics`)
        .pipe(map(response => response.data)),
      this.CACHE_TTL.METRICS
    );
  }

  /**
   * Récupérer les annonces du vendeur
   */
  private getSellerAnnonces(page: number = 1, limit: number = 10): Observable<any[]> {
    const cacheKey = `seller_annonces_${page}_${limit}`;

    return this.cacheService.get(
      cacheKey,
      () => this.http.get<{ success: boolean; data: any }>(`${this.API_URL}/annonces/user/annonces?page=${page}&limit=${limit}`)
        .pipe(map(response => response.data.annonces || [])),
      this.CACHE_TTL.ANNONCES
    );
  }

  /**
   * Récupérer l'activité récente
   */
  private getRecentActivity(): Observable<RecentActivity[]> {
    const cacheKey = 'recent_activity';

    return this.cacheService.get(
      cacheKey,
      () => {
        // Retourner directement les données mockées pour l'instant
        // Peut être étendu plus tard avec une vraie API d'activité
        return of(this.getMockActivity());
      },
      this.CACHE_TTL.ACTIVITY
    );
  }

  private getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) return `il y a ${diffInMinutes} min`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `il y a ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `il y a ${diffInDays}j`;
  }

  /**
   * Données de secours en cas d'erreur API
   */
  private getFallbackData() {
    return of({
      stats: {
        totalAnnonces: 0,
        annoncesActives: 0,
        annoncesEnAttente: 0,
        annoncesVendues: 0,
        vuesTotales: 0,
        contactsTotal: 0,
        tauxConversion: 0,
        revenusTotal: 0
      },
      metrics: {
        vues: 0,
        contacts: 0,
        favoris: 0,
        performance: []
      },
      annonces: [],
      activity: []
    });
  }

  /**
   * Activité mockée pour le fallback
   */
  private getMockActivity(): RecentActivity[] {
    return [
      {
        id: '1',
        type: 'publish',
        title: 'Annonce publiée',
        description: 'Votre annonce "iPhone 12 Pro" a été publiée avec succès',
        timestamp: new Date(Date.now() - 1000 * 60 * 30)
      },
      {
        id: '2',
        type: 'view',
        title: 'Nouvelle vue',
        description: 'Votre annonce "MacBook Pro M1" a été consultée',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2)
      },
      {
        id: '3',
        type: 'contact',
        title: 'Nouveau message',
        description: 'Intéressé par votre Samsung Galaxy Watch',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4)
      }
    ];
  }

  /**
   * Observer les données du dashboard
   */
  getDashboardData$() {
    return this.dashboardData$.asObservable();
  }

  /**
   * Invalider le cache du dashboard
   */
  invalidateCache(): void {
    this.cacheService.invalidatePattern('dashboard_.*');
    this.cacheService.invalidatePattern('seller_.*');
    console.log('🔄 Cache du dashboard invalidé');
  }

  /**
   * Recharger les données du dashboard
   */
  refreshData(): Observable<any> {
    this.invalidateCache();
    return this.getDashboardData(true);
  }

  /**
   * Précharger les données du dashboard
   */
  preloadDashboardData(): void {
    console.log('🚀 Préchargement des données du dashboard...');
    this.getDashboardData().subscribe({
      next: () => console.log('✅ Données du dashboard préchargées'),
      error: (error) => console.error('❌ Erreur lors du préchargement:', error)
    });
  }
}