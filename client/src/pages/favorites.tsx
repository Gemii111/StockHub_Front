import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Heart, Search, TrendingUp, TrendingDown, X, BarChart3 } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { useFavorites } from '@/hooks/useFavorites';
import { Header } from '@/components/Header';
import { AuthModal } from '@/components/AuthModal';

export default function Favorites() {
  const { t, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { favorites, removeFromFavorites, isLoading } = useFavorites();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFavorites = favorites.filter(fav =>
    fav.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fav.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRemoveFavorite = async (symbol: string) => {
    await removeFromFavorites(symbol);
  };

  const handleViewStock = (favorite: any) => {
    window.location.href = `/dashboard?stock=${favorite.symbol}`;
  };

  const handleTradeStock = (favorite: any) => {
    window.location.href = `/trading?action=buy&symbol=${favorite.symbol}`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
        <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Sign in to view favorites
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Save your favorite stocks for quick access and tracking
              </p>
              <Button 
                onClick={() => setAuthModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Sign In
              </Button>
            </div>
          </div>
        </main>

        <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-emerald-900">
      <Header onAuthModalOpen={() => setAuthModalOpen(true)} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                <Heart className="w-8 h-8 text-red-600" />
                My Favorites
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Track your favorite stocks in one place
              </p>
            </div>
            <Badge variant="outline" className="text-lg px-3 py-1">
              {favorites.length} stocks
            </Badge>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search your favorites..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Favorites List */}
        {filteredFavorites.length === 0 ? (
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800">
            <CardContent className="py-12">
              <div className="text-center">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {searchTerm ? 'No matching favorites' : 'No favorites yet'}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  {searchTerm 
                    ? 'Try adjusting your search terms'
                    : 'Start adding stocks to your favorites for quick access'
                  }
                </p>
                {!searchTerm && (
                  <Button 
                    onClick={() => window.location.href = '/markets'}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    Browse Markets
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredFavorites.map((favorite) => (
              <Card key={favorite.symbol} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur border-emerald-100 dark:border-emerald-800 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {favorite.symbol}
                        </h3>
                        <Badge variant="outline">{favorite.market}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFavorite(favorite.symbol)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          disabled={isLoading}
                        >
                          <X size={16} />
                        </Button>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 mb-2">
                        {favorite.companyName}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Added {favorite.addedAt.toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        onClick={() => handleViewStock(favorite)}
                        className="flex items-center gap-2"
                      >
                        <BarChart3 size={16} />
                        View
                      </Button>
                      <Button
                        onClick={() => handleTradeStock(favorite)}
                        className="bg-emerald-600 hover:bg-emerald-700 flex items-center gap-2"
                      >
                        <TrendingUp size={16} />
                        Trade
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}