import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Globe } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import type { Company, SearchResult } from '@/types';
import { nodeApi, GO_BACKEND_URL } from '@/lib/api';
import { getCompaniesCache, isCompaniesCacheStale, setCompaniesCache } from '@/lib/cache';

// Market-specific mock data - replace with real API calls
const mockSearchResults: Record<string, SearchResult[]> = {
  'EGX': [
    {
      symbol: 'COMI',
      companyName: 'Commercial International Bank',
      market: 'EGX',
      price: 42.50,
      changePercentage: 1.2
    },
    {
      symbol: 'HRHO',
      companyName: 'EFG Hermes Holding',
      market: 'EGX',
      price: 18.75,
      changePercentage: -0.8
    },
    {
      symbol: 'TMGH',
      companyName: 'Talaat Moustafa Group',
      market: 'EGX',
      price: 8.92,
      changePercentage: 0.5
    },
    {
      symbol: 'EAST.CA',
      companyName: 'Eastern Company',
      market: 'EGX',
      price: 15.30,
      changePercentage: -1.2
    },
    {
      symbol: 'FWRY',
      companyName: 'Fawry Banking',
      market: 'EGX',
      price: 6.45,
      changePercentage: 2.1
    }
  ],
  'TADAWUL': [
    {
      symbol: 'SABIC',
      companyName: 'Saudi Basic Industries Corp',
      market: 'TADAWUL',
      price: 95.20,
      changePercentage: 2.1
    },
    {
      symbol: 'ARAMCO',
      companyName: 'Saudi Aramco',
      market: 'TADAWUL',
      price: 32.85,
      changePercentage: 0.5
    }
  ],
  'ADX': [
    {
      symbol: 'ADCB',
      companyName: 'Abu Dhabi Commercial Bank',
      market: 'ADX',
      price: 8.45,
      changePercentage: 1.8
    },
    {
      symbol: 'ETISALAT',
      companyName: 'Emirates Telecommunications',
      market: 'ADX',
      price: 19.20,
      changePercentage: -1.2
    }
  ]
};

interface SearchSectionProps {
  onStockSelect?: (stock: SearchResult) => void;
  isAuthenticated?: boolean;
  onSignIn?: () => void;
}

export function SearchSection({ onStockSelect, isAuthenticated = false, onSignIn }: SearchSectionProps) {
  const [query, setQuery] = useState('');
  const [selectedMarket, setSelectedMarket] = useState('EGX');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  const marketMeta: Record<string, { label: string; flag: string }> = {
    EGX: { label: 'Egypt (EGX)', flag: '🇪🇬' },
    TADAWUL: { label: 'Saudi Arabia (TADAWUL)', flag: '🇸🇦' },
    ADX: { label: 'UAE (ADX)', flag: '🇦🇪' },
  };

  const markets = (['EGX', 'TADAWUL', 'ADX'] as const).map((value) => ({
    value,
    label: marketMeta[value].label,
    flag: marketMeta[value].flag,
  }));

  // Seed companies cache from backend (Node) once
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const cached = getCompaniesCache();
        if (Array.isArray(cached) && cached.length > 0 && !isCompaniesCacheStale()) {
          setCompanies(cached);
          return;
        }
        const list = await nodeApi.getCompaniesCached(GO_BACKEND_URL);
        setCompanies(list);
      } catch (e) {
        // fallback: minimal mock
        const fallback: Company[] = [
          { symbol: 'COMI', name: 'Commercial International Bank', market: 'EGX' },
          { symbol: 'SABIC', name: 'Saudi Basic Industries Corp', market: 'TADAWUL' },
          { symbol: 'ADCB', name: 'Abu Dhabi Commercial Bank', market: 'ADX' },
        ];
        setCompaniesCache(fallback);
        setCompanies(fallback);
      }
    };
    loadCompanies();
  }, []);

  useEffect(() => {
    const normalizedQuery = query.toLowerCase();

    const companiesList = Array.isArray(companies) ? companies : [];

    // Build from backend companies only (no mock data)
    const baseList: SearchResult[] = companiesList
      .filter((c) => selectedMarket === 'EGX' || !c.market || c.market === selectedMarket)
      .map((c: Company) => ({
        symbol: c.symbol,
        companyName: c.name || c.symbol,
        market: c.market || selectedMarket,
        price: 0,
        changePercentage: 0,
      }));

    if (normalizedQuery.length === 0) {
      setResults([]);
      setShowResults(false);
      return;
    }

    const filtered = baseList.filter((item) =>
      item.symbol.toLowerCase().includes(normalizedQuery) ||
      item.companyName.toLowerCase().includes(normalizedQuery)
    );

    setResults(filtered);
    setShowResults(true);
  }, [query, selectedMarket, companies]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStockSelect = (stock: SearchResult) => {
    setQuery('');
    setShowResults(false);
    onStockSelect?.(stock);
  };

  return (
    <div className="mb-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {t('search.regional')}
        </h2>
        <p className="text-gray-600">
          {t('search.description')}
        </p>
      </div>
      
      <div ref={searchRef} className="relative max-w-4xl mx-auto">
        {/* Market Selector and Search Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <Select value={selectedMarket} onValueChange={setSelectedMarket}>
            <SelectTrigger className="w-full sm:w-64 h-12 border-2 border-gray-200 focus:border-primary">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-gray-500" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              {markets.map((market) => (
                <SelectItem key={market.value} value={market.value}>
                  <div className="flex items-center space-x-2">
                    <span>{market.flag}</span>
                    <span>{market.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-12 pr-4 py-4 text-lg bg-white border-2 border-gray-200 focus:border-primary rounded-xl shadow-sm h-12"
              placeholder={`Search ${markets.find(m => m.value === selectedMarket)?.label} stocks...`}
              onFocus={() => query.length > 0 && setShowResults(true)}
            />
            {showResults && (
              <Card className="absolute top-full left-0 right-0 mt-2 shadow-lg z-50 search-dropdown rounded-xl border-2 border-gray-100">
                {results.length > 0 ? (
                  <CardContent className="p-0 max-h-60 overflow-y-auto">
                    {results.map((stock) => (
                      <div
                        key={stock.symbol}
                        className="px-6 py-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors first:rounded-t-xl last:rounded-b-xl"
                        onClick={() => handleStockSelect(stock)}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold text-gray-900 text-lg">{stock.companyName}</div>
                            <div className="text-sm text-gray-500 font-medium">{stock.symbol} • {stock.market}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-gray-900 text-lg">
                              {stock.price ? `$${stock.price.toFixed(2)}` : ''}
                            </div>
                            <div className={`text-sm font-semibold ${
                              (stock.changePercentage ?? 0) >= 0 ? 'text-profit' : 'text-loss'
                            }`}>
                              {stock.changePercentage ? `${stock.changePercentage >= 0 ? '+' : ''}${stock.changePercentage.toFixed(2)}%` : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                ) : (
                  <CardContent className="p-6 text-center text-gray-500">
                    {t('search.no_results')}
                  </CardContent>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* Authentication Message for Non-Authenticated Users */}
        {!isAuthenticated && (
          <div className="bg-gradient-to-r from-primary/10 to-green-100 border border-primary/20 rounded-xl p-6 mb-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {t('auth.signin_access')}
              </h3>
              <p className="text-gray-600 mb-4">
                {t('auth.search_signin')}
              </p>
              <Button 
                onClick={onSignIn}
                className="bg-primary hover:bg-primary-dark text-white px-6 py-2"
              >
                {t('auth.get_started')}
              </Button>
            </div>
          </div>
        )}

        
      </div>
    </div>
  );
}
