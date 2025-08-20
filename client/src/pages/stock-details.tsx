import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { Header } from '@/components/Header';
import { StockDetails } from '@/components/StockDetails';
import { AuthModal } from '@/components/AuthModal';
import { goApi } from '@/lib/api';
import type { Holding } from '@shared/schema';
import type { SearchResult } from '@/types';

export default function StockDetailsPage() {
  const [, params] = useRoute('/stock/:symbol');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [stockDetails, setStockDetails] = useState<Holding | null>(null);
  const [selectedStock, setSelectedStock] = useState<SearchResult | null>(null);

  useEffect(() => {
    const fetchStockDetails = async () => {
      if (params?.symbol) {
        try {
          const response = await goApi.getStockDetails(params.symbol);
          
          if (response) {
            
            setStockDetails(response);
            setSelectedStock({
              symbol: response.stock_symbol || params.symbol,
              companyName: response.company_name || 'Unknown Company',
              market: response.market || 'Unknown Market',
              price: response.latest_price   || 0,
              changePercentage: response.change_percentage || 0
              
            });
          } else {
            console.error('No data in response:', response);
            // Set fallback data
            const fallbackStock = {
              symbol: params.symbol,
              companyName: 'Loading...',
              market: 'Unknown',
              price: 0,
              changePercentage: 0
            };
            setSelectedStock(fallbackStock);
            setStockDetails({
              id: 0,                      
              brokerId: null,
              company_name: 'Loading...',
              market: 'Unknown',
              stock_symbol: params.symbol,
              quantity: 0,
              buying_price: 0,
              latest_price: 0,
              total_investment: 0,
              current_value: 0,
              profit: 0,
              profit_percent: 0,
              change: 0,
              change_percentage: 0,
              open: 0,
              close: 0,
              high: 0,
              low: 0,
              historical_high: 0,
              historical_low: 0,
              volume: 0,
              turnover: 0,
              status: 'loading',
              last_updated: new Date(),
              pe_ratio: 0,
              pb_ratio: 0,
              eps: 0,
              book: 0,
              market_cap: 0,
              assets_growth: 0,
              par: 0,
              currency_subunit: 'Unknown',
              exchange: 'Unknown',
              code: 'Unknown',
              frquarter: 'Unknown',
              fryear: 'Unknown',
              frlast_update: new Date(),
              historical_file_url: 'Unknown'
            });
          }
        } catch (error) {
          console.error('Error fetching stock details:', error);
        }
      }
    };
    fetchStockDetails();
  }, [params?.symbol]);

  if (!selectedStock || !stockDetails) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <StockDetails
          stock={stockDetails}
          onBack={() => window.history.back()}
          onAddToWatchlist={() => {}}
          onBuyStock={() => {}}
        />
      </main>
      <AuthModal 
        open={authModalOpen} 
        onOpenChange={setAuthModalOpen} 
      />
    </div>
  );
} 