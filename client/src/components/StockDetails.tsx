import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowLeft, 
  Plus, 
  Eye,
  BarChart3,
  Calendar,
  DollarSign,
  Heart
} from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { formatCurrency } from '@/lib/currency';
import { Holding } from '@shared/schema';
import { StockChart } from './StockChart';
import { goApi } from '@/lib/api';
import { useFavorites } from '@/hooks/useFavorites';
import { StockAIAnalysis } from './StockAIAnalysis';

interface StockDetailsProps {
  stock: Holding;
  onBack: () => void;
  onAddToWatchlist?: () => void;
  onBuyStock?: () => void;
}  

export function StockDetails({ stock, onBack, onAddToWatchlist, onBuyStock }: StockDetailsProps) {
  const { t } = useLanguage();
  const { addToFavorites, isFavorite, isLoading } = useFavorites();
  // Extended mock data for stock details
  const stockDetails = {
    ...stock,
    open: stock.open,
    close: stock.close,
    high: stock.high,
    low: stock.low,
    volume: stock.volume,
    marketCap: stock.market_cap,
    peRatio: stock.pe_ratio,
    dividendYield: stock.profit_percent,
    week52High: stock.historical_high,
    week52Low: stock.historical_low,
    avgVolume: stock.volume,
    pbRatio: stock.pb_ratio,
    eps: stock.eps, 
    book: stock.book,
    assetsGrowth: stock.assets_growth,
    par: stock.par,
    currencySubunit: stock.currency_subunit,
    exchange: stock.exchange,
    code: stock.code,
    frquarter: stock.frquarter,
    fryear: stock.fryear,
    frlastUpdate: stock.frlast_update,
    
    // beta: stock.beta,
    // eps: stock.price / stock.pe_ratio,
    description: `${stock.company_name} is a leading company in the ${stock.market} market, known for innovation and strong financial performance.`
  };

  const isPositive = stock.change_percentage >= 0;

  const formatVolume = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
    return value.toLocaleString();
  };
// Function to fetch CSV data directly from your Go backend streaming endpoint
const handleFetchHistoricalData = async (symbol: string,historical_file_url:string): Promise<string> => {
  try {
    const csvData = await goApi.getStockCSVData(symbol,historical_file_url);
    return csvData;
  } catch (error) {
    console.error('Failed to fetch CSV data:', error);
    throw error;
  }
};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('back_to_dashboard')}</span>
        </Button>
        
        <div className="flex items-center space-x-2">
        <Button 
            variant="outline" 
            onClick={() => addToFavorites({
              symbol: stock.stock_symbol,
              companyName: stock.company_name,
              market: stock.market,
            })}
            disabled={isLoading || isFavorite(stock.stock_symbol)}
            className={isFavorite(stock.stock_symbol) ? "bg-red-50 border-red-200 text-red-600" : ""}
          >
            <Heart className={`w-4 h-4 mr-2 ${isFavorite(stock.stock_symbol) ? 'fill-red-500 text-red-500' : ''}`} />
            {isFavorite(stock.stock_symbol) ? 'Added to Favorites' : 'Add to Favorites'}
          </Button>
          
          <Button className="bg-primary hover:bg-primary-dark" onClick={onBuyStock}>
            <Plus className="w-4 h-4 mr-2" />
            {t('buy_stock')}
          </Button>
        </div>
      </div>

      {/* Stock Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{stock.company_name}</h1>
              <div className="flex items-center space-x-3 mt-1">
                <span className="text-xl font-semibold text-gray-600">{stock.stock_symbol}</span>
                <Badge variant="outline">{stock.market}</Badge>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-gray-900">
                {formatCurrency(stock.latest_price, stock.market)}
              </div>
              <div className={`flex items-center mt-1 ${isPositive ? 'text-profit' : 'text-loss'}`}>
                {isPositive ? (
                  <TrendingUp className="w-4 h-4 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 mr-1" />
                )}
                <span className="font-semibold">
                  {isPositive ? '+' : ''}{stock.change_percentage.toFixed(2)}%
                </span>
                <span className="ml-2">
                  ({isPositive ? '+' : ''}{formatCurrency(stock.latest_price * stock.change_percentage / 100, stock.market)})
                </span>
              </div>
            </div>
          </div>
          
          <p className="text-gray-600 text-sm">{stockDetails.description}</p>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('open')}</p>
                <p className="text-lg font-semibold">{formatCurrency(stock.open, stock.market)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('high')}</p>
                <p className="text-lg font-semibold text-profit">{formatCurrency(stock.high, stock.market)}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('low')}</p>
                <p className="text-lg font-semibold text-loss">{formatCurrency(stock.low, stock.market)}</p>
              </div>
              <TrendingDown className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('volume')}</p>
                <p className="text-lg font-semibold">{formatVolume(stock.volume)}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Market Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Market Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('market_cap')}</span>
                <span className="font-semibold">
  {stockDetails.marketCap?.toLocaleString('en-US')}
</span>              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('pe_ratio')}</span>
                <span className="font-semibold">{stockDetails.peRatio}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('eps')}</span>
                <span className="font-semibold">{stockDetails.eps}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('dividend_yield')}</span>
                <span className="font-semibold">{stockDetails.dividendYield}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('beta')}</span>
                <span className="font-semibold">0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('avg_volume')}</span>
                <span className="font-semibold">{formatVolume(stockDetails.avgVolume)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 52 Week Range */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              52 Week Range
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('52_week_high')}</span>
                <span className="font-semibold text-profit">{formatCurrency(stock.historical_high, stock.market)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('52_week_low')}</span>
                <span className="font-semibold text-loss">{formatCurrency(stock.historical_low, stock.market)}</span>
              </div>
              
              {/* Price Range Indicator */}
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>{formatCurrency(stock.historical_low, stock.market)}</span>
                  <span>{formatCurrency(stock.historical_high, stock.market)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full relative"
                    style={{ 
                      width: `${((stock.latest_price - stock.historical_low) / (stock.historical_high - stock.historical_low)) * 100}%` 
                    }}
                  >
                    <div className="absolute right-0 top-0 w-3 h-3 bg-primary rounded-full transform translate-x-1/2 -translate-y-0.5"></div>
                  </div>
                </div>
                <div className="text-center mt-2 text-sm text-gray-600">
                  {t('current')}: {formatCurrency(stock.latest_price, stock.market)}
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-3">{t('performance_vs_52w_range')}</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('from_52w_low')}</span>
                    <span className={`font-semibold ${((stock.latest_price - stock.historical_low) / stock.historical_low * 100) >= 0 ? 'text-profit' : 'text-loss'}`}>
                      +{(((stock.latest_price - stock.historical_low) / stock.historical_low) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">{t('from_52w_high')}</span>
                    <span className={`font-semibold ${((stock.latest_price - stock.historical_high) / stock.historical_high * 100) >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {(((stock.latest_price - stock.historical_high) / stock.historical_high) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Historical Price Chart */}
      <div className="mt-8">
        <StockChart 
          symbol={stock.stock_symbol}
          companyName={stock.company_name}
          historical_url={stock.historical_file_url}
          onDataFetch={handleFetchHistoricalData}
        />
      </div>
      <StockAIAnalysis  stock={{
        symbol: stock.stock_symbol,
        companyName: stock.company_name,
        price: stock.latest_price,
        changePercentage: stock.change_percentage,
        market: stock.market,
      }} />
    </div>
  );
}