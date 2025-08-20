import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, BarChart3, Calendar, DollarSign } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface StockDataPoint {
  date: string;
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface StockChartProps {
  symbol: string;
  companyName: string;
  historical_url: string;
  onDataFetch: (symbol: string,historical_url:string) => Promise<string>;
}

export function StockChart({ symbol, companyName, historical_url, onDataFetch }: StockChartProps) {
  const { language } = useLanguage();
  const [timeframe, setTimeframe] = useState('1M');
  const [chartType, setChartType] = useState('line');
  const [isLoading, setIsLoading] = useState(false);
  const [currentData, setCurrentData] = useState('');

  // Parse CSV data into structured format
  const stockData = useMemo(() => {
    if (!currentData) return [];
    
    const lines = currentData.trim().split('\n');
    return lines.map(line => {
      const [dateStr, open, high, low, close, volume] = line.split(',');
      const timestamp = new Date(dateStr.replace('/', ' '));
      
      return {
        date: dateStr.split('/')[0],
        timestamp,
        open: parseFloat(open),
        high: parseFloat(high),
        low: parseFloat(low),
        close: parseFloat(close),
        volume: parseInt(volume),
      };
    }).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [currentData]);

  // Filter data based on timeframe
  const filteredData = useMemo(() => {
    if (!stockData.length) return [];
    
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (timeframe) {
      case '1W':
        cutoffDate.setDate(now.getDate() - 7);
        break;
      case '1M':
        cutoffDate.setMonth(now.getMonth() - 1);
        break;
      case '3M':
        cutoffDate.setMonth(now.getMonth() - 3);
        break;
      case '6M':
        cutoffDate.setMonth(now.getMonth() - 6);
        break;
      case '1Y':
        cutoffDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        return stockData;
    }
    
    return stockData.filter(point => point.timestamp >= cutoffDate);
  }, [stockData, timeframe]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!filteredData.length) return null;
    
    const currentPrice = filteredData[filteredData.length - 1]?.close || 0;
    const previousPrice = filteredData[filteredData.length - 2]?.close || currentPrice;
    const change = currentPrice - previousPrice;
    const changePercent = previousPrice !== 0 ? (change / previousPrice) * 100 : 0;
    
    const high = Math.max(...filteredData.map(d => d.high));
    const low = Math.min(...filteredData.map(d => d.low));
    const avgVolume = filteredData.reduce((sum, d) => sum + d.volume, 0) / filteredData.length;
    
    return {
      currentPrice,
      change,
      changePercent,
      high,
      low,
      avgVolume,
    };
  }, [filteredData]);

  // Auto-load data when component mounts
  useEffect(() => {
    handleFetchData();
  }, [symbol,historical_url]);

  const handleFetchData = async () => {
    setIsLoading(true);
    try {
      const newData = await onDataFetch(symbol,historical_url);
      setCurrentData(newData);
    } catch (error) {
      console.error('Failed to fetch stock data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="font-semibold">{new Date(label).toLocaleDateString()}</p>
          <div className="space-y-1 mt-2">
            <p className="text-sm">Open: <span className="font-medium">{formatPrice(data.open)}</span></p>
            <p className="text-sm">High: <span className="font-medium text-green-600">{formatPrice(data.high)}</span></p>
            <p className="text-sm">Low: <span className="font-medium text-red-600">{formatPrice(data.low)}</span></p>
            <p className="text-sm">Close: <span className="font-medium">{formatPrice(data.close)}</span></p>
            <p className="text-sm">Volume: <span className="font-medium">{formatVolume(data.volume)}</span></p>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    if (!filteredData.length) {
      return (
        <div className="h-64 flex items-center justify-center text-gray-500">
          No data available for the selected timeframe
        </div>
      );
    }

    switch (chartType) {
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatPrice(value)}
                domain={['dataMin - 1', 'dataMax + 1']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="close"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.2}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'line':
      default:
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatPrice(value)}
                domain={['dataMin - 1', 'dataMax + 1']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="close"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Stock Header with Statistics */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
      <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{symbol}</CardTitle>
              <CardDescription>{companyName}</CardDescription>
            </div>
            <Button
              onClick={handleFetchData}
              disabled={isLoading}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isLoading ? 'Loading...' : 'Refresh Data'}
            </Button>
          </div>
        </CardHeader>
        {stats && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatPrice(stats.currentPrice)}
                </div>
                <div className={`flex items-center justify-center gap-1 text-sm ${
                  stats.change >= 0 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {stats.change >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  {stats.change >= 0 ? '+' : ''}{formatPrice(stats.change)} ({stats.changePercent.toFixed(2)}%)
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">
                  {formatPrice(stats.high)}
                </div>
                <div className="text-sm text-gray-500">24h High</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-semibold text-red-600">
                  {formatPrice(stats.low)}
                </div>
                <div className="text-sm text-gray-500">24h Low</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatVolume(Math.round(stats.avgVolume))}
                </div>
                <div className="text-sm text-gray-500">Avg Volume</div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Chart Controls and Display */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 size={20} />
              Price Chart
            </CardTitle>
            
            <div className="flex flex-wrap gap-2">
              {/* Timeframe Selector */}
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-gray-500" />
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1W">1W</SelectItem>
                    <SelectItem value="1M">1M</SelectItem>
                    <SelectItem value="3M">3M</SelectItem>
                    <SelectItem value="6M">6M</SelectItem>
                    <SelectItem value="1Y">1Y</SelectItem>
                    <SelectItem value="ALL">All</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Chart Type Selector */}
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-gray-500" />
                <Select value={chartType} onValueChange={setChartType}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="line">Line</SelectItem>
                    <SelectItem value="area">Area</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>

      {/* Volume Chart */}
      {filteredData.length > 0 && (
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign size={20} />
              Volume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => formatVolume(value)}
                />
                <Tooltip 
                  formatter={(value: number) => [formatVolume(value), 'Volume']}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                />
                <Area
                  type="monotone"
                  dataKey="volume"
                  stroke="#6b7280"
                  fill="#6b7280"
                  fillOpacity={0.3}
                  strokeWidth={1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}