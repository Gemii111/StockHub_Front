import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Target, 
  BarChart3,
  Loader2,
  Lightbulb,
  Star
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { SearchResult } from '@/types';

interface StockAIAnalysisProps {
  stock: SearchResult;
}

interface AIAnalysis {
  sentiment: 'bullish' | 'bearish' | 'neutral';
  confidenceScore: number;
  priceTarget: number;
  recommendation: 'buy' | 'sell' | 'hold';
  keyInsights: string[];
  riskFactors: string[];
  technicalIndicators: {
    rsi: number;
    macd: string;
    support: number;
    resistance: number;
  };
  fundamentalScore: number;
}

export function StockAIAnalysis({ stock }: StockAIAnalysisProps) {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const analyzeStock = async () => {
    setIsLoading(true);
    try {
      // Call AI analysis API
      const response = await fetch('/api/ai/analyze-stock', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': import.meta.env.VITE_API_KEY || '',
        },
        body: JSON.stringify({
          symbol: stock.symbol,
          companyName: stock.companyName,
          currentPrice: stock.price,
          changePercent: stock.changePercentage,
          market: stock.market
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze stock');
      }

      const aiAnalysis = await response.json();
      setAnalysis(aiAnalysis);
      
      toast({
        title: "Analysis Complete",
        description: `AI analysis for ${stock.symbol} is ready`,
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Unable to generate AI analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'text-green-600 bg-green-50';
      case 'bearish': return 'text-red-600 bg-red-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'buy': return 'text-green-600 bg-green-50 border-green-200';
      case 'sell': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          AI Stock Analysis
          <Badge variant="outline" className="ml-auto text-xs">
            Powered by AI
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!analysis ? (
          <div className="text-center py-8">
            <Brain className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Get AI-Powered Analysis</h3>
            <p className="text-gray-600 mb-4">
              Get comprehensive AI analysis including sentiment, price targets, and investment recommendations for {stock.symbol}
            </p>
            <Button 
              onClick={analyzeStock} 
              disabled={isLoading}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Analyze Stock
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overall Assessment */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <Badge className={`px-3 py-1 ${getSentimentColor(analysis.sentiment)}`}>
                  {analysis.sentiment.toUpperCase()}
                </Badge>
                <p className="text-xs text-gray-500 mt-1">Sentiment</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center">
                  <Star className="w-4 h-4 text-yellow-500 mr-1" />
                  <span className="font-semibold">{analysis.confidenceScore}%</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Confidence</p>
              </div>
              <div className="text-center">
                <div className="font-semibold text-primary">
                  ${analysis.priceTarget.toFixed(2)}
                </div>
                <p className="text-xs text-gray-500 mt-1">Price Target</p>
              </div>
              <div className="text-center">
                <Badge className={`px-3 py-1 ${getRecommendationColor(analysis.recommendation)}`}>
                  {analysis.recommendation.toUpperCase()}
                </Badge>
                <p className="text-xs text-gray-500 mt-1">Recommendation</p>
              </div>
            </div>

            <Separator />

            {/* Key Insights */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-yellow-500" />
                Key Insights
              </h4>
              <div className="space-y-2">
                {analysis.keyInsights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Risk Factors */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Risk Factors
              </h4>
              <div className="space-y-2">
                {analysis.riskFactors.map((risk, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{risk}</span>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Technical Indicators */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-blue-500" />
                Technical Analysis
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">RSI</p>
                  <p className="font-semibold">{analysis.technicalIndicators.rsi}</p>
                </div>
                <div>
                  <p className="text-gray-500">MACD</p>
                  <p className="font-semibold">{analysis.technicalIndicators.macd}</p>
                </div>
                <div>
                  <p className="text-gray-500">Support</p>
                  <p className="font-semibold">${analysis.technicalIndicators.support}</p>
                </div>
                <div>
                  <p className="text-gray-500">Resistance</p>
                  <p className="font-semibold">${analysis.technicalIndicators.resistance}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Fundamental Score */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold">Fundamental Score</h4>
                <p className="text-sm text-gray-600">Based on financial metrics and market position</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{analysis.fundamentalScore}/10</div>
                <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${analysis.fundamentalScore * 10}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Refresh Analysis */}
            <div className="pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={analyzeStock}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Refreshing Analysis...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Refresh Analysis
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}