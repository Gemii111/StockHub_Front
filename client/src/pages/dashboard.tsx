import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Header } from '@/components/Header';
import { SearchSection } from '@/components/SearchSection';
import { PortfolioOverview } from '@/components/PortfolioOverview';
import { HoldingsTable } from '@/components/HoldingsTable';
import { MarketOverview } from '@/components/MarketOverview';
import { AuthModal } from '@/components/AuthModal';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { goApi } from '@/lib/api';
import { holdingsCache } from '@/lib/cache';
import type { Holding } from '@shared/schema';
import type { SearchResult, PortfolioSummary } from '@/types';

export default function Dashboard() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { addToFavorites, removeFromFavorites, favorites } = useFavorites();
  const [, setLocation] = useLocation();
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary>({
    totalValue: 0,
    totalInvestment: 0,
    totalProfit: 0,
    profitPercentage: 0,

  });

  const calculatePortfolioSummary = (holdings: Holding[]): PortfolioSummary => {
    const totalInvestment = holdings.reduce((sum: number, h: Holding) => sum + (h.quantity * h.buying_price), 0);
    const totalValue = holdings.reduce((sum: number, h: Holding) => sum + (h.quantity * h.latest_price), 0);
    const totalProfit = totalValue - totalInvestment;

    const profitPercentage = totalInvestment > 0 ? (totalProfit / totalInvestment) * 100 : 0;
    
    return {
      totalValue,
      totalInvestment,
      totalProfit,
      profitPercentage,
  
    };
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || !user) return;

      try {
        // First check cache
        const cachedHoldings = holdingsCache.getHoldings();
        if (cachedHoldings && !holdingsCache.isStale()) {
          setHoldings(cachedHoldings);
          setPortfolioSummary(calculatePortfolioSummary(cachedHoldings));
          return;
        }
        
        // Then check user's cached broker data
        if (user?.Holdings && user?.Holdings.length > 0) {
          holdingsCache.setHoldings(user.Holdings);
          setHoldings(user.Holdings);
          setPortfolioSummary(calculatePortfolioSummary(user.Holdings));
          return;
        }
        
        // Finally fetch from API
        const apiHoldings = await goApi.getStockHoldings();
        if (apiHoldings && apiHoldings.length > 0) {
          setHoldings(apiHoldings);
          setPortfolioSummary(calculatePortfolioSummary(apiHoldings));
        }
      } catch (error) {
        console.error('Error fetching holdings data:', error);
      }
    };

    fetchData();
  }, [isAuthenticated, user]);

  const handleSearchSelect = async (stock: SearchResult) => {
    console.log('Selected from search:', stock);

    setLocation(`/stock/${stock.symbol}`);
  };

  const handleViewStock = async (holding: Holding) => {
    console.log('View stock:', holding);
    try {
      const response = await goApi.getStockDetails(holding.stock_symbol);
      if (response) {
        setLocation(`/stock/${holding.stock_symbol}`);
      } else {
        console.error('Failed to fetch stock details:', response);
      }
    } catch (error) {
      console.error('Error fetching stock details:', error);
    }
  };

  const handleSellStock = (holding: Holding) => {
    console.log('Sell stock:', holding);
    window.location.href = `/trading?action=sell&symbol=${holding.stock_symbol}&quantity=${holding.quantity}&price=${holding.latest_price}`;
  };

  const handleExportHoldings = () => {
    console.log('Export holdings');
    const csvData = user?.Holdings.map(holding => [
      holding.stock_symbol,
      holding.company_name,
      holding.quantity,
      holding.buying_price,
      holding.latest_price,
      holding.profit,
      holding.profit_percent
    ]);
    
    const csvContent = [
      ['Symbol', 'Company', 'Quantity', 'Buy Price', 'Current Price', 'Profit', 'Profit %'],
      ...(csvData || [])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio_holdings.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };


  const handleBuyStocks = async () => {
    console.log('Buy stocks');
    try {
      // Example: await goApi.buyStock(symbol, quantity);
    } catch (error) {
      console.error('Error buying stock:', error);
    }
  };

  const handleSellHoldings = async () => {
    console.log('Sell holdings');
    try {
      // Example: await goApi.sellHoldings();
    } catch (error) {
      console.error('Error selling holdings:', error);
    }
  };
    const handleAddToFavorites = async (selectedStock: SearchResult) => {
    console.log('Add to favorites:', selectedStock);
    await addToFavorites({
      symbol: selectedStock.symbol,
      companyName: selectedStock.companyName,
      market: selectedStock.market,
    });
  };

  const handleSignIn = () => {
    setAuthModalOpen(true);
  };

  // Non-authenticated user view - only search
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
        <Header onAuthModalOpen={handleSignIn} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <SearchSection 
            onStockSelect={handleSearchSelect}
            isAuthenticated={isAuthenticated}
            onSignIn={handleSignIn}
          />
          
          <div className="mt-12 text-center">
            <div className="max-w-3xl mx-auto">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                {t('welcome.title')}
              </h3>
              <p className="text-gray-600 mb-8">
                {t('welcome.description')}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="text-2xl mb-2">🇪🇬</div>
                  <h4 className="font-semibold text-gray-900">Egypt (EGX)</h4>
                  <p className="text-sm text-gray-600">{t('market.egypt')}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="text-2xl mb-2">🇸🇦</div>
                  <h4 className="font-semibold text-gray-900">Saudi Arabia (TADAWUL)</h4>
                  <p className="text-sm text-gray-600">{t('market.saudi')}</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <div className="text-2xl mb-2">🇦🇪</div>
                  <h4 className="font-semibold text-gray-900">UAE (ADX)</h4>
                  <p className="text-sm text-gray-600">{t('market.uae')}</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <AuthModal 
          open={authModalOpen} 
          onOpenChange={setAuthModalOpen} 
        />
      </div>
    );
  }

  // Authenticated user view - full dashboard with real data
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SearchSection 
          onStockSelect={handleSearchSelect}
          isAuthenticated={isAuthenticated}
          onSignIn={handleSignIn}
        />
        
        <PortfolioOverview summary={portfolioSummary} market={user?.Holdings?.[0]?.market || 'USD'} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <HoldingsTable
              holdings={user?.Holdings || []}
              onViewStock={handleViewStock}
              onSellStock={handleSellStock}
              onExport={handleExportHoldings}
            />
          </div>
          
          <div>
            <MarketOverview
              marketIndices={[]} // This would come from the API
              topGainers={[]} // This would come from the API
              recentTransactions={[]} // This would come from the API
              onBuyStocks={handleBuyStocks}
              onSellHoldings={handleSellHoldings}
              onAddToFavorites={handleAddToFavorites}
              stock={null}   
            />
          </div>
        </div>
      </main>

      <AuthModal 
        open={authModalOpen} 
        onOpenChange={setAuthModalOpen} 
      />
    </div>
  );
}