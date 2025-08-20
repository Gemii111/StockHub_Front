// Stock API service for fetching historical data
const GO_BACKEND_URL = import.meta.env.VITE_GO_BACKEND_URL || 'http://localhost:8080';

export interface StockHistoricalRequest {
  symbol: string;
  period?: string; // 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max
  interval?: string; // 1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 1d, 5d, 1wk, 1mo, 3mo
}

export interface StockDataResponse {
  data?: string; // CSV format data
  error?: string;
  symbol: string;
}

// Helper function to get auth headers
function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
}

export const stockApi = {
  // Fetch historical stock data in CSV format - matches your Go backend handler
  async getHistoricalData(request: StockHistoricalRequest): Promise<StockDataResponse> {
    try {
      const response = await fetch(`${GO_BACKEND_URL}/chart/${request.symbol}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get CSV data directly as text
      const csvData = await response.text();
      return {
        data: csvData,
        symbol: request.symbol,
      };
    } catch (error) {
      console.error('Failed to fetch historical data:', error);
      return {
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        symbol: request.symbol,
      };
    }
  },

  // Fetch real-time stock quote
  async getQuote(symbol: string): Promise<any> {
    try {
      const response = await fetch(`${GO_BACKEND_URL}/api/stocks/quote/${symbol}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to fetch quote:', error);
      return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
    }
  },

  // Search stocks by symbol or company name
  async searchStocks(query: string, market?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      params.append('q', query);
      if (market) params.append('market', market);

      const response = await fetch(`${GO_BACKEND_URL}/api/stocks/search?${params}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to search stocks:', error);
      return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
    }
  },
};