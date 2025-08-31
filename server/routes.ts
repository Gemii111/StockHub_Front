import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type RawCompany = {
  symbol?: string;
  ticker?: string;
  companyName?: string;
  company_name?: string;
  name?: string;
  market?: string;
  exchange?: string;
};

type Company = { symbol: string; name: string; market: string };

function normalizeCompany(raw: RawCompany): Company | null {
  const symbol = (raw.symbol || raw.ticker || "").toString().trim();
  const name = (raw.name || raw.companyName || raw.company_name || "").toString().trim();
  const market = (raw.market || raw.exchange || "").toString().trim();
  if (!symbol || !name) return null;
  return { symbol, name, market };
}

function loadCompaniesFromFile(): Company[] | null {
  const candidateFiles = [
    path.resolve(__dirname, "..", "shared", "companies.json"),
    path.resolve(__dirname, "..", "attached_assets", "companies.json"),
  ];

  for (const filePath of candidateFiles) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, "utf-8");
      const json = JSON.parse(raw) as any;
      const rawList: any[] = Array.isArray(json) ? json : (json?.companies ?? json?.rows ?? []);
      const list: Company[] = rawList
        .map((c) => normalizeCompany(c))
        .filter((c): c is Company => Boolean(c));
      if (list.length > 0) return list;
    } catch {}
  }
  return null;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)
  // AI Analysis endpoints
  app.post('/api/ai/analyze-stock', async (req: Request, res: Response) => {
    try {
      const { symbol, companyName, currentPrice, changePercent, market } = req.body;

      // Simulate AI analysis processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate AI analysis response
      const analysis = {
        sentiment: changePercent > 0 ? 'bullish' : changePercent < -2 ? 'bearish' : 'neutral',
        confidenceScore: Math.floor(Math.random() * 20) + 75,
        priceTarget: currentPrice * (1 + (Math.random() * 0.3 - 0.15)),
        recommendation: changePercent > 5 ? 'buy' : changePercent < -5 ? 'sell' : 'hold',
        keyInsights: [
          `${companyName} shows strong technical indicators in the ${market} market`,
          `Current price momentum suggests continued interest from institutional investors`,
          `Market sentiment analysis indicates positive outlook based on recent trading patterns`,
          `Risk-adjusted returns appear favorable compared to sector peers`
        ],
        riskFactors: [
          `Market volatility in ${market} region may impact short-term performance`,
          `Currency fluctuations could affect international investment returns`,
          `Sector-specific risks related to regulatory changes in the region`
        ],
        technicalIndicators: {
          rsi: Math.floor(Math.random() * 40) + 30,
          macd: Math.random() > 0.5 ? 'Bullish' : 'Bearish',
          support: currentPrice * 0.95,
          resistance: currentPrice * 1.08
        },
        fundamentalScore: Math.floor(Math.random() * 3) + 7
      };

      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: 'AI analysis failed' });
    }
  });

  app.post('/api/ai/analyze-portfolio', async (req: Request, res: Response) => {
    try {
      const { holdings, portfolioSummary } = req.body;

      // Simulate AI portfolio analysis processing
      await new Promise(resolve => setTimeout(resolve, 3000));

      const totalValue = portfolioSummary.totalValue;
      const profitPercentage = portfolioSummary.profitPercentage;

      const analysis = {
        overallHealth: profitPercentage > 15 ? 'excellent' : profitPercentage > 5 ? 'good' : profitPercentage > -5 ? 'fair' : 'poor',
        riskScore: Math.floor(Math.random() * 30) + 35,
        diversificationScore: holdings.length > 8 ? 85 : holdings.length > 5 ? 70 : 55,
        performanceGrade: profitPercentage > 10 ? 'A' : profitPercentage > 5 ? 'B+' : profitPercentage > 0 ? 'B' : 'C',
        recommendations: [
          {
            type: 'rebalance',
            reason: 'Consider diversifying into emerging markets to reduce regional concentration risk',
            priority: 'medium'
          },
          {
            type: 'buy',
            symbol: 'EGX30',
            reason: 'Egyptian market index shows strong recovery potential with attractive valuation',
            priority: 'high'
          },
          {
            type: 'hold',
            reason: 'Current positions in top performers should be maintained for long-term growth',
            priority: 'low'
          }
        ],
        sectorAnalysis: [
          { sector: 'Banking & Finance', allocation: 35, recommendation: 'Well-balanced exposure to regional financial sector' },
          { sector: 'Energy & Resources', allocation: 25, recommendation: 'Consider reducing exposure as oil prices stabilize' },
          { sector: 'Technology', allocation: 20, recommendation: 'Increase allocation to benefit from digital transformation' },
          { sector: 'Real Estate', allocation: 20, recommendation: 'Maintain current allocation with focus on commercial properties' }
        ],
        riskFactors: [
          'High concentration in regional markets increases geographical risk',
          'Currency exposure to emerging market volatility',
          'Political and economic instability in some invested regions'
        ],
        opportunities: [
          'Growing technology sector offers expansion opportunities',
          'Infrastructure development projects provide long-term growth potential',
          'ESG investing trends favor sustainable regional companies',
          'Dividend-paying stocks offer income stability in volatile markets'
        ],
        predictedReturns: {
          shortTerm: Math.floor(Math.random() * 10) - 2,
          mediumTerm: Math.floor(Math.random() * 15) + 5,
          longTerm: Math.floor(Math.random() * 20) + 8
        },
        rebalancingSuggestions: [
          {
            action: 'Reduce banking sector exposure by 5%',
            impact: 'Lower concentration risk and improve diversification score'
          },
          {
            action: 'Increase technology sector allocation to 25%',
            impact: 'Capture growth in digital transformation trends'
          }
        ]
      };

      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: 'Portfolio analysis failed' });
    }
  });

  // Companies list endpoint for autocomplete seed data
  app.get('/companies', async (_req: Request, res: Response) => {
    try {
      const fileCompanies = loadCompaniesFromFile();
      if (fileCompanies && fileCompanies.length > 0) {
        return res.json({ companies: fileCompanies });
      }

      // Fallback sample when no dataset file is provided
      const fallback: Company[] = [
        { symbol: 'COMI', name: 'Commercial International Bank', market: 'EGX' },
        { symbol: 'HRHO', name: 'EFG Hermes Holding', market: 'EGX' },
        { symbol: 'TMGH', name: 'Talaat Moustafa Group', market: 'EGX' },
        { symbol: 'EAST.CA', name: 'Eastern Company', market: 'EGX' },
        { symbol: 'FWRY', name: 'Fawry Banking', market: 'EGX' },
        { symbol: 'SABIC', name: 'Saudi Basic Industries Corp', market: 'TADAWUL' },
        { symbol: 'ARAMCO', name: 'Saudi Aramco', market: 'TADAWUL' },
        { symbol: 'ADCB', name: 'Abu Dhabi Commercial Bank', market: 'ADX' },
        { symbol: 'ETISALAT', name: 'Emirates Telecommunications', market: 'ADX' },
      ];
      res.json({ companies: fallback });
    } catch (error) {
      res.status(500).json({ error: 'Failed to load companies' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
