import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations = {
  'app.name': { en: 'StoxHub', ar: 'ستوكس هاب' },
  'nav.dashboard': { en: 'Dashboard', ar: 'لوحة التحكم' },
  'nav.portfolio': { en: 'Portfolio', ar: 'المحفظة' },
  'nav.markets': { en: 'Markets', ar: 'الأسواق' },
  'nav.trade': { en: 'Trade', ar: 'تداول' },
  'nav.favorites': { en: 'Favorites', ar: 'المفضلة' },
  'search.placeholder': { en: 'Search stocks (e.g., AAPL, TSLA)', ar: 'البحث عن الأسهم (مثل: AAPL، TSLA)' },
  'portfolio.total_value': { en: 'Total Portfolio Value', ar: 'إجمالي قيمة المحفظة' },
  'portfolio.total_investment': { en: 'Total Investment', ar: 'إجمالي الاستثمار' },
  'portfolio.profit_loss': { en: 'Total Profit/Loss', ar: 'إجمالي الربح/الخسارة' },
  'portfolio.day_change': { en: "Day's Change", ar: 'تغيير اليوم' },
  'holdings.title': { en: 'My Holdings', ar: 'حيازاتي' },
  'holdings.symbol': { en: 'Symbol', ar: 'الرمز' },
  'holdings.company': { en: 'Company', ar: 'الشركة' },
  'holdings.quantity': { en: 'Quantity', ar: 'الكمية' },
  'holdings.avg_price': { en: 'Avg Price', ar: 'متوسط السعر' },
  'holdings.current_price': { en: 'Current Price', ar: 'السعر الحالي' },
  'holdings.pl': { en: 'P&L', ar: 'ر/خ' },
  'holdings.actions': { en: 'Actions', ar: 'الإجراءات' },
  'market.indices': { en: 'Market Indices', ar: 'مؤشرات السوق' },
  'market.top_gainers': { en: 'Top Gainers', ar: 'أكبر المكاسب' },
  'market.recent_activity': { en: 'Recent Activity', ar: 'النشاط الأخير' },
  'actions.buy': { en: 'Buy Stocks', ar: 'شراء أسهم' },
  'actions.sell': { en: 'Sell Holdings', ar: 'بيع الحيازات' },
  'actions.watchlist': { en: 'Add to Watchlist', ar: 'إضافة للمراقبة' },
  'auth.welcome': { en: 'Welcome to StoxHub', ar: 'مرحباً بك في ستوكس هاب' },
  'auth.sign_in': { en: 'Sign in to your account to continue', ar: 'سجل دخولك للمتابعة' },
  'auth.email': { en: 'Email Address', ar: 'عنوان البريد الإلكتروني' },
  'auth.password': { en: 'Password', ar: 'كلمة المرور' },
  'auth.remember': { en: 'Remember me', ar: 'تذكرني' },
  'auth.forgot': { en: 'Forgot password?', ar: 'نسيت كلمة المرور؟' },
  'auth.no_account': { en: "Don't have an account?", ar: 'ليس لديك حساب؟' },
  'auth.sign_up': { en: 'Sign up', ar: 'إنشاء حساب' },
  'welcome.title': { en: 'Welcome to StoxHub - Regional Stock Market Platform', ar: 'مرحباً بك في ستوكس هاب - منصة أسواق المال الإقليمية' },
  'welcome.description': { en: 'Track and analyze stocks across Egypt (EGX), Saudi Arabia (TADAWUL), and UAE (ADX) markets. Get real-time data, detailed analytics, and manage your portfolio all in one place.', ar: 'تتبع وحلل الأسهم عبر أسواق مصر (البورصة المصرية) والسعودية (تداول) والإمارات (سوق أبوظبي). احصل على بيانات فورية وتحليلات مفصلة وأدر محفظتك في مكان واحد.' },
  'market.egypt': { en: 'Egyptian Exchange stocks and market data', ar: 'أسهم البورصة المصرية وبيانات السوق' },
  'market.saudi': { en: 'Saudi stock exchange market insights', ar: 'رؤى سوق الأسهم السعودية' },
  'market.uae': { en: 'Abu Dhabi Securities Exchange data', ar: 'بيانات سوق أبوظبي للأوراق المالية' },
  'search.regional': { en: 'Search Regional Stocks', ar: 'البحث في الأسهم الإقليمية' },
  'search.description': { en: 'Find detailed information about stocks across Egypt, Saudi Arabia & UAE', ar: 'العثور على معلومات مفصلة عن الأسهم في مصر والسعودية والإمارات' },
  'auth.signin_access': { en: 'Sign in to access your portfolio', ar: 'سجل دخولك للوصول إلى محفظتك' },
  'auth.search_signin': { en: 'Search stocks for free, but sign in to track your investments and get personalized insights', ar: 'ابحث في الأسهم مجاناً، لكن سجل دخولك لتتبع استثماراتك والحصول على رؤى شخصية' },
  'auth.get_started': { en: 'Sign In to Get Started', ar: 'سجل دخولك للبدء' },
  'nav.login': { en: 'Login', ar: 'تسجيل الدخول' },
  'holdings.buying_price': { en: 'Buying Price', ar: 'سعر الشراء' },
  'holdings.profit_percentage': { en: 'Profit Percentage', ar: 'نسبة الربح' },
  'holdings.profit': { en: 'Profit', ar: 'الربح' },
  'holdings.loss': { en: 'Loss', ar: 'الخسارة' },
  'holdings.profit_loss': { en: 'Profit/Loss', ar: 'الربح/الخسارة' },
  'holdings.profit_loss_percentage': { en: 'Profit/Loss Percentage', ar: 'نسبة الربح/الخسارة' },
  'holdings.52_week_range': { en: '52 Week Range', ar: 'نطاق 52 أسبوع' },
  'holdings.52_week_high': { en: '52 Week High', ar: 'أعلى 52 أسبوع' },
  'holdings.52_week_low': { en: '52 Week Low', ar: 'أدنى 52 أسبوع' },
  'holdings.52_week_change': { en: '52 Week Change', ar: 'تغيير 52 أسبوع' },
  'holdings.52_week_change_percentage': { en: '52 Week Change Percentage', ar: 'نسبة التغيير 52 أسبوع' },
  
  'from_52w_high': { en: 'From 52W High', ar: 'من أعلى 52 أسبوع' },
  'from_52w_low': { en: 'From 52W Low', ar: 'من أدنى 52 أسبوع' },
  'performance_vs_52w_range': { en: 'Performance vs 52W Range', ar: 'الأداء مقابل نطاق 52 أسبوع' },
  'current': { en: 'Current', ar: 'السعر الحالي' },
  'buy_stock': { en: 'Buy Stock', ar: 'شراء الأسهم' },
  'add_to_watchlist': { en: 'Add to Watchlist', ar: 'إضافة للمراقبة' },
  'back_to_dashboard': { en: 'Back to Dashboard', ar: 'العودة إلى لوحة التحكم' },
  'avg_volume': { en: 'Avg Volume', ar: 'متوسط الحجم' },
  'beta': { en: 'Beta', ar: 'بيتا' },
  'dividend_yield': { en: 'Dividend Yield', ar: 'نسبة الأرباح' },
  'eps': { en: 'EPS', ar: 'الأرباح للسهم' },
  'pe_ratio': { en: 'P/E Ratio', ar: 'نسبة السعر إلى الأرباح' },
  'market_cap': { en: 'Market Cap', ar: 'قيمة السوق' },
  'volume': { en: 'Volume', ar: 'الحجم' },
  'week52_high': { en: 'Week 52 High', ar: 'أعلى 52 أسبوع' },
  'week52_low': { en: 'Week 52 Low', ar: 'أدنى 52 أسبوع' },
  'week52_change': { en: 'Week 52 Change', ar: 'تغيير 52 أسبوع' },
  'week52_change_percentage': { en: 'Week 52 Change Percentage', ar: 'نسبة التغيير 52 أسبوع' },
  'week52_range': { en: 'Week 52 Range', ar: 'نطاق 52 أسبوع' },
  'week52_range_percentage': { en: 'Week 52 Range Percentage', ar: 'نسبة نطاق 52 أسبوع' },
  'market_data': { en: 'Market Data', ar: 'بيانات السوق' },
  'stock_details': { en: 'Stock Details', ar: 'تفاصيل الأسهم' },
  'stock_overview': { en: 'Stock Overview', ar: 'نظرة عامة على الأسهم' },
  'stock_performance': { en: 'Stock Performance', ar: 'أداء الأسهم' },
  'stock_analysis': { en: 'Stock Analysis', ar: 'تحليل الأسهم' },
  'stock_news': { en: 'Stock News', ar: 'أخبار الأسهم' },
  'stock_chart': { en: 'Stock Chart', ar: 'رسم بياني للأسهم' },
  '52_week_high': { en: '52 Week High', ar: 'أعلى 52 أسبوع' },
  '52_week_low': { en: '52 Week Low', ar: 'أدنى 52 أسبوع' },
  '52_week_change': { en: '52 Week Change', ar: 'تغيير 52 أسبوع' },
  '52_week_change_percentage': { en: '52 Week Change Percentage', ar: 'نسبة التغيير 52 أسبوع' },
  '52_week_range': { en: '52 Week Range', ar: 'نطاق 52 أسبوع' },
  '52_week_range_percentage': { en: '52 Week Range Percentage', ar: 'نسبة نطاق 52 أسبوع' },
  
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const stored = localStorage.getItem('language') as Language;
    if (stored && (stored === 'en' || stored === 'ar')) {
      setLanguage(stored);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  const t = (key: string): string => {
    return translations[key as keyof typeof translations]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
