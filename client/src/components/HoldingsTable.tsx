import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download, Eye, MinusCircle, ArrowUpDown } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { formatCurrency } from '@/lib/currency';
import type { Holding } from '@shared/schema';

interface HoldingsTableProps {
  holdings: Holding[];
  onViewStock?: (holding: Holding) => void;
  onSellStock?: (holding: Holding) => void;
  onExport?: () => void;
}

type SortField = 'symbol' | 'quantity' | 'profit';
type SortDirection = 'asc' | 'desc';

export function HoldingsTable({ 
  holdings, 
  onViewStock, 
  onSellStock, 
  onExport 
}: HoldingsTableProps) {
  const { t } = useLanguage();
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<SortField>('symbol');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedHoldings = [...holdings].sort((a, b) => {
    let aValue: number | string = '';
    let bValue: number | string = '';

    switch (sortField) {
      case 'symbol':
        aValue = a.stock_symbol;
        bValue = b.stock_symbol;
        break;
      case 'quantity':
        aValue = a.quantity;
        bValue = b.quantity;
        break;
      case 'profit':
        aValue = a.profit;
        bValue = b.profit;
        break;
      default:
        return 0;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    return sortDirection === 'asc' 
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });

  const paginatedHoldings = sortedHoldings.slice(0, pageSize);

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-semibold text-gray-900">
            {t('holdings.title')}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead 
                  className="cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('symbol')}
                >
                  <div className="flex items-center">
                    {t('holdings.symbol')}
                    <ArrowUpDown className="w-3 h-3 ml-1" />
                  </div>
                </TableHead>
                <TableHead>{t('holdings.company')}</TableHead>
                <TableHead 
                  className="text-right cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('quantity')}
                >
                  <div className="flex items-center justify-end">
                    {t('holdings.quantity')}
                    <ArrowUpDown className="w-3 h-3 ml-1" />
                  </div>
                </TableHead>
                <TableHead className="text-right">{t('holdings.buying_price')}</TableHead>
                <TableHead className="text-right">{t('holdings.current_price')}</TableHead>
                <TableHead 
                  className="text-right cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('profit')}
                >
                  <div className="flex items-center justify-end">
                    {t('holdings.profit_percentage')}
                    <ArrowUpDown className="w-3 h-3 ml-1" />
                  </div>
                </TableHead>
                <TableHead className="text-right">{t('holdings.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedHoldings.map((holding) => (
                <TableRow key={holding.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="font-medium text-gray-900">
                      {holding.stock_symbol}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-900">{holding.company_name}</div>
                    <div className="text-sm text-gray-500">{holding.market}</div>
                  </TableCell>
                  <TableCell className="text-right text-sm text-gray-900">
                    {holding.quantity}
                  </TableCell>
                  <TableCell className="text-right text-sm text-gray-900">
                    {formatCurrency(holding.buying_price, holding.market)}
                  </TableCell>
                  <TableCell className="text-right text-sm text-gray-900">
                    {formatCurrency(holding.latest_price, holding.market)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className={`text-sm font-medium ${
                      holding.profit >= 0 ? 'text-profit' : 'text-loss'
                    }`}>
                      {holding.profit >= 0 ? '+' : ''}{formatCurrency(Math.abs(holding.profit), holding.market)}
                    </div>
                    <div className={`text-xs ${
                      holding.profit_percent >= 0 ? 'text-profit' : 'text-loss'
                    }`}>
                      {holding.profit_percent >= 0 ? '+' : ''}{holding.profit_percent.toFixed(2)}%
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewStock?.(holding)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onSellStock?.(holding)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <MinusCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">Showing</span>
              <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(parseInt(value))}>
                <SelectTrigger className="w-16 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-700">of {holdings.length} holdings</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
