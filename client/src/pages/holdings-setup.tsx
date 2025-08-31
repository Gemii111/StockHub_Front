import { useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { nodeApi, GO_BACKEND_URL } from '@/lib/api';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { goApi } from '@/lib/api';
import type { Company } from '@/types';
import { 
  TrendingUp, 
  Building2, 
  DollarSign, 
  Calculator, 
  CheckCircle,
  ArrowRight,
  Sparkles,
  Target,
  BarChart3,
  Globe,
  Shield
} from 'lucide-react';

export default function HoldingsSetupPage() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [market, setMarket] = useState<'EGX' | 'TADAWUL' | 'ADX'>('EGX');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companySymbol, setCompanySymbol] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [quantity, setQuantity] = useState<number>(0);
  const [buyingPrice, setBuyingPrice] = useState<number>(0);

  useEffect(() => {
    (async () => {
      const list = await nodeApi.getCompaniesCached(GO_BACKEND_URL);
      setCompanies(Array.isArray(list) ? list : []);
    })();
  }, []);

  const companiesForMarket = useMemo(() => {
    return companies.filter((c) => !c.market || c.market === market);
  }, [companies, market]);

  useEffect(() => {
    // Clear selection when market changes
    setCompanySymbol('');
    setCompanyName('');
  }, [market]);

  const totalInvestment = useMemo(() => {
    const q = Number(quantity) || 0;
    const p = Number(buyingPrice) || 0;
    return q * p;
  }, [quantity, buyingPrice]);

  // Redirect to signup if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/signup');
    }
  }, [isAuthenticated, setLocation]);

  const handleSubmit = async () => {
    if (!companySymbol || quantity <= 0 || buyingPrice <= 0) {
      toast({
        title: 'Please complete all fields',
        description: 'Please select a company and enter valid quantity and price.',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    try {
      // Create a complete holding object with all required fields
      const totalInvestment = quantity * buyingPrice;
      const currentValue = totalInvestment; // Initially same as total investment
      const profit = 0; // No profit initially
      const profitPercent = 0; // No profit percentage initially
      
      const holding = {
        company_name: companyName,
        market: market,
        stock_symbol: companySymbol,
        quantity: quantity,
        buying_price: buyingPrice,
        latest_price: buyingPrice,
        total_investment: totalInvestment,
        current_value: currentValue,
        profit: profit,
        profit_percent: profitPercent,
        change: 0,
        change_percentage: 0,
        open: buyingPrice,
        close: buyingPrice,
        high: buyingPrice,
        low: buyingPrice,
        historical_high: buyingPrice,
        historical_low: buyingPrice,
        volume: 0,
        turnover: 0,
        status: 'active',
        pe_ratio: 0,
        pb_ratio: 0,
        eps: 0,
        book: 0,
        market_cap: 0,
        assets_growth: 0,
        par: 0,
        currency_subunit: 'USD',
        exchange: market,
        code: companySymbol,
        frquarter: 'Q1',
        fryear: '2024',
        frlast_update: new Date(),
        last_updated: new Date(),
        historical_file_url: ''
      };

      // Update user's holdings in the backend
      try {
        await goApi.addStockHolding(holding);
        
        toast({
          title: 'Portfolio setup complete!',
          description: 'Your first holding has been added successfully.',
        });
      } catch (error) {
        console.log('Backend not available, using demo mode for holdings...');
        
        // In demo mode, just show success message
        toast({
          title: 'Portfolio setup complete! (Demo Mode)',
          description: 'Your first holding has been added successfully in demo mode.',
        });
      }

      // Redirect to dashboard
      setLocation('/');
    } catch (error) {
      console.error('Error adding holding:', error);
      toast({
        title: 'Setup failed',
        description: 'Failed to add your holding. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-emerald-200/30 to-blue-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-purple-200/30 to-pink-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-200/20 to-emerald-200/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <Header onAuthModalOpen={() => {}} />
      
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-4xl">
        {/* Step indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between text-sm font-medium text-gray-700 mb-2">
              <span>Step 2 of 2</span>
              <span>Setup Portfolio</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full w-full bg-gradient-to-r from-emerald-500 to-blue-600 animate-[pulse_2s_ease-in-out_infinite]"></div>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mb-6 shadow-lg animate-bounce">
            <Target className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Setup Your Portfolio
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Add your first investment and start your trading journey
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Form */}
          <Card className="backdrop-blur-sm bg-white/80 border-0 shadow-2xl">
            <CardHeader className="text-center pb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mb-4">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Add Your First Holding</CardTitle>
              <CardDescription className="text-gray-600">
                Select a market and company to start building your portfolio
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Market Selection */}
                <div className="space-y-2">
                  <Label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Globe className="w-4 h-4 text-emerald-600" />
                    <span>Market</span>
                  </Label>
                  <Select value={market} onValueChange={(v) => setMarket(v as any)}>
                    <SelectTrigger className="w-full border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 transition-colors duration-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EGX">Egypt (EGX)</SelectItem>
                      <SelectItem value="TADAWUL">Saudi Arabia (TADAWUL)</SelectItem>
                      <SelectItem value="ADX">UAE (ADX)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Company Selection */}
                <div className="space-y-2">
                  <Label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Company</span>
                  </Label>
                  <Select
                    value={companySymbol}
                    onValueChange={(sym) => {
                      setCompanySymbol(sym);
                      const found = companiesForMarket.find((c) => c.symbol === sym);
                      setCompanyName(found?.name || '');
                    }}
                  >
                    <SelectTrigger className="w-full border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors duration-200">
                      <SelectValue placeholder="Select a company" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {companiesForMarket.map((c) => (
                        <SelectItem key={c.symbol} value={c.symbol}>
                          {c.name} ({c.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Investment Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <Calculator className="w-4 h-4 text-emerald-600" />
                      <span>Quantity</span>
                    </Label>
                    <Input 
                      id="quantity" 
                      type="number" 
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))} 
                      min={0}
                      className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 transition-colors duration-200"
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price" className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <DollarSign className="w-4 h-4 text-blue-600" />
                      <span>Buying Price</span>
                    </Label>
                    <Input 
                      id="price" 
                      type="number" 
                      value={buyingPrice}
                      onChange={(e) => setBuyingPrice(Number(e.target.value))} 
                      step="0.01" 
                      min={0}
                      className="border-gray-200 focus:border-blue-500 focus:ring-blue-500 transition-colors duration-200"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                      <TrendingUp className="w-4 h-4 text-purple-600" />
                      <span>Total Investment</span>
                    </Label>
                    <Input 
                      value={totalInvestment.toFixed(2)} 
                      readOnly 
                      className="border-gray-200 bg-gray-50 text-gray-900 font-semibold"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <Button 
                  onClick={handleSubmit}
                  className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" 
                  disabled={isLoading || !companySymbol || quantity <= 0 || buyingPrice <= 0}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Setting up portfolio...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <span>Complete Setup</span>
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Right Column - Features */}
          <div className="space-y-6">
            <Card className="backdrop-blur-sm bg-white/80 border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-xl font-bold text-gray-900">
                  <Shield className="w-6 h-6 text-emerald-600" />
                  <span>Why Start Trading?</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Diversify Your Portfolio</h4>
                    <p className="text-sm text-gray-600">Spread risk across different markets and sectors</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Real-time Analytics</h4>
                    <p className="text-sm text-gray-600">Track performance with live market data</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Smart Trading Tools</h4>
                    <p className="text-sm text-gray-600">Advanced charts and technical indicators</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Mobile Trading</h4>
                    <p className="text-sm text-gray-600">Trade anywhere with our mobile app</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border-0 shadow-xl">
              <CardContent className="p-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full mb-4">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to start trading?</h3>
                <p className="text-gray-600 mb-4">Complete your portfolio setup and access your dashboard</p>
                <Button 
                  onClick={() => setLocation('/')}
                  variant="outline" 
                  className="w-full border-emerald-500 text-emerald-600 hover:bg-emerald-50 transition-colors duration-200"
                >
                  Go to Dashboard
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


