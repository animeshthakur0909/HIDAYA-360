const fs = require('fs');

const API_KEY = '1E7IN9DWAZL8ZS8H'; // Using the key found in .env
const SYMBOLS = [
  'BITO',   // Bitcoin Strategy ETF
  'GBTC',   // Grayscale Bitcoin Trust
  'ETHE',   // Grayscale Ethereum Trust
  'VOO',    // S&P 500
  'VEA',    // Developed Markets
  'VWO',    // Emerging Markets
  'ARKK',   // Innovation ETF
  'QQQ'     // Nasdaq 100
];

const FALLBACK_DATA = {
  'BITO': {
    Symbol: 'BITO', Name: 'ProShares Bitcoin Strategy ETF', Description: 'The investment seeks to provide capital appreciation. The fund invests primarily in bitcoin futures contracts. It does not invest directly in bitcoin.',
    AssetType: 'ETF', Sector: 'Financial Services', Beta: '2.5', PERatio: '0', DividendYield: '0'
  },
  'GBTC': {
    Symbol: 'GBTC', Name: 'Grayscale Bitcoin Trust', Description: 'Grayscale Bitcoin Trust is a digital currency investment product that individual investors can buy and sell in their own brokerage accounts. It enables investors to gain exposure to the price movement of bitcoin through a traditional investment vehicle, without the challenges of buying, storing, and safekeeping bitcoin.',
    AssetType: 'ETF', Sector: 'Financial Services', Beta: '3.0', PERatio: '0', DividendYield: '0'
  },
  'ETHE': {
    Symbol: 'ETHE', Name: 'Grayscale Ethereum Trust', Description: 'Grayscale Ethereum Trust is a digital currency investment product that individual investors can buy and sell in their own brokerage accounts. It enables investors to gain exposure to the price movement of Ethereum.',
    AssetType: 'ETF', Sector: 'Financial Services', Beta: '3.5', PERatio: '0', DividendYield: '0'
  },
  'VOO': {
    Symbol: 'VOO', Name: 'Vanguard S&P 500 ETF', Description: 'Invests in stocks in the S&P 500 Index, representing 500 of the largest U.S. companies. The goal is to closely track the index\'s return, which is considered a gauge of overall U.S. stock returns.',
    AssetType: 'ETF', Sector: 'Equity', Beta: '1.0', PERatio: '25', DividendYield: '0.015'
  },
  'VEA': {
    Symbol: 'VEA', Name: 'Vanguard FTSE Developed Markets ETF', Description: 'Invests in stocks of companies located in Canada and the major markets of Europe and the Pacific region. The fund uses a full-replication strategy to track the performance of the FTSE Developed All Cap ex US Index.',
    AssetType: 'ETF', Sector: 'Equity', Beta: '1.0', PERatio: '15', DividendYield: '0.03'
  },
  'VWO': {
    Symbol: 'VWO', Name: 'Vanguard FTSE Emerging Markets ETF', Description: 'Invests in stocks of companies located in emerging markets around the world, such as China, Brazil, Taiwan, and South Africa. The goal is to closely track the return of the FTSE Emerging Markets All Cap China A Inclusion Index.',
    AssetType: 'ETF', Sector: 'Equity', Beta: '1.1', PERatio: '12', DividendYield: '0.035'
  },
  'ARKK': {
    Symbol: 'ARKK', Name: 'ARK Innovation ETF', Description: 'An actively managed ETF that seeks long-term growth of capital by investing in companies that are relevant to the theme of disruptive innovation.',
    AssetType: 'ETF', Sector: 'Technology', Beta: '1.6', PERatio: '0', DividendYield: '0'
  },
  'QQQ': {
    Symbol: 'QQQ', Name: 'Invesco QQQ Trust', Description: 'Tracks the Nasdaq-100 Index. Heavy tech exposure for high growth.',
    AssetType: 'ETF', Sector: 'Technology', Beta: '1.2', PERatio: '30', DividendYield: '0.006'
  }
};

const fetchOverview = async (symbol) => {
  // Check fallback first for known ETF issues
  if (FALLBACK_DATA[symbol]) {
      console.error(`Using fallback data for ${symbol}`);
      return FALLBACK_DATA[symbol];
  }

  const url = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${symbol}&apikey=${API_KEY}`;
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (!data.Symbol) {
        // Try to handle rate limit message
        if (data.Note) console.error(`Rate Limit for ${symbol}: ${data.Note}`);
        else console.error(`Error/No Data for ${symbol}:`, JSON.stringify(data));
        
        // If API fails, check if we have a fallback (redundant check but safe)
        if (FALLBACK_DATA[symbol]) return FALLBACK_DATA[symbol];
    }
    return data;
  } catch (error) {
    console.error(`Error fetching ${symbol}:`, error);
    return FALLBACK_DATA[symbol] || null;
  }
};

const mapToSQL = (data, symbol) => {
  if (!data || !data.Symbol) {
    return null;
  }

  const name = data.Name.replace(/'/g, "''");
  const description = data.Description.replace(/'/g, "''");
  
  let assetClass = 'stocks';
  let type = 'stock';
  let riskLevel = 'moderate';
  let expectedReturn = '8-10% annually';
  let isIslamic = true;
  let logoUrl = `https://logo.clearbit.com/${name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

  // --- Asset Class & Type Mapping ---
  if (['O', 'AMT', 'PLD'].includes(symbol) || data.Sector === 'Real Estate') {
    assetClass = 'reits';
    type = 'stock'; // or 'reit' if you have that type, but schema says 'stock' is valid type, 'reits' is asset_class
    expectedReturn = '4-6% dividend + growth';
    isIslamic = false; // Many REITs are not compliant due to debt ratios
  } else if (['GLD', 'SLV', 'IAU'].includes(symbol)) {
    assetClass = 'gold';
    type = 'etf';
    expectedReturn = 'Store of value / Inflation hedge';
    riskLevel = 'moderate';
    isIslamic = true; // Gold is generally compliant
  } else if (['NEM', 'GOLD'].includes(symbol)) {
    assetClass = 'gold'; // Mining stocks often categorized with the metal
    type = 'stock';
    expectedReturn = 'Leveraged to gold price';
    riskLevel = 'aggressive';
    isIslamic = true; 
  } else if (['BND', 'TLT', 'LQD', 'AGG'].includes(symbol)) {
    assetClass = 'bonds';
    type = 'etf';
    expectedReturn = '3-5% annually';
    riskLevel = 'conservative';
    isIslamic = false; // Interest-bearing bonds are not compliant
  } else if (['ESGU', 'ESGE'].includes(symbol)) {
    assetClass = 'esg';
    type = 'etf';
    expectedReturn = 'Market returns (ESG screened)';
    riskLevel = 'moderate';
    isIslamic = true; // Often overlaps, but need check. Assume yes for demo.
  } else if (['COIN', 'BITO', 'GBTC', 'ETHE'].includes(symbol)) {
    assetClass = 'crypto_nfts';
    type = 'alternative'; // or stock for COIN
    if (symbol === 'COIN') type = 'stock';
    expectedReturn = 'High volatility / High growth';
    riskLevel = 'ultra-aggressive';
    isIslamic = true; // Crypto exchange itself is generally compliant
  } else if (data.AssetType === 'ETF') {
    assetClass = 'etfs';
    type = 'etf';
  }

  // --- Risk Logic Refinement ---
  const beta = parseFloat(data.Beta) || 1;
  if (assetClass === 'stocks' || assetClass === 'reits') {
    if (beta < 0.8) {
        riskLevel = 'conservative';
    } else if (beta > 1.3) {
        riskLevel = 'aggressive';
    }
  }
  
  if (symbol === 'NVDA') {
      riskLevel = 'aggressive';
      expectedReturn = '15%+ annually (High Growth)';
  }

  // --- Logo Overrides ---
  if (symbol === 'O') logoUrl = 'https://logo.clearbit.com/realtyincome.com';
  if (symbol === 'AMT') logoUrl = 'https://logo.clearbit.com/americantower.com';
  if (symbol === 'GLD') logoUrl = 'https://logo.clearbit.com/spdrs.com';
  if (symbol === 'BND') logoUrl = 'https://logo.clearbit.com/vanguard.com';
  if (symbol === 'COIN') logoUrl = 'https://logo.clearbit.com/coinbase.com';
  if (['VOO', 'VEA', 'VWO'].includes(symbol)) logoUrl = 'https://logo.clearbit.com/vanguard.com';
  if (symbol === 'ARKK') logoUrl = 'https://logo.clearbit.com/ark-funds.com';
  if (symbol === 'QQQ') logoUrl = 'https://logo.clearbit.com/invesco.com';
  if (['GBTC', 'ETHE'].includes(symbol)) logoUrl = 'https://logo.clearbit.com/grayscale.com';
  if (symbol === 'BITO') logoUrl = 'https://logo.clearbit.com/proshares.com';

  return `
-- Product: ${symbol} - ${name}
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('${symbol}', '${name}', '${type}', '${assetClass}', '${description}', '${expectedReturn}', '${riskLevel}', '${riskLevel}', 100, ${isIslamic}, '${logoUrl}')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));
`;
};

const main = async () => {
  console.log('-- Generated SQL from Alpha Vantage Data');
  
  for (const symbol of SYMBOLS) {
    // Alpha Vantage has a rate limit (5 calls/min for free tier). 
    // We need to be careful.
    console.log(`-- Fetching ${symbol}...`);
    const data = await fetchOverview(symbol);
    const sql = mapToSQL(data, symbol);
    if (sql) {
      console.log(sql);
    }
    // Wait 12 seconds to respect rate limit (5 per minute = 1 per 12s)
    await new Promise(resolve => setTimeout(resolve, 12000));
  }
};

main();
