export interface Product {
  id: string
  name: string
  type: 'stock' | 'etf' | 'bond' | 'crypto' | 'options' | 'metals' | 'gold' | 'esg' | 'reits' | 'hedge_fund' | 'fx'
  description: string
  expectedReturn: string
  riskLevel: 'low' | 'medium' | 'high'
  minimumInvestment: number
  is_islamic_compliant?: boolean
}

export const productsByRiskLevel = {
  low: [
    {
      id: 'prod_1',
      name: 'Government Bond Fund',
      type: 'bond' as const,
      description: 'Low-risk government-backed bonds with stable returns',
      expectedReturn: '3-4% annually',
      riskLevel: 'low' as const,
      minimumInvestment: 1000
    },
    {
      id: 'prod_2',
      name: 'High-Grade Corporate Bonds',
      type: 'bond' as const,
      description: 'Investment-grade corporate bonds from stable companies',
      expectedReturn: '4-5% annually',
      riskLevel: 'low' as const,
      minimumInvestment: 2500
    },
    {
      id: 'prod_3',
      name: 'Money Market Fund',
      type: 'etf' as const,
      description: 'Ultra-safe short-term investments with high liquidity',
      expectedReturn: '3-3.5% annually',
      riskLevel: 'low' as const,
      minimumInvestment: 500
    },
    {
      id: 'prod_4',
      name: 'CD Ladder Strategy',
      type: 'bond' as const,
      description: 'Insured certificates of deposit with staggered maturities',
      expectedReturn: '4-4.5% annually',
      riskLevel: 'low' as const,
      minimumInvestment: 5000
    }
  ],
  'below-average': [
    {
      id: 'prod_5',
      name: 'Conservative Balanced Fund',
      type: 'etf' as const,
      description: '70% bonds, 30% stocks for modest growth with stability',
      expectedReturn: '5-6% annually',
      riskLevel: 'low' as const,
      minimumInvestment: 5000
    },
    {
      id: 'prod_6',
      name: 'Dividend Aristocrats ETF',
      type: 'etf' as const,
      description: 'Companies with 25+ years of dividend increases',
      expectedReturn: '6-7% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 3000
    },
    {
      id: 'prod_7',
      name: 'Investment-Grade Bond Index',
      type: 'bond' as const,
      description: 'Diversified portfolio of high-quality corporate bonds',
      expectedReturn: '4.5-5.5% annually',
      riskLevel: 'low' as const,
      minimumInvestment: 2500
    },
    {
      id: 'prod_8',
      name: 'Utility Sector Fund',
      type: 'stock' as const,
      description: 'Stable utility companies with steady dividends',
      expectedReturn: '6-8% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 4000
    }
  ],
  moderate: [
    {
      id: 'prod_9',
      name: 'S&P 500 Index Fund',
      type: 'etf' as const,
      description: 'Diversified exposure to 500 leading US companies',
      expectedReturn: '8-10% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 5000
    },
    {
      id: 'prod_10',
      name: 'Balanced Growth Fund',
      type: 'etf' as const,
      description: '60% stocks, 40% bonds for balanced growth',
      expectedReturn: '7-9% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 10000
    },
    {
      id: 'prod_11',
      name: 'Global Diversified Portfolio',
      type: 'etf' as const,
      description: 'International exposure with US and global markets',
      expectedReturn: '9-11% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 15000
    },
    {
      id: 'prod_12',
      name: 'Real Estate Investment Trust (REIT)',
      type: 'reits' as const,
      description: 'Diversified real estate holdings with income potential',
      expectedReturn: '8-10% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 7500
    }
  ],
  'above-average': [
    {
      id: 'prod_13',
      name: 'Growth Stock Fund',
      type: 'stock' as const,
      description: 'Large-cap growth companies in technology and healthcare',
      expectedReturn: '10-13% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 8000
    },
    {
      id: 'prod_14',
      name: 'International Equity Fund',
      type: 'etf' as const,
      description: 'Developed market stocks outside the US',
      expectedReturn: '9-12% annually',
      riskLevel: 'medium' as const,
      minimumInvestment: 10000
    },
    {
      id: 'prod_15',
      name: 'Mid-Cap Growth ETF',
      type: 'etf' as const,
      description: 'Mid-sized companies with strong growth potential',
      expectedReturn: '11-14% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 7500
    },
    {
      id: 'prod_16',
      name: 'Sector Rotation Strategy',
      type: 'hedge_fund' as const,
      description: 'Active management rotating between high-performing sectors',
      expectedReturn: '10-12% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 12000
    }
  ],
  high: [
    {
      id: 'prod_17',
      name: 'Aggressive Growth Portfolio',
      type: 'stock' as const,
      description: 'High-growth technology and innovation companies',
      expectedReturn: '12-15% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 10000
    },
    {
      id: 'prod_18',
      name: 'Emerging Markets Fund',
      type: 'etf' as const,
      description: 'Exposure to rapidly growing developing economies',
      expectedReturn: '13-16% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 15000
    },
    {
      id: 'prod_19',
      name: 'Small-Cap Growth ETF',
      type: 'etf' as const,
      description: 'Small companies with high growth potential',
      expectedReturn: '14-17% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 12000
    },
    {
      id: 'prod_20',
      name: 'Alternative Investments Portfolio',
      type: 'crypto' as const,
      description: 'Private equity, commodities, and cryptocurrency exposure',
      expectedReturn: '15-20% annually',
      riskLevel: 'high' as const,
      minimumInvestment: 25000
    }
  ]
}

export function getRecommendedProducts(riskLevel: 'low' | 'below-average' | 'moderate' | 'above-average' | 'high'): Product[] {
  return productsByRiskLevel[riskLevel]
}
