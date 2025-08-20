import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, Globe, Building2, DollarSign, BarChart3 } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { AuthModal } from '@/components/AuthModal';

interface MarketData {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  high: number;
  low: number;
}

interface MarketIndex {
  name: string;
  value: number;
  change: number;
  changePercent: number;
  country: string;
}

export default function Markets() {
  const { t, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState('EGX');

  const marketIndices: MarketIndex[] = [
    { name: 'EGX 30', value: 18250.45, change: 125.30, changePercent: 0.69, country: 'Egypt' },
    { name: 'EGX 70', value: 3420.80, change: -15.60, changePercent: -0.45, country: 'Egypt' },
    { name: 'TADAWUL', value: 12150.25, change: 85.75, changePercent: 0.71, country: 'Saudi Arabia' },
    { name: 'ADX General', value: 9850.15, change: 45.20, changePercent: 0.46, country: 'UAE' },
  ];

  const egyptStocks: MarketData[] = [
    { name: 'Commercial International Bank', symbol: 'COMI', price: 45.50, change: 1.25, changePercent: 2.82, volume: '2.5M', marketCap: '85.2B', high: 46.00, low: 44.80 },
    { name: 'Eastern Company', symbol: 'EAST', price: 12.30, change: -0.35, changePercent: -2.77, volume: '1.8M', marketCap: '24.6B', high: 12.65, low: 12.15 },
    { name: 'Talaat Moustafa Group', symbol: 'TMGH', price: 28.75, change: 0.85, changePercent: 3.05, volume: '3.2M', marketCap: '65.4B', high: 29.10, low: 27.90 },
    { name: 'El Sewedy Electric', symbol: 'SWDY', price: 15.60, change: 0.40, changePercent: 2.63, volume: '1.5M', marketCap: '18.7B', high: 15.85, low: 15.20 },
  ];

  const saudiStocks: MarketData[] = [
    { name: 'Saudi Aramco', symbol: '2222', price: 32.45, change: 0.65, changePercent: 2.04, volume: '15.2M', marketCap: '2.1T', high: 32.80, low: 31.80 },
    { name: 'Al Rajhi Bank', symbol: '1120', price: 85.20, change: -1.30, changePercent: -1.50, volume: '4.8M', marketCap: '255.6B', high: 86.50, low: 84.90 },
    { name: 'Saudi Basic Industries', symbol: '2010', price: 92.30, change: 2.10, changePercent: 2.33, volume: '2.1M', marketCap: '246.2B', high: 93.00, low: 90.20 },
  ];

  const uaeStocks: MarketData[] = [
    { name: 'First Abu Dhabi Bank', symbol: 'FAB', price: 18.45, change: 0.25, changePercent: 1.37, volume: '8.5M', marketCap: '126.4B', high: 18.60, low: 18.20 },
    { name: 'Emirates NBD', symbol: 'EMIRATESNBD', price: 15.80, change: -0.15, changePercent: -0.94, volume: '3.2M', marketCap: '108.3B', high: 15.95, low: 15.65 },
    { name: 'ADNOC Distribution', symbol: 'ADNOCDIST', price: 4.25, change: 0.05, changePercent: 1.19, volume: '12.8M', marketCap: '42.5B', high: 4.30, low: 4.20 },
  ];

  const getMarketStocks = () => {
    switch (selectedMarket) {
      case 'TADAWUL': return saudiStocks;
      case 'ADX': return uaeStocks;
      default: return egyptStocks;
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const formatVolume = (volume: string) => volume;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {t('nav.markets')}
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Real-time market data from Egypt, Saudi Arabia, and UAE
          </p>
        </div>

        {/* Market Indices Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {marketIndices.map((index) => (
            <Card key={index.name} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{index.name}</CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {index.country}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(index.value)}
                  </div>
                  <div className={`flex items-center gap-1 ${
                    index.change >= 0 ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {index.change >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    <span className="font-medium">
                      {index.change >= 0 ? '+' : ''}{formatPrice(index.change)} ({index.changePercent}%)
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Market Tabs */}
        <Tabs value={selectedMarket} onValueChange={setSelectedMarket} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="EGX" className="flex items-center gap-2">
              <Globe size={16} />
              Egypt (EGX)
            </TabsTrigger>
            <TabsTrigger value="TADAWUL" className="flex items-center gap-2">
              <Building2 size={16} />
              Saudi (TADAWUL)
            </TabsTrigger>
            <TabsTrigger value="ADX" className="flex items-center gap-2">
              <DollarSign size={16} />
              UAE (ADX)
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedMarket}>
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 size={20} />
                  Top Stocks - {selectedMarket}
                </CardTitle>
                <CardDescription>
                  Real-time stock prices and market data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-emerald-100 dark:border-emerald-800">
                        <th className="text-left py-3 px-2 font-semibold">Company</th>
                        <th className="text-right py-3 px-2 font-semibold">Price</th>
                        <th className="text-right py-3 px-2 font-semibold">Change</th>
                        <th className="text-right py-3 px-2 font-semibold">Volume</th>
                        <th className="text-right py-3 px-2 font-semibold">Market Cap</th>
                        <th className="text-center py-3 px-2 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getMarketStocks().map((stock) => (
                        <tr key={stock.symbol} className="border-b border-gray-100 dark:border-gray-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20">
                          <td className="py-4 px-2">
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {stock.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {stock.symbol}
                              </div>
                            </div>
                          </td>
                          <td className="text-right py-4 px-2">
                            <div className="font-bold text-gray-900 dark:text-white">
                              {formatPrice(stock.price)}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              H: {formatPrice(stock.high)} L: {formatPrice(stock.low)}
                            </div>
                          </td>
                          <td className={`text-right py-4 px-2 ${
                            stock.change >= 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}>
                            <div className="font-semibold">
                              {stock.change >= 0 ? '+' : ''}{formatPrice(stock.change)}
                            </div>
                            <div className="text-sm">
                              ({stock.changePercent}%)
                            </div>
                          </td>
                          <td className="text-right py-4 px-2 text-gray-600 dark:text-gray-300">
                            {formatVolume(stock.volume)}
                          </td>
                          <td className="text-right py-4 px-2 text-gray-600 dark:text-gray-300">
                            {stock.marketCap}
                          </td>
                          <td className="text-center py-4 px-2">
                            <div className="flex gap-2 justify-center">
                              {isAuthenticated ? (
                                <>
                                  <Button 
                                    size="sm" 
                                    className="bg-emerald-600 hover:bg-emerald-700"
                                    onClick={() => window.location.href = `/trading?action=buy&symbol=${stock.symbol}&price=${stock.price}`}
                                  >
                                    Buy
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => window.location.href = `/dashboard?stock=${stock.symbol}`}
                                  >
                                    View
                                  </Button>
                                </>
                              ) : (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => setAuthModalOpen(true)}
                                >
                                  Login to Trade
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}