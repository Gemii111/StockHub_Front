import type { Holding } from '@shared/schema';
import type { PortfolioSummary, MarketIndex, TopGainer, RecentTransaction, UserProfile } from '@/types';

export const mockUser: UserProfile = {
  id: 1,
  firstName: 'Ahmed',
  lastName: 'Hassan',
  email: 'ahmed.hassan@example.com',
  profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100'
};

export const mockHoldings: Holding[] = [
  {
    id: 1,
    brokerId: 1,
    company_name: 'Apple Inc.',
    market: 'NASDAQ',
    stock_symbol: 'AAPL',
    quantity: 50,
    buying_price: 148.20,
    latest_price: 150.75,
    total_investment: 7410.00,
    current_value: 7537.50,
    profit: 127.50,
    profit_percent: 1.72,
    change: 2.55,
    change_percentage: 1.72,
    open: 149.50,
    close: 150.75,
    high: 151.20,
    low: 148.90,
    historical_high: 182.94,
    historical_low: 124.17,
    volume: 52430000,
    turnover: 7902450000,
    status: 'active',
    last_updated: new Date()
  },
  {
    id: 2,
    brokerId: 1,
    company_name: 'Tesla Inc.',
    market: 'NASDAQ',
    stock_symbol: 'TSLA',
    quantity: 25,
    buying_price: 245.80,
    latest_price: 238.45,
    total_investment: 6145.00,
    current_value: 5961.25,
    profit: -183.75,
          profit_percent: -2.99,
    change: -7.35,
    change_percentage: -2.99,
    open: 242.10,
    close: 238.45,
    high: 243.50,
    low: 236.80,
    historical_high: 409.97,
    historical_low: 101.81,
    volume: 89430000,
    turnover: 21320000000,
    status: 'active',
    last_updated: new Date()
  },
  {
    id: 3,
    brokerId: 1,
    company_name: 'Microsoft Corp.',
    market: 'NASDAQ',
    stock_symbol: 'MSFT',
    quantity: 30,
    buying_price: 335.20,
    latest_price: 342.85,
    total_investment: 10056.00,
    current_value: 10285.50,
    profit: 229.50,
    profit_percent: 2.28,
    change: 7.65,
    change_percentage: 2.28,
    open: 338.90,
    close: 342.85,
    high: 344.20,
    low: 337.15,
    historical_high: 384.30,
    historical_low: 213.43,
    volume: 28740000,
    turnover: 9850000000,
    status: 'active',
    last_updated: new Date()
  },
  {
    id: 4,
    brokerId: 1,
    company_name: 'Alphabet Inc.',
    market: 'NASDAQ',
    stock_symbol: 'GOOGL',
    quantity: 15,
    buying_price: 128.75,
    latest_price: 132.20,
    total_investment: 1931.25,
    current_value: 1983.00,
    profit: 51.75,
          profit_percent: 2.68,
    change: 3.45,
    change_percentage: 2.68,
    open: 130.10,
    close: 132.20,
    high: 133.45,
    low: 129.80,
    historical_high: 151.55,
    historical_low: 83.34,
    volume: 31250000,
    turnover: 4130000000,
    status: 'active',
    last_updated: new Date()
  }
];

export const mockPortfolioSummary: PortfolioSummary = {
  totalValue: 125430.50,
  totalInvestment: 118750.00,
  totalProfit: 6680.50,
  profitPercentage: 5.63,
  dayChange: 1245.20,
  dayChangePercentage: 1.01
};

export const mockMarketIndices: MarketIndex[] = [
  {
    name: 'S&P 500',
    symbol: 'SPX',
    value: 4567.89,
    change: 38.74,
    changePercentage: 0.85
  },
  {
    name: 'NASDAQ',
    symbol: 'IXIC',
    value: 14123.45,
    change: 157.83,
    changePercentage: 1.12
  },
  {
    name: 'Dow Jones',
    symbol: 'DJI',
    value: 34678.12,
    change: -79.56,
    changePercentage: -0.23
  }
];

export const mockTopGainers: TopGainer[] = [
  {
    symbol: 'NVDA',
    companyName: 'NVIDIA Corp.',
    price: 456.78,
    changePercentage: 5.67
  },
  {
    symbol: 'AMD',
    companyName: 'Advanced Micro',
    price: 112.34,
    changePercentage: 4.23
  },
  {
    symbol: 'META',
    companyName: 'Meta Platforms',
    price: 298.45,
    changePercentage: 3.89
  }
];

export const mockRecentTransactions: RecentTransaction[] = [
  {
    id: '1',
    type: 'buy',
    symbol: 'AAPL',
    quantity: 10,
    price: 150.25,
    amount: 1502.50,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
  },
  {
    id: '2',
    type: 'sell',
    symbol: 'TSLA',
    quantity: 5,
    price: 238.45,
    amount: 1192.25,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
  },
  {
    id: '3',
    type: 'dividend',
    symbol: 'MSFT',
    amount: 15.30,
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
  }
];
