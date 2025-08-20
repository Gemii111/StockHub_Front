import { Card, CardContent } from '@/components/ui/card';
import { Wallet, PieChart, TrendingUp, ArrowUp } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { formatCurrency } from '@/lib/currency';
import type { PortfolioSummary } from '@/types';

interface PortfolioOverviewProps {
  summary: PortfolioSummary;
  market?: string;
}

export function PortfolioOverview({ summary, market = 'USD' }: PortfolioOverviewProps) {
  const { t } = useLanguage();

  const cards = [
    {
      title: t('portfolio.total_value'),
      value: formatCurrency(summary.totalValue, market),
      icon: Wallet,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600'
    },
    {
      title: t('portfolio.total_investment'),
      value: formatCurrency(summary.totalInvestment, market),
      icon: PieChart,
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600'
    },
    {
      title: t('portfolio.profit_loss'),
      value: `${summary.totalProfit >= 0 ? '+' : ''}${formatCurrency(Math.abs(summary.totalProfit), market)}`,
      icon: TrendingUp,
      iconBg: 'bg-green-100',
      iconColor: 'text-profit',
      extra: `${summary.profitPercentage >= 0 ? '+' : ''}${summary.profitPercentage.toFixed(2)}%`,
      extraColor: summary.profitPercentage >= 0 ? 'text-profit' : 'text-loss'
    },
    {
      title: t('portfolio.profit_percentage'),
      value: `${summary.profitPercentage >= 0 ? '+' : ''}${summary.profitPercentage.toFixed(2)}%`,
      icon: ArrowUp,
      iconBg: summary.profitPercentage >= 0 ? 'bg-green-100' : 'bg-red-100',
      iconColor: summary.profitPercentage >= 0 ? 'text-profit' : 'text-loss',
      extra: `${summary.profitPercentage >= 0 ? '+' : ''}${summary.profitPercentage.toFixed(2)}%`,
      extraColor: summary.profitPercentage >= 0 ? 'text-profit' : 'text-loss'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mb-1">
                    {card.value}
                  </p>
                  {card.extra && (
                    <p className={`text-sm ${card.extraColor}`}>
                      {card.extra}
                    </p>
                  )}
                </div>
                <div className={`w-12 h-12 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
