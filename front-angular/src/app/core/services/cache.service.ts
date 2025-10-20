import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { tap, shareReplay } from 'rxjs/operators';

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number; // Time To Live en millisecondes
}

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, CacheEntry>();
  private pendingRequests = new Map<string, Observable<any>>();
  private cacheStatus$ = new BehaviorSubject<{[key: string]: boolean}>({});

  constructor() {
    // Nettoyer le cache toutes les 5 minutes
    setInterval(() => this.cleanExpiredEntries(), 5 * 60 * 1000);
  }

  /**
   * Récupérer des données du cache ou exécuter la fonction
   */
  get<T>(
    key: string,
    fetcher: () => Observable<T>,
    ttl: number = 5 * 60 * 1000 // 5 minutes par défaut
  ): Observable<T> {
    const cached = this.cache.get(key);

    // Vérifier si les données sont encore valides
    if (cached && this.isValid(cached)) {
      console.log(`📋 Cache HIT: ${key}`);
      this.cacheStatus$.next({ ...this.cacheStatus$.value, [key]: true });
      return of(cached.data);
    }

    // Vérifier s'il y a déjà une requête en cours
    if (this.pendingRequests.has(key)) {
      console.log(`⏳ Request PENDING: ${key}`);
      return this.pendingRequests.get(key)!;
    }

    // Nouvelle requête
    console.log(`🌐 Cache MISS: ${key}`);
    this.cacheStatus$.next({ ...this.cacheStatus$.value, [key]: false });

    const request = fetcher().pipe(
      tap(data => {
        this.set(key, data, ttl);
        this.pendingRequests.delete(key);
      }),
      shareReplay(1)
    );

    this.pendingRequests.set(key, request);
    return request;
  }

  /**
   * Stocker des données en cache
   */
  set<T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      ttl
    };

    this.cache.set(key, entry);
    console.log(`💾 Cache SET: ${key} (TTL: ${ttl}ms)`);
  }

  /**
   * Invalider une entrée du cache
   */
  invalidate(key: string): void {
    this.cache.delete(key);
    this.pendingRequests.delete(key);
    console.log(`🗑️ Cache INVALIDATED: ${key}`);
  }

  /**
   * Invalider plusieurs entrées par pattern
   */
  invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.invalidate(key);
      }
    }
  }

  /**
   * Vider tout le cache
   */
  clear(): void {
    this.cache.clear();
    this.pendingRequests.clear();
    console.log('🧹 Cache CLEARED');
  }

  /**
   * Vérifier si une entrée est valide
   */
  private isValid(entry: CacheEntry): boolean {
    return (Date.now() - entry.timestamp) < entry.ttl;
  }

  /**
   * Nettoyer les entrées expirées
   */
  private cleanExpiredEntries(): void {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (!this.isValid(entry)) {
        this.cache.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`🧽 Cache CLEANED: ${cleanedCount} entrées expirées supprimées`);
    }
  }

  /**
   * Obtenir les statistiques du cache
   */
  getStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }

  /**
   * Observer le statut du cache
   */
  getCacheStatus(): Observable<{[key: string]: boolean}> {
    return this.cacheStatus$.asObservable();
  }
}