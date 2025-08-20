# StoxHub React Frontend Integration Guide - Enhanced Version

## Overview
This React frontend provides a complete dashboard for your StoxHub platform with regional stock market support across Egypt, Saudi Arabia, and UAE.

## New Features Added
- ✅ **Multi-Market Support**: Egypt (EGX), Saudi Arabia (TADAWUL), UAE (ADX)
- ✅ **Guest vs Authenticated Views**: Clean guest experience with search-only access
- ✅ **Enhanced Authentication**: JWT token management with auto-refresh
- ✅ **Portfolio Page**: Dedicated portfolio management interface
- ✅ **Complete Arabic Support**: Full bilingual interface with RTL support
- ✅ **Smart Header**: Login button for guests, user profile for authenticated users

## Core Features
- ✅ Elegant green UI/UX design with profit/loss color coding
- ✅ Advanced stock search with market-specific filtering
- ✅ Detailed stock view with comprehensive market data
- ✅ Portfolio overview with real-time metrics
- ✅ Holdings table with sorting and pagination
- ✅ Market overview with indices and top gainers
- ✅ Complete bilingual support (English/Arabic) with RTL layout
- ✅ Authentication system with token management
- ✅ Responsive design for mobile and desktop

## Tech Stack
- React 18 with TypeScript
- Tailwind CSS for styling
- Shadcn/ui component library
- TanStack Query for data fetching
- Wouter for routing
- Lucide React for icons

## File Structure
```
client/
├── src/
│   ├── components/          # UI components
│   │   ├── ui/             # Shadcn base components
│   │   ├── Header.tsx      # Navigation header
│   │   ├── SearchSection.tsx    # Stock search functionality
│   │   ├── StockDetails.tsx     # Detailed stock view
│   │   ├── PortfolioOverview.tsx # Portfolio summary cards
│   │   ├── HoldingsTable.tsx    # User holdings table
│   │   ├── MarketOverview.tsx   # Market data sidebar
│   │   └── AuthModal.tsx        # Authentication modal
│   ├── hooks/              # Custom React hooks
│   │   ├── useLanguage.tsx # Bilingual support
│   │   └── use-toast.ts    # Toast notifications
│   ├── lib/                # Utilities and config
│   │   ├── queryClient.ts  # API client setup
│   │   ├── mockData.ts     # Sample data (replace with real API)
│   │   └── utils.ts        # Helper functions
│   ├── pages/              # Page components
│   │   ├── dashboard.tsx   # Main dashboard
│   │   └── not-found.tsx   # 404 page
│   ├── types/              # TypeScript types
│   │   └── index.ts        # Frontend-specific types
│   ├── App.tsx             # Main app component
│   ├── main.tsx           # App entry point
│   └── index.css          # Global styles
├── package.json           # Dependencies
├── tailwind.config.ts     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite build configuration
```

## Integration with Your Go Backend

### 1. API Endpoints to Implement
Based on the frontend structure, implement these endpoints in your Go backend:

```go
// User Authentication
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout
GET  /api/auth/user

// Stock Search and Data
GET  /api/stocks/search?q={query}
GET  /api/stocks/{symbol}
GET  /api/stocks/market-indices
GET  /api/stocks/top-gainers

// User Portfolio
GET  /api/portfolio/summary
GET  /api/portfolio/holdings
POST /api/portfolio/holdings    // Buy stock
PUT  /api/portfolio/holdings/{id}  // Update holding
DELETE /api/portfolio/holdings/{id}  // Sell stock

// Transactions
GET  /api/transactions/recent
POST /api/transactions         // Record new transaction
```

### 2. Data Models Mapping
The frontend expects these data structures (map from your Go structs):

```typescript
// Stock Search Result
interface SearchResult {
  symbol: string;           // maps to StockSymbol
  companyName: string;      // maps to CompanyName
  market: string;          // maps to Market
  price: number;           // maps to LatestPrice
  changePercentage: number; // maps to ChangePercentage
}

// Portfolio Summary
interface PortfolioSummary {
  totalValue: number;       // calculated from holdings
  totalInvestment: number;  // sum of TotalInvestment
  totalProfit: number;      // sum of Profit
  profitPercentage: number; // calculated percentage
  dayChange: number;        // daily change amount
  dayChangePercentage: number; // daily change percentage
}

// Holdings (matches your Go struct)
interface Holding {
  id: number;
  companyName: string;
  market: string;
  stockSymbol: string;
  quantity: number;
  buyingPrice: number;
  latestPrice: number;
  totalInvestment: number;
  currentValue: number;
  profit: number;
  profitPercent: number;
  // ... other fields from your struct
}
```

### 3. API Configuration
Update the API base URL in `client/src/lib/queryClient.ts`:

```typescript
// Change this to your Go backend URL
const API_BASE_URL = 'http://localhost:8080'; // or your server URL
```

### 4. CORS Configuration
Add CORS headers to your Go backend:

```go
func enableCORS(w http.ResponseWriter) {
    w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
    w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
    w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
}
```

### 5. Authentication Integration
The frontend supports session-based authentication. Update your Go handlers to:
- Set session cookies on login
- Validate sessions on protected routes
- Return user data in the expected format

### 6. Real Data Integration
Replace mock data in `client/src/lib/mockData.ts` by:
1. Removing mock data imports from components
2. Using TanStack Query to fetch real data from your APIs
3. Updating the query keys to match your endpoints

### 7. Build and Deployment
```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# The build files will be in the 'dist' folder
# Serve these static files from your Go backend
```

### 8. Static File Serving in Go
Serve the built React app from your Go backend:

```go
// Serve static files
fs := http.FileServer(http.Dir("./client/dist"))
http.Handle("/", fs)

// API routes
http.HandleFunc("/api/", apiHandler)
```

## Environment Variables
Create a `.env` file in the client directory:

```
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_NAME=StoxHub
```

## Features to Connect
1. **Stock Search**: Connect to your Egyptian stock data API
2. **Portfolio Data**: Fetch user holdings from your database
3. **Market Data**: Connect to real market indices and gainers
4. **Authentication**: Integrate with your user system
5. **Real-time Updates**: Add WebSocket support for live prices

## Customization
- Update colors in `client/src/index.css` to match your brand
- Modify translations in `client/src/hooks/useLanguage.tsx`
- Add more stock markets or data fields as needed
- Customize the UI components in the `components` folder

## Support
The frontend is fully functional with mock data and ready for integration with your Go backend. All components are responsive and include proper error handling.