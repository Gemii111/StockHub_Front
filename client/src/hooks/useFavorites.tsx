import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { goApi } from '@/lib/api';

interface FavoriteStock {
  symbol: string;
  companyName: string;
  market: string;
  addedAt: Date;
}

interface FavoritesContextType {
  favorites: FavoriteStock[];
  addToFavorites: (stock: { symbol: string; companyName: string; market: string }) => Promise<void>;
  removeFromFavorites: (symbol: string) => Promise<void>;
  isFavorite: (symbol: string) => boolean;
  isLoading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

interface FavoritesProviderProps {
  children: ReactNode;
}

export function FavoritesProvider({ children }: FavoritesProviderProps) {
  const [favorites, setFavorites] = useState<FavoriteStock[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      try {
        const parsed = JSON.parse(savedFavorites);
        setFavorites(parsed.map((fav: any) => ({
          ...fav,
          addedAt: new Date(fav.addedAt)
        })));
      } catch (error) {
        console.error('Failed to parse favorites from localStorage:', error);
      }
    }
  }, []);

  // Save favorites to localStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const addToFavorites = async (stock: { symbol: string; companyName: string; market: string }) => {
    if (isFavorite(stock.symbol)) {
      toast({
        title: "Already in Favorites",
        description: `${stock.symbol} is already in your favorites`,
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    setIsLoading(true);
    try {
      const newFavorite: FavoriteStock = {
        ...stock,
        addedAt: new Date(),
      };

      setFavorites(prev => [newFavorite, ...prev]);

      toast({
        title: "Added to Favorites",
        description: `${stock.symbol} has been added to your favorites`,
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Failed to Add",
        description: "Failed to add stock to favorites. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromFavorites = async (symbol: string) => {
    setIsLoading(true);
    try {
      setFavorites(prev => prev.filter(fav => fav.symbol !== symbol));

      toast({
        title: "Removed from Favorites",
        description: `${symbol} has been removed from your favorites`,
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Failed to Remove",
        description: "Failed to remove stock from favorites. Please try again.",
        variant: "destructive",
        duration: 3000,
        });
    } finally {
      setIsLoading(false);
    }
  };

  const isFavorite = (symbol: string) => {
    return favorites.some(fav => fav.symbol === symbol);
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      isLoading
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}