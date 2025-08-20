import type { Holding } from '@shared/schema';
import type { Company, SearchResult } from '@/types';

interface CacheState {
  holdings: Holding[] | null;
  lastUpdated: Date | null;
}

class HoldingsCache {
  private static instance: HoldingsCache;
  private state: CacheState = {
    holdings: null,
    lastUpdated: null
  };
  
  private constructor() {}
  
  public static getInstance(): HoldingsCache {
    if (!HoldingsCache.instance) {
      HoldingsCache.instance = new HoldingsCache();
    }
    return HoldingsCache.instance;
  }
  
  public setHoldings(holdings: Holding[]) {
    this.state.holdings = holdings;
    this.state.lastUpdated = new Date();
  }
  
  public getHoldings(): Holding[] | null {
    return this.state.holdings;
  }
  
  public getLastUpdated(): Date | null {
    return this.state.lastUpdated;
  }
  
  public clear() {
    this.state.holdings = null;
    this.state.lastUpdated = null;
  }
  
  public isStale(maxAge: number = 120000): boolean { // Default 2 minutes
    if (!this.state.lastUpdated) return true;
    const now = new Date();
    return now.getTime() - this.state.lastUpdated.getTime() > maxAge;
  }
}

export const holdingsCache = HoldingsCache.getInstance();

// Companies cache with localStorage persistence for autocomplete
interface CompaniesCachePayload {
  companies: Company[];
  updatedAt: number; // epoch ms
}

const COMPANIES_CACHE_KEY = 'companies_cache_v1';

export function setCompaniesCache(companies: Company[]) {
  console.log("Saving companies:", companies);
  const payload: CompaniesCachePayload = {
    companies,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(COMPANIES_CACHE_KEY, JSON.stringify(payload));
  } catch {}
}

export function getCompaniesCache(): Company[] | null {
  try {
    const raw = localStorage.getItem(COMPANIES_CACHE_KEY);
    if (!raw) return null;
    const payload = JSON.parse(raw) as CompaniesCachePayload;
    return payload.companies || null;
  } catch {
    return null;
  }
}

export function isCompaniesCacheStale(maxAgeMs: number = 7 * 24 * 60 * 60 * 1000): boolean {
  try {
    const raw = localStorage.getItem(COMPANIES_CACHE_KEY);
    if (!raw) return true;
    const payload = JSON.parse(raw) as CompaniesCachePayload;
    return Date.now() - payload.updatedAt > maxAgeMs;
  } catch {
    return true;
  }
}

export function clearCompaniesCache() {
  try {
    localStorage.removeItem(COMPANIES_CACHE_KEY);
  } catch {}
} 