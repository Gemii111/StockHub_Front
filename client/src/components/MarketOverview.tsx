import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Minus, Eye, ChartLine } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { formatDistanceToNow } from 'date-fns';
import type { MarketIndex, TopGainer, RecentTransaction } from '@/types';
import type { SearchResult } from '@/types';

interface MarketOverviewProps {
  marketIndices: MarketIndex[];
  topGainers: TopGainer[];
  recentTransactions: RecentTransaction[];
  onBuyStocks?: () => void;
  onSellHoldings?: () => void;
  onAddToFavorites?: (stock: SearchResult) => void;
  stock: SearchResult | null;
}

export function MarketOverview({
  marketIndices,
  topGainers,
  recentTransactions,
  onBuyStocks,
  onSellHoldings,
  onAddToFavorites,
  stock
}: MarketOverviewProps) {
  const { t } = useLanguage();

  const getTransactionIcon = (type: RecentTransaction['type']) => {
    switch (type) {
      case 'buy':
        return <Plus className="text-profit w-3 h-3" />;
      case 'sell':
        return <Minus className="text-loss w-3 h-3" />;
      case 'dividend':
        return <ChartLine className="text-blue-600 w-3 h-3" />;
      default:
        return null;
    }
  };

  const getTransactionColor = (type: RecentTransaction['type']) => {
    switch (type) {
      case 'buy':
        return 'bg-green-100';
      case 'sell':
        return 'bg-red-100';
      case 'dividend':
        return 'bg-blue-100';
      default:
        return 'bg-gray-100';
    }
  };

  const getTransactionText = (transaction: RecentTransaction) => {
    switch (transaction.type) {
      case 'buy':
        return `Bought ${transaction.symbol}`;
      case 'sell':
        return `Sold ${transaction.symbol}`;
      case 'dividend':
        return 'Dividend Received';
      default:
        return '';
    }
  };

  const getTransactionDetails = (transaction: RecentTransaction) => {
    switch (transaction.type) {
      case 'buy':
      case 'sell':
        return `${transaction.quantity} shares at $${transaction.price?.toFixed(2)}`;
      case 'dividend':
        return `${transaction.symbol} - $${transaction.amount.toFixed(2)}`;
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Market Indices */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            {t('market.indices')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {marketIndices.map((index) => (
              <div key={index.symbol} className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-gray-900">{index.name}</div>
                  <div className="text-sm text-gray-500">{index.symbol}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">
                    {index.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className={`text-sm ${
                    index.changePercentage >= 0 ? 'text-profit' : 'text-loss'
                  }`}>
                    {index.changePercentage >= 0 ? '+' : ''}{index.changePercentage.toFixed(2)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Gainers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            {t('market.top_gainers')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topGainers.map((stock) => (
              <div key={stock.symbol} className="flex justify-between items-center">
                <div>
                  <div className="font-medium text-gray-900">{stock.symbol}</div>
                  <div className="text-sm text-gray-500">{stock.companyName}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900">
                    ${stock.price.toFixed(2)}
                  </div>
                  <div className="text-sm text-profit">
                    +{stock.changePercentage.toFixed(2)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            {t('market.recent_activity')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center space-x-3">
                <div className={`w-8 h-8 ${getTransactionColor(transaction.type)} rounded-full flex items-center justify-center`}>
                  {getTransactionIcon(transaction.type)}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {getTransactionText(transaction)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {getTransactionDetails(transaction)}
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  {formatDistanceToNow(transaction.timestamp, { addSuffix: true })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button 
              className="w-full bg-primary text-white hover:bg-primary-dark" 
              onClick={onBuyStocks}
            >
              <Plus className="w-4 h-4 mr-2" />
              {t('actions.buy')}
            </Button>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={onSellHoldings}
            >
              <Minus className="w-4 h-4 mr-2" />
              {t('actions.sell')}
            </Button>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => onAddToFavorites?.(stock as SearchResult)}
            >
              <Eye className="w-4 h-4 mr-2" />
              {t('actions.watchlist')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
