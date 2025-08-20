import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  Shield, 
  Target,
  Loader2,
  AlertCircle,
  CheckCircle,
  Activity,
  DollarSign,
  BarChart3
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { PortfolioSummary } from '@/types';
import { Holding } from '@shared/schema';

interface PortfolioAIAnalysisProps {
  holdings: Holding[];
  portfolioSummary: PortfolioSummary;
}

interface PortfolioAnalysis {
  overallHealth: 'excellent' | 'good' | 'fair' | 'poor';
  riskScore: number;
  diversificationScore: number;
  performanceGrade: string;
  recommendations: {
    type: 'buy' | 'sell' | 'rebalance' | 'hold';
    symbol?: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }[];
  sectorAnalysis: {
    sector: string;
    allocation: number;
    recommendation: string;
  }[];
  riskFactors: string[];
  opportunities: string[];
  predictedReturns: {
    shortTerm: number;
    mediumTerm: number;
    longTerm: number;
  };
  rebalancingSuggestions: {
    action: string;
    impact: string;
  }[];
}

export function PortfolioAIAnalysis({ holdings, portfolioSummary }: PortfolioAIAnalysisProps) {
  const [analysis, setAnalysis] = useState<PortfolioAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const analyzePortfolio = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/analyze-portfolio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': import.meta.env.VITE_API_KEY || '',
        },
        body: JSON.stringify({
          holdings,
          portfolioSummary,
          timestamp: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze portfolio');
      }

      const portfolioAnalysis = await response.json();
      setAnalysis(portfolioAnalysis);
      
      toast({
        title: "Portfolio Analysis Complete",
        description: "AI analysis of your portfolio is ready",
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Unable to generate portfolio analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'excellent': return 'text-green-600 bg-green-50';
      case 'good': return 'text-blue-600 bg-blue-50';
      case 'fair': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-red-600 bg-red-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  const getRiskColor = (score: number) => {
    if (score <= 30) return 'text-green-600';
    if (score <= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          AI Portfolio Analysis
          <Badge variant="outline" className="ml-auto text-xs">
            Advanced Analytics
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!analysis ? (
          <div className="text-center py-8">
            <PieChart className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Comprehensive Portfolio Analysis</h3>
            <p className="text-gray-600 mb-4">
              Get AI-powered insights on your portfolio health, risk assessment, diversification, 
              and personalized recommendations for optimization
            </p>
            <Button 
              onClick={analyzePortfolio} 
              disabled={isLoading}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Portfolio...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Analyze Portfolio
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Portfolio Health Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <Badge className={`px-3 py-1 ${getHealthColor(analysis.overallHealth)}`}>
                  {analysis.overallHealth.toUpperCase()}
                </Badge>
                <p className="text-xs text-gray-500 mt-1">Overall Health</p>
              </div>
              <div className="text-center">
                <div className={`text-lg font-semibold ${getRiskColor(analysis.riskScore)}`}>
                  {analysis.riskScore}/100
                </div>
                <p className="text-xs text-gray-500 mt-1">Risk Score</p>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-blue-600">
                  {analysis.diversificationScore}/100
                </div>
                <p className="text-xs text-gray-500 mt-1">Diversification</p>
              </div>
              <div className="text-center">
                <Badge variant="outline" className="text-sm font-semibold">
                  {analysis.performanceGrade}
                </Badge>
                <p className="text-xs text-gray-500 mt-1">Performance Grade</p>
              </div>
            </div>

            <Separator />

            {/* Key Recommendations */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-green-500" />
                AI Recommendations
              </h4>
              <div className="space-y-3">
                {analysis.recommendations.slice(0, 3).map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Badge className={`px-2 py-1 text-xs ${getPriorityColor(rec.priority)}`}>
                      {rec.priority.toUpperCase()}
                    </Badge>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium capitalize">{rec.type}</span>
                        {rec.symbol && (
                          <Badge variant="outline" className="text-xs">
                            {rec.symbol}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{rec.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Risk & Diversification Analysis */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-red-500" />
                  Risk Assessment
                </h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Portfolio Risk</span>
                      <span className={getRiskColor(analysis.riskScore)}>{analysis.riskScore}/100</span>
                    </div>
                    <Progress value={analysis.riskScore} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    {analysis.riskFactors.slice(0, 3).map((risk, index) => (
                      <div key={index} className="flex items-start gap-2 text-sm">
                        <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                        <span>{risk}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-3">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Growth Opportunities
                </h4>
                <div className="space-y-2">
                  {analysis.opportunities.slice(0, 4).map((opportunity, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{opportunity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Separator />

            {/* Sector Analysis */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <PieChart className="w-4 h-4 text-blue-500" />
                Sector Allocation Analysis
              </h4>
              <div className="space-y-3">
                {analysis.sectorAnalysis.map((sector, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{sector.sector}</span>
                        <span className="text-sm font-semibold">{sector.allocation}%</span>
                      </div>
                      <Progress value={sector.allocation} className="h-1.5 mb-2" />
                      <p className="text-xs text-gray-600">{sector.recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Predicted Returns */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-purple-500" />
                AI Return Predictions
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-semibold text-blue-600">
                    {analysis.predictedReturns.shortTerm > 0 ? '+' : ''}{analysis.predictedReturns.shortTerm}%
                  </div>
                  <p className="text-xs text-gray-600">3 Months</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-lg font-semibold text-green-600">
                    {analysis.predictedReturns.mediumTerm > 0 ? '+' : ''}{analysis.predictedReturns.mediumTerm}%
                  </div>
                  <p className="text-xs text-gray-600">1 Year</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-lg font-semibold text-purple-600">
                    {analysis.predictedReturns.longTerm > 0 ? '+' : ''}{analysis.predictedReturns.longTerm}%
                  </div>
                  <p className="text-xs text-gray-600">3 Years</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Rebalancing Suggestions */}
            <div>
              <h4 className="font-semibold flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-orange-500" />
                Rebalancing Suggestions
              </h4>
              <div className="space-y-2">
                {analysis.rebalancingSuggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-start justify-between p-3 bg-orange-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{suggestion.action}</p>
                      <p className="text-xs text-gray-600">{suggestion.impact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Refresh Analysis */}
            <div className="pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={analyzePortfolio}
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