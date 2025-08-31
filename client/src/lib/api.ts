import { Holding } from "@shared/schema";
import { holdingsCache, setCompaniesCache, getCompaniesCache, isCompaniesCacheStale } from '@/lib/cache';
import { Company } from "@/types";

// API configuration for Go backend integration
export const GO_BACKEND_URL = import.meta.env.VITE_GO_BACKEND_URL || 'http://localhost:3000';


export type Broker = {
	UserName: string;
	Password: string;
	Salt: string;
	Email: string;
	FirstName: string;
	LastName: string;
	Age: number;
	Gender: string;
	Country: string;
	MobileNumber: string;
	TotalInvestment: number;
	Holdings: Holding[];
}

export interface StockHolding {
  id: string;
  symbol: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  brokerId: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  country: string;
  mobileNumber: string;
  holdings: Holding[];
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  broker_id: string;
  name: string;
}

export interface RefreshTokenResponse {
  access_token: string;
}

// Helper function to get auth headers
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };

}

// Authentication endpoints
export const goApi = {
  // Public endpoints
  async signup(data: SignupRequest): Promise<Broker> {
    console.log('Making signup request to:', `${GO_BACKEND_URL}/signup`);
    console.log('Signup data being sent:', JSON.stringify(data, null, 2));
    
    const response = await fetch(`${GO_BACKEND_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Signup response error:', response.status, response.statusText);
      console.error('Error response body:', errorText);
      throw new Error(`Signup failed: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const responseData = await response.json();
    console.log('Signup response data:', responseData);
    return responseData;
  },

  async login(data: LoginRequest): Promise<LoginResponse> {
    console.log('Making login request to:', `${GO_BACKEND_URL}/login`);
    console.log('Login data being sent:', JSON.stringify(data, null, 2));
    
    const response = await fetch(`${GO_BACKEND_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Login response error:', response.status, response.statusText);
      console.error('Error response body:', errorText);
      throw new Error(`Login failed: ${response.status} ${response.statusText} - ${errorText}`);
    }
    
    const responseData = await response.json();
    console.log('Login response data:', responseData);
    return responseData;
  },

  async refreshToken(): Promise<{ accessToken: string }> {
    const refreshToken = localStorage.getItem('refreshToken');
    const response = await fetch(`${GO_BACKEND_URL}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    return response.json();
  },

  // Protected endpoints
  async getBroker(): Promise<Broker> {
    const response = await fetch(`${GO_BACKEND_URL}/broker`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    const data = await response.json();
    console.log(data);
    return data;
  },

  async updateBroker(data: Partial<Broker>): Promise<Broker> {
    const response = await fetch(`${GO_BACKEND_URL}/broker`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async deleteBroker(): Promise<void> {
    const response = await fetch(`${GO_BACKEND_URL}/broker`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return response.json();
  },

  async getStockDetails(symbol: string): Promise<Holding> {
    try {
      // First check cache
      const cachedHoldings = holdingsCache.getHoldings();
      if (cachedHoldings) {
        const cachedHolding = cachedHoldings.find((h: Holding) => h.stock_symbol === symbol);
        if (cachedHolding) return cachedHolding;
      }

      const response = await fetch(`${GO_BACKEND_URL}/stocks/${symbol}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      const stockMap = await response.json() as Record<string, Holding>;
      const data = stockMap[symbol];
      if (!data) {
        throw new Error(`No data found for symbol: ${symbol}`);
      }
      return { ...data, stock_symbol: symbol };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  async getStockHoldings(): Promise<Holding[]> {
    // Check cache first
    const cachedHoldings = holdingsCache.getHoldings();
    if (cachedHoldings && !holdingsCache.isStale()) {
      return cachedHoldings;
    }

    const response = await fetch(`${GO_BACKEND_URL}/stocks`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    const holdings = await response.json();
    
    // Update cache
    holdingsCache.setHoldings(holdings);
    
    return holdings;
  },

  async addStockHolding(data: Omit<Holding, 'id' | 'brokerId'>): Promise<Holding> {
    const response = await fetch(`${GO_BACKEND_URL}/stocks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    const newHolding = await response.json();
    
    // Update cache with new holding
    const cachedHoldings = holdingsCache.getHoldings();
    if (cachedHoldings) {
      holdingsCache.setHoldings([...cachedHoldings, newHolding]);
    }
    
    return newHolding;
  },
  async getStockCSVData(symbol: string,historical_file_url:string): Promise<string> {
    const response = await fetch(`${GO_BACKEND_URL}/stocks/chart?url=${encodeURIComponent(historical_file_url)}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.text();
  },

      async logout(): Promise<void> {
    const response = await fetch(`${GO_BACKEND_URL}/logout`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return response.json();
  },
};

// Node backend for companies list (maps server payload -> {name, market, symbol})
function resolveNodeBaseUrl(baseUrl?: string): string {
  if (baseUrl) return baseUrl;
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return GO_BACKEND_URL;
}

export const nodeApi = {
  async fetchCompanies(baseUrl?: string): Promise<Company[]> {
    const url = `${resolveNodeBaseUrl(baseUrl)}/companies`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error(`Failed to fetch companies: ${response.status}`);

    const data = await response.json();

    // Try to resolve array payload from various common wrappers
    const tryArrays: any[] = [
      data,
      data?.companies,
      data?.Companies,
      data?.data,
      data?.Data,
      data?.result,
      data?.results,
      data?.items,
      data?.Items,
      data?.rows,
      data?.Rows,
    ];
    let rawList: any[] | null = null;
    for (const candidate of tryArrays) {
      if (Array.isArray(candidate) && candidate.length >= 0) {
        rawList = candidate;
        break;
      }
    }
    if (!rawList) rawList = [];

    // Helper to read keys case-insensitively
    const getKey = (obj: any, keys: string[]): any => {
      if (!obj || typeof obj !== 'object') return undefined;
      const lowerMap: Record<string, any> = Object.create(null);
      for (const k of Object.keys(obj)) lowerMap[k.toLowerCase()] = obj[k];
      for (const k of keys) {
        const val = lowerMap[k.toLowerCase()];
        if (val !== undefined) return val;
      }
      return undefined;
    };

    const companies: Company[] = rawList
      .map((c) => {
        const symbol = getKey(c, ['symbol', 'ticker', 'stock_symbol', 'code']);
        const name = getKey(c, ['name', 'companyName', 'company_name']);
        const market = getKey(c, ['market', 'exchange']);
        if (!symbol || !name) return null;
        return {
          symbol: String(symbol),
          name: String(name),
          market: market ? String(market) : '',
        } as Company;
      })
      .filter((c): c is Company => Boolean(c));

    if (companies.length > 0) setCompaniesCache(companies);
    return companies;
  },

  async getCompaniesCached(baseUrl?: string): Promise<Company[]> {
    const cached = getCompaniesCache();
    if (Array.isArray(cached) && cached.length > 0 && !isCompaniesCacheStale()) return cached;
    return this.fetchCompanies(baseUrl);
  },
};