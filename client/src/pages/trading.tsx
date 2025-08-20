import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, Clock, CheckCircle, X } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { AuthModal } from '@/components/AuthModal';
import { useToast } from '@/hooks/use-toast';
import { goApi } from '@/lib/api';

interface Order {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  status: 'pending' | 'filled' | 'cancelled';
  timestamp: Date;
}

export default function Trading() {
  const { t, language } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('buy');
  const [selectedStock, setSelectedStock] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [orderType, setOrderType] = useState('market');
  const [ordersList, setOrdersList] = useState<Order[]>([]);

  // Initialize with URL parameters for pre-filled forms
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get('action');
    const symbol = urlParams.get('symbol');
    const urlQuantity = urlParams.get('quantity');
    const urlPrice = urlParams.get('price');

    if (action) setActiveTab(action);
    if (symbol) setSelectedStock(symbol);
    if (urlQuantity) setQuantity(urlQuantity);
    if (urlPrice) setPrice(urlPrice);

    // Initialize orders from your Go backend
    const sampleOrders: Order[] = [
      { id: '1', symbol: 'COMI', type: 'buy', quantity: 100, price: 45.50, status: 'filled', timestamp: new Date('2024-01-15T10:30:00') },
      { id: '2', symbol: 'EAST', type: 'sell', quantity: 50, price: 12.30, status: 'pending', timestamp: new Date('2024-01-15T11:15:00') },
      { id: '3', symbol: 'TMGH', type: 'buy', quantity: 75, price: 28.75, status: 'filled', timestamp: new Date('2024-01-15T14:20:00') },
    ];
    setOrdersList(sampleOrders);
  }, []);

  const stocks = [
    { symbol: 'COMI', name: 'Commercial International Bank', price: 45.50, change: 1.25, changePercent: 2.82 },
    { symbol: 'EAST', name: 'Eastern Company', price: 12.30, change: -0.35, changePercent: -2.77 },
    { symbol: 'TMGH', name: 'Talaat Moustafa Group', price: 28.75, change: 0.85, changePercent: 3.05 },
    { symbol: 'SWDY', name: 'El Sewedy Electric', price: 15.60, change: 0.40, changePercent: 2.63 },
  ];

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      return;
    }

    if (!selectedStock || !quantity || (orderType === 'limit' && !price)) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // Create new order and add to list
      const newOrder: Order = {
        id: Date.now().toString(),
        symbol: selectedStock,
        type: activeTab as 'buy' | 'sell',
        quantity: parseInt(quantity),
        price: parseFloat(price) || 0,
        status: 'pending',
        timestamp: new Date()
      };

      setOrdersList(prev => [newOrder, ...prev]);

      toast({
        title: "Order Placed",
        description: `${activeTab.toUpperCase()} order for ${quantity} shares of ${selectedStock} has been placed`,
      });

      // Reset form
      setSelectedStock('');
      setQuantity('');
      setPrice('');
    } catch (error) {
      toast({
        title: "Order Failed",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCancelOrder = (orderId: string) => {
    setOrdersList(prev => 
      prev.map(order => 
        order.id === orderId 
          ? { ...order, status: 'cancelled' as const }
          : order
      )
    );
    
    toast({
      title: "Order Cancelled",
      description: "Order has been successfully cancelled",
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'filled': return <CheckCircle size={16} className="text-green-600" />;
      case 'pending': return <Clock size={16} className="text-yellow-600" />;
      case 'cancelled': return <AlertCircle size={16} className="text-red-600" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'filled': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
        <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="text-2xl">Trading Platform</CardTitle>
                <CardDescription>
                  Access advanced trading features and manage your portfolio
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Please log in to access the trading platform and place orders.
                  </AlertDescription>
                </Alert>
                <Button 
                  onClick={() => setAuthModalOpen(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  Login to Start Trading
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Trading Platform
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Welcome back, {user?.FirstName}! Place orders and manage your trades.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Trading Panel */}
          <div className="lg:col-span-2">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign size={20} />
                  Place Order
                </CardTitle>
                <CardDescription>
                  Buy or sell stocks in the Egyptian market
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="buy" className="text-emerald-600">Buy</TabsTrigger>
                    <TabsTrigger value="sell" className="text-red-600">Sell</TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="stock">Stock Symbol</Label>
                        <Select value={selectedStock} onValueChange={setSelectedStock}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a stock" />
                          </SelectTrigger>
                          <SelectContent>
                            {stocks.map((stock) => (
                              <SelectItem key={stock.symbol} value={stock.symbol}>
                                {stock.symbol} - {stock.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="orderType">Order Type</Label>
                        <Select value={orderType} onValueChange={setOrderType}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="market">Market Order</SelectItem>
                            <SelectItem value="limit">Limit Order</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="quantity">Quantity</Label>
                        <Input
                          id="quantity"
                          type="number"
                          placeholder="Number of shares"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                        />
                      </div>

                      {orderType === 'limit' && (
                        <div className="space-y-2">
                          <Label htmlFor="price">Limit Price</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            placeholder="Price per share"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                          />
                        </div>
                      )}
                    </div>

                    {selectedStock && (
                      <Card className="border-emerald-200 dark:border-emerald-700">
                        <CardContent className="pt-4">
                          {(() => {
                            const stock = stocks.find(s => s.symbol === selectedStock);
                            if (!stock) return null;
                            
                            return (
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="font-semibold">{stock.name}</div>
                                  <div className="text-sm text-gray-500">{stock.symbol}</div>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-bold">{formatPrice(stock.price)}</div>
                                  <div className={`flex items-center gap-1 text-sm ${
                                    stock.change >= 0 ? 'text-emerald-600' : 'text-red-600'
                                  }`}>
                                    {stock.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                    {stock.change >= 0 ? '+' : ''}{formatPrice(stock.change)} ({stock.changePercent}%)
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    )}

                    <Button 
                      onClick={handlePlaceOrder}
                      className={`w-full ${
                        activeTab === 'buy' 
                          ? 'bg-emerald-600 hover:bg-emerald-700' 
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      Place {activeTab.toUpperCase()} Order
                    </Button>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Market Watch */}
          <div>
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
              <CardHeader>
                <CardTitle>Market Watch</CardTitle>
                <CardDescription>Live stock prices</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stocks.map((stock) => (
                    <div key={stock.symbol} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                      <div>
                        <div className="font-semibold text-sm">{stock.symbol}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{formatPrice(stock.price)}</div>
                      </div>
                      <div className={`text-right text-sm ${
                        stock.change >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {stock.change >= 0 ? '+' : ''}{stock.changePercent}%
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Order History */}
        <Card className="mt-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
          <CardHeader>
            <CardTitle>Order History</CardTitle>
            <CardDescription>Your recent trading activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-emerald-100 dark:border-emerald-800">
                    <th className="text-left py-3 px-2 font-semibold">Symbol</th>
                    <th className="text-left py-3 px-2 font-semibold">Type</th>
                    <th className="text-right py-3 px-2 font-semibold">Quantity</th>
                    <th className="text-right py-3 px-2 font-semibold">Price</th>
                    <th className="text-center py-3 px-2 font-semibold">Status</th>
                    <th className="text-right py-3 px-2 font-semibold">Time</th>
                    <th className="text-center py-3 px-2 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 dark:border-gray-700">
                      <td className="py-3 px-2 font-medium">{order.symbol}</td>
                      <td className="py-3 px-2">
                        <Badge variant={order.type === 'buy' ? 'default' : 'destructive'}>
                          {order.type.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="text-right py-3 px-2">{order.quantity}</td>
                      <td className="text-right py-3 px-2">{formatPrice(order.price)}</td>
                      <td className="text-center py-3 px-2">
                        <div className="flex items-center justify-center gap-1">
                          {getStatusIcon(order.status)}
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                      </td>
                      <td className="text-right py-3 px-2 text-sm text-gray-500">
                        {order.timestamp.toLocaleString()}
                      </td>
                      <td className="text-center py-3 px-2">
                        {order.status === 'pending' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleCancelOrder(order.id)}
                            className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                          >
                            <X size={14} />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}