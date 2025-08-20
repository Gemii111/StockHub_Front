export interface PortfolioSummary {
  totalValue: number;
  totalInvestment: number;
  totalProfit: number;
  profitPercentage: number;

}

export interface MarketIndex {
  name: string;
  symbol: string;
  value: number;
  change: number;
  changePercentage: number;
}

export interface TopGainer {
  symbol: string;
  companyName: string;
  price: number;
  changePercentage: number;
}

export interface RecentTransaction {
  id: string;
  type: 'buy' | 'sell' | 'dividend';
  symbol: string;
  quantity?: number;
  price?: number;
  amount: number;
  timestamp: Date;
}

export interface SearchResult {
  symbol: string;
  companyName: string;
  market: string;
  price: number;
  changePercentage: number;
}
export interface Company{
  name:string
  market:string
  symbol:string
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
}

export type Language = 'en' | 'ar';

export interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}
