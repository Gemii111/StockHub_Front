import { ChartLine, TrendingUp, BarChart3, Activity } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface LoadingPageProps {
  message?: string;
}

export function LoadingPage({ message = 'Loading StoxHub...' }: LoadingPageProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
      <div className="text-center space-y-8 p-8">
        {/* Logo and Brand */}
        <div className="flex items-center justify-center space-x-4 mb-8">
          <div className="relative">
            <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <ChartLine className="text-white w-8 h-8" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
              <TrendingUp className="text-white w-3 h-3" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('app.name') || 'StoxHub'}</h1>
            <p className="text-gray-600 text-sm">Professional Trading Platform</p>
          </div>
        </div>

        {/* Loading Animation */}
        <div className="relative">
          {/* Circular Progress */}
          <div className="w-24 h-24 mx-auto mb-6">
            <div className="relative w-full h-full">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-gray-200"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  className="text-primary animate-spin"
                  style={{
                    strokeDasharray: '283',
                    strokeDashoffset: '70',
                    animation: 'spin 2s linear infinite'
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Activity className="w-8 h-8 text-primary animate-pulse" />
              </div>
            </div>
          </div>

          {/* Floating Icons Animation */}
          <div className="absolute -top-4 -left-4 animate-bounce" style={{ animationDelay: '0s' }}>
            <div className="w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-green-600" />
            </div>
          </div>
          <div className="absolute -top-4 -right-4 animate-bounce" style={{ animationDelay: '0.5s' }}>
            <div className="w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div className="absolute -bottom-4 -left-4 animate-bounce" style={{ animationDelay: '1s' }}>
            <div className="w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center">
              <Activity className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 animate-bounce" style={{ animationDelay: '1.5s' }}>
            <div className="w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center">
              <ChartLine className="w-4 h-4 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Loading Text */}
        <div className="space-y-4">
          <p className="text-xl font-semibold text-gray-800">{message}</p>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0s' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Initializing platform</span>
            <span className="text-green-600">✓</span>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Securing connection</span>
            <span className="text-green-600">✓</span>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Loading components</span>
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>Preparing dashboard</span>
            <span>⋯</span>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-8 text-xs text-gray-500">
          <p>Securing your financial data...</p>
        </div>
      </div>
    </div>
  );
}

export default LoadingPage;