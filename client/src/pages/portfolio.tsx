import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { PortfolioOverview } from '@/components/PortfolioOverview';
import { HoldingsTable } from '@/components/HoldingsTable';
import { AuthModal } from '@/components/AuthModal';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { goApi } from '@/lib/api';
import { holdingsCache } from '@/lib/cache';
import {
  mockPortfolioSummary,
  mockHoldings
} from '@/lib/mockData';
import type { Holding } from '@shared/schema';
import type { PortfolioSummary } from '@/types';
import type { StockHolding } from '@/lib/api';
import { PortfolioAIAnalysis } from '@/components/PortfolioAIAnalysis';

export default function Portfolio() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [holdings, setHoldings] = useState<Holding[]>(mockHoldings);
  const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary>(mockPortfolioSummary);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();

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
    const fetchPortfolioData = async () => {
      if (!isAuthenticated || !user) return;
      
      setIsLoading(true);
      try {
        // First check cache
        const cachedHoldings = holdingsCache.getHoldings();
        if (cachedHoldings && !holdingsCache.isStale()) {
          setHoldings(cachedHoldings);
          setPortfolioSummary(calculatePortfolioSummary(cachedHoldings));
          setIsLoading(false);
          return;
        }
        
        // Then check user's cached broker data
        if (user?.Holdings && user?.Holdings.length > 0) {
          holdingsCache.setHoldings(user.Holdings);
          setHoldings(user.Holdings);
          setPortfolioSummary(calculatePortfolioSummary(user.Holdings));
          setIsLoading(false);
          return;
        }
        
        // Finally fetch from API
        const apiHoldings = await goApi.getStockHoldings();
        if (apiHoldings && apiHoldings.length > 0) {
          setHoldings(apiHoldings);
          setPortfolioSummary(calculatePortfolioSummary(apiHoldings));
        } else {
          // Fallback to mock data if no holdings found
          setHoldings(mockHoldings);
          setPortfolioSummary(mockPortfolioSummary);
        }
      } catch (error) {
        console.error('Error fetching portfolio data:', error);
        // Fallback to mock data on error
        setHoldings(mockHoldings);
        setPortfolioSummary(mockPortfolioSummary);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPortfolioData();
  }, [isAuthenticated, user]);

  const handleViewStock = (holding: Holding) => {
    console.log('View stock:', holding);
    // TODO: Navigate to stock detail page
    window.location.href = `/stock/${holding.stock_symbol}`;
  };

  const handleSellStock = (holding: Holding) => {
    console.log('Sell stock:', holding);
    // TODO: Open sell modal  
    window.location.href = `/trading?action=sell&symbol=${holding.stock_symbol}&quantity=${holding.quantity}&price=${holding.latest_price}`;
  };

  const handleExportHoldings = () => {
    if (!holdings.length) return;
    const csvData = mockHoldings.map(holding => [
      holding.stock_symbol,
      holding.company_name,
      holding.quantity,
      holding.buying_price,
      holding.latest_price,
      holding.current_value,
      holding.profit_percent
    ]);
    
    const csvContent = [
      ['Symbol', 'Company', 'Quantity', 'Buy Price', 'Current Price', 'Profit', 'Profit %'],
      ...csvData
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio_holdings.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleSignIn = () => {
    setAuthModalOpen(true);
  };

  // Redirect to dashboard if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
        <Header onAuthModalOpen={handleSignIn} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-9V6m0 0V4m0 2h2m-2 0H10" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {t('auth.signin_access')}
              </h2>
              <p className="text-gray-600 mb-6">
                You need to sign in to view your portfolio and manage your investments.
              </p>
              <button
                onClick={handleSignIn}
                className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors"
              >
                {t('auth.get_started')}
              </button>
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
        <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t('nav.portfolio')}
          </h1>
          <p className="text-gray-600">
            Track your investments and monitor portfolio performance
          </p>
        </div>

        <PortfolioOverview summary={portfolioSummary} market={holdings[0]?.market || 'EGX'} />
        
        <div className="mt-8">
          <HoldingsTable
            holdings={holdings}
            onViewStock={handleViewStock}
            onSellStock={handleSellStock}
            onExport={handleExportHoldings}
          />
        </div>
      </main>
        {/* AI Portfolio Analysis */}
        <PortfolioAIAnalysis 
          holdings={holdings} 
          portfolioSummary={portfolioSummary} 
        />
      <AuthModal 
        open={authModalOpen} 
        onOpenChange={setAuthModalOpen} 
      />
    </div>
  );
}