import { BrowserRouter as Router } from 'react-router-dom';
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/hooks/useLanguage";
import { AuthProvider } from "@/hooks/useAuth";
import Dashboard from "@/pages/dashboard";
import { FavoritesProvider } from "@/hooks/useFavorites";
import Portfolio from "@/pages/portfolio";
import StockDetails from "@/pages/stock-details";
import NotFound from "@/pages/not-found";
import Markets from "@/pages/markets";
import Trading from "@/pages/trading";
import Profile from "@/pages/profile";
import Favorites from "@/pages/favorites";
import SignupPage from "@/pages/signup";
import { LoadingProvider, useLoading } from "@/hooks/useLoading";
import { LoadingPage } from "@/components/LoadingPage";
import HoldingsSetupPage from "@/pages/holdings-setup";

function RouterComponent() {
  const { isLoading, loadingMessage } = useLoading();
  
  if (isLoading) {
    return <LoadingPage message={loadingMessage} />;
  }
  
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/portfolio" component={Portfolio} />
      <Route path="/stock/:symbol" component={StockDetails} />
      <Route path="/markets" component={Markets} />
      <Route path="/trading" component={Trading} />
      <Route path="/profile" component={Profile} />
      <Route path="/favorites" component={Favorites} />
      <Route path="/holdings-setup" component={HoldingsSetupPage} />
      <Route path="/signup" component={SignupPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <LoadingProvider>
      <Router>
        <QueryClientProvider client={queryClient}>
          <LanguageProvider>
            <AuthProvider>
              <FavoritesProvider>
                <TooltipProvider>
                  <Toaster />
                  <RouterComponent />
                </TooltipProvider>
              </FavoritesProvider>
            </AuthProvider>
          </LanguageProvider>
        </QueryClientProvider>
      </Router>
    </LoadingProvider>
  );
}

export default App;
