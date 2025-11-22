-- Create users profile table (extends Supabase auth.users)
CREATE TABLE public.user_profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  phone TEXT,
  age_group TEXT CHECK (age_group IN ('YOUNG', 'MID_CAREER', 'SENIOR')),
  experience_level TEXT CHECK (experience_level IN ('BEGINNER', 'STABLE', 'ADVANCED')),
  time_horizon TEXT CHECK (time_horizon IN ('SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM')),
  income_need TEXT CHECK (income_need IN ('HNWI', 'MODERATE_INCOME', 'LOW_ZERO_INCOME')),
  life_stage TEXT CHECK (life_stage IN ('EARLY_CAREER', 'MID_CAREER', 'RETIRING')),
  is_islamic_compliant BOOLEAN DEFAULT false,
  -- Advanced financial profile fields
  has_specific_goal BOOLEAN,
  monthly_income NUMERIC(12, 2),
  liquid_assets NUMERIC(12, 2),
  total_debt NUMERIC(12, 2),
  primary_goal TEXT,
  goal_amount NUMERIC(12, 2),
  goal_timeline INTEGER,
  monthly_investment NUMERIC(12, 2),
  expected_return NUMERIC(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create risk assessments table
CREATE TABLE public.risk_assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  answers JSONB NOT NULL,
  risk_score INTEGER NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('ultra-conservative', 'conservative', 'moderate', 'aggressive', 'ultra-aggressive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create product packages table
CREATE TABLE public.product_packages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  assessment_id UUID REFERENCES public.risk_assessments ON DELETE CASCADE NOT NULL,
  package_type TEXT NOT NULL,
  products JSONB NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'signed', 'active', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create signatures table
CREATE TABLE public.signatures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  package_id UUID REFERENCES public.product_packages ON DELETE CASCADE NOT NULL,
  signature_data TEXT NOT NULL,
  ip_address TEXT,
  signed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create contact leads table (for landing page)
CREATE TABLE public.contact_leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create products table
CREATE TABLE public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('stock', 'bond', 'etf', 'mutual_fund', 'alternative')),
  asset_class TEXT NOT NULL CHECK (asset_class IN ('stocks', 'etfs', 'bonds', 'crypto_nfts', 'options', 'metals', 'gold', 'esg', 'reits', 'hedge_funds', 'fx')),
  description TEXT NOT NULL,
  expected_return TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('ultra-conservative', 'conservative', 'moderate', 'aggressive', 'ultra-aggressive')),
  target_risk_profile TEXT NOT NULL CHECK (target_risk_profile IN ('ultra-conservative', 'conservative', 'moderate', 'aggressive', 'ultra-aggressive')),
  minimum_investment INTEGER NOT NULL,
  logo_url TEXT,
  is_islamic_compliant BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create tags table
CREATE TABLE public.tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('age_group', 'experience_level', 'time_horizon', 'income_need', 'life_stage')),
  value TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(category, value)
);

-- Create product_tags junction table (many-to-many relationship)
CREATE TABLE public.product_tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES public.products ON DELETE CASCADE NOT NULL,
  tag_id UUID REFERENCES public.tags ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(product_id, tag_id)
);

-- Enable Row Level Security
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_tags ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Policies for risk_assessments
CREATE POLICY "Users can view own assessments" ON public.risk_assessments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments" ON public.risk_assessments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies for product_packages
CREATE POLICY "Users can view own packages" ON public.product_packages
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own packages" ON public.product_packages
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own packages" ON public.product_packages
  FOR UPDATE USING (auth.uid() = user_id);

-- Policies for signatures
CREATE POLICY "Users can view own signatures" ON public.signatures
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own signatures" ON public.signatures
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Contact leads are public insert
CREATE POLICY "Anyone can insert contact leads" ON public.contact_leads
  FOR INSERT WITH CHECK (true);

-- Policies for products (read-only for all authenticated users)
CREATE POLICY "Anyone can view active products" ON public.products
  FOR SELECT USING (is_active = true);

-- Policies for tags (read-only for all users)
CREATE POLICY "Anyone can view tags" ON public.tags
  FOR SELECT USING (true);

-- Policies for product_tags (read-only for all users)
CREATE POLICY "Anyone can view product tags" ON public.product_tags
  FOR SELECT USING (true);

-- Create indexes for performance
CREATE INDEX idx_risk_assessments_user_id ON public.risk_assessments(user_id);
CREATE INDEX idx_product_packages_user_id ON public.product_packages(user_id);
CREATE INDEX idx_signatures_user_id ON public.signatures(user_id);
CREATE INDEX idx_contact_leads_created_at ON public.contact_leads(created_at);
CREATE INDEX idx_products_risk_profile ON public.products(target_risk_profile, is_active);
CREATE INDEX idx_products_code ON public.products(product_code);
CREATE INDEX idx_tags_category ON public.tags(category);
CREATE INDEX idx_product_tags_product_id ON public.product_tags(product_id);
CREATE INDEX idx_product_tags_tag_id ON public.product_tags(tag_id);

-- Insert initial products data
-- Ultra-Conservative risk tolerance products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, display_order) VALUES
('PROD_UC_001', 'Vanguard Total Bond Market Index Fund (VBTLX)', 'bond', 'bonds', 'Broad exposure to U.S. investment-grade bonds with stable returns', '4-5% annually', 'ultra-conservative', 'ultra-conservative', 3000, 'https://logo.clearbit.com/vanguard.com?size=128', 1),
('PROD_UC_002', 'iShares Core U.S. Aggregate Bond ETF (AGG)', 'etf', 'bonds', 'Tracks the Bloomberg U.S. Aggregate Bond Index for diversified bond exposure', '3.5-4.5% annually', 'ultra-conservative', 'ultra-conservative', 2500, 'https://logo.clearbit.com/ishares.com?size=128', 2),
('PROD_UC_003', 'Vanguard Prime Money Market Fund (VMMXX)', 'mutual_fund', 'bonds', 'Ultra-safe short-term investments with high liquidity and stability', '3-3.5% annually', 'ultra-conservative', 'ultra-conservative', 3000, 'https://logo.clearbit.com/vanguard.com?size=128', 3),
('PROD_UC_004', 'Fidelity Government Money Market Fund (SPAXX)', 'mutual_fund', 'bonds', 'Invests in U.S. Treasury and government agency securities', '3-4% annually', 'ultra-conservative', 'ultra-conservative', 500, 'https://logo.clearbit.com/fidelity.com?size=128', 4),
('PROD_UC_005', 'SPDR Portfolio Short Term Treasury ETF (SPTS)', 'etf', 'bonds', 'Short-term U.S. Treasury bonds with minimal credit risk', '3.2-4% annually', 'ultra-conservative', 'ultra-conservative', 1000, 'https://logo.clearbit.com/spdrs.com?size=128', 5),
('PROD_UC_006', 'iShares Short Treasury Bond ETF (SHV)', 'etf', 'bonds', 'Ultra-short maturity Treasury securities for capital preservation', '3-3.8% annually', 'ultra-conservative', 'ultra-conservative', 1500, 'https://logo.clearbit.com/ishares.com?size=128', 6),
('PROD_UC_007', 'Vanguard High Dividend Yield ETF (VYM)', 'etf', 'stocks', 'Large-cap dividend stocks for income-focused conservative investors', '5-6% annually', 'ultra-conservative', 'ultra-conservative', 2000, 'https://logo.clearbit.com/vanguard.com?size=128', 7),
('PROD_UC_008', 'Invesco DB Gold Fund (DGL)', 'etf', 'gold', 'Physical gold tracking for wealth preservation and inflation hedge', '2-4% annually', 'ultra-conservative', 'ultra-conservative', 2500, 'https://logo.clearbit.com/invesco.com?size=128', 8);

-- Conservative risk tolerance products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, display_order) VALUES
('PROD_CON_001', 'Vanguard Balanced Index Fund (VBIAX)', 'mutual_fund', 'etfs', '60% stocks, 40% bonds for modest growth with stability', '6-7% annually', 'conservative', 'conservative', 3000, 'https://logo.clearbit.com/vanguard.com?size=128', 1),
('PROD_CON_002', 'SPDR S&P Dividend ETF (SDY)', 'etf', 'stocks', 'High dividend yield stocks from S&P Composite 1500 index', '6-8% annually', 'conservative', 'conservative', 1000, 'https://logo.clearbit.com/spdrs.com?size=128', 2),
('PROD_CON_003', 'Fidelity Investment Grade Bond Fund (FBNDX)', 'mutual_fund', 'bonds', 'Diversified portfolio of investment-grade corporate and government bonds', '4.5-5.5% annually', 'conservative', 'conservative', 2500, 'https://logo.clearbit.com/fidelity.com?size=128', 3),
('PROD_CON_004', 'Vanguard Utilities Index Fund (VPU)', 'etf', 'stocks', 'Stable utility sector companies with steady dividends', '6-8% annually', 'conservative', 'conservative', 4000, 'https://logo.clearbit.com/vanguard.com?size=128', 4),
('PROD_CON_005', 'iShares U.S. Preferred Stock ETF (PFF)', 'etf', 'stocks', 'Preferred stocks offering higher yields than common stocks', '6-7% annually', 'conservative', 'conservative', 2000, 'https://logo.clearbit.com/ishares.com?size=128', 5),
('PROD_CON_006', 'Schwab U.S. Dividend Equity ETF (SCHD)', 'etf', 'stocks', 'Quality dividend-paying U.S. companies with strong fundamentals', '7-8% annually', 'conservative', 'conservative', 1500, 'https://logo.clearbit.com/schwab.com?size=128', 6),
('PROD_CON_007', 'Vanguard ESG U.S. Stock ETF (ESGV)', 'etf', 'esg', 'ESG-screened large and mid-cap U.S. stocks', '7-9% annually', 'conservative', 'conservative', 2000, 'https://logo.clearbit.com/vanguard.com?size=128', 7),
('PROD_CON_008', 'iShares Global REIT ETF (REET)', 'etf', 'reits', 'Global real estate investment trusts for income and diversification', '6-8% annually', 'conservative', 'conservative', 2500, 'https://logo.clearbit.com/ishares.com?size=128', 8),
('PROD_CON_009', 'SPDR Gold Shares (GLD)', 'etf', 'gold', 'Physical gold-backed ETF for portfolio diversification', '3-5% annually', 'conservative', 'conservative', 1000, 'https://logo.clearbit.com/spdrs.com?size=128', 9),
('PROD_CON_010', 'VanEck Vectors Gold Miners ETF (GDX)', 'etf', 'metals', 'Gold mining companies for leveraged gold exposure', '8-12% annually', 'conservative', 'conservative', 1500, 'https://logo.clearbit.com/vaneck.com?size=128', 10);

-- Moderate risk tolerance products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, display_order) VALUES
('PROD_MOD_001', 'Vanguard S&P 500 ETF (VOO)', 'etf', 'etfs', 'Tracks the S&P 500 index with 500 leading U.S. companies', '8-10% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 1),
('PROD_MOD_002', 'Fidelity 500 Index Fund (FXAIX)', 'mutual_fund', 'stocks', 'Low-cost S&P 500 index fund for diversified U.S. equity exposure', '8-10% annually', 'moderate', 'moderate', 0, 'https://logo.clearbit.com/fidelity.com?size=128', 2),
('PROD_MOD_003', 'Vanguard Total World Stock ETF (VT)', 'etf', 'etfs', 'Global equity exposure across developed and emerging markets', '7-9% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 3),
('PROD_MOD_004', 'Vanguard Real Estate ETF (VNQ)', 'etf', 'reits', 'REITs providing diversified real estate exposure with dividend income', '8-10% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 4),
('PROD_MOD_005', 'iShares Core MSCI Total International Stock ETF (IXUS)', 'etf', 'stocks', 'Broad international equity diversification outside U.S.', '7-10% annually', 'moderate', 'moderate', 1500, 'https://logo.clearbit.com/ishares.com?size=128', 5),
('PROD_MOD_006', 'Invesco QQQ Trust (QQQ)', 'etf', 'stocks', 'Nasdaq-100 Index tracking tech and growth companies', '10-12% annually', 'moderate', 'moderate', 2000, 'https://logo.clearbit.com/invesco.com?size=128', 6),
('PROD_MOD_007', 'Vanguard Mid-Cap ETF (VO)', 'etf', 'stocks', 'Mid-sized U.S. companies balancing growth and stability', '8-11% annually', 'moderate', 'moderate', 1500, 'https://logo.clearbit.com/vanguard.com?size=128', 7),
('PROD_MOD_008', 'SPDR S&P 500 ESG ETF (EFIV)', 'etf', 'esg', 'S&P 500 ESG Index for sustainable investing', '8-10% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/spdrs.com?size=128', 8),
('PROD_MOD_009', 'iShares Silver Trust (SLV)', 'etf', 'metals', 'Physical silver exposure for precious metals diversification', '6-10% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/ishares.com?size=128', 9),
('PROD_MOD_010', 'Invesco DB Commodity Index Tracking Fund (DBC)', 'etf', 'metals', 'Diversified commodity exposure including energy and metals', '5-9% annually', 'moderate', 'moderate', 2000, 'https://logo.clearbit.com/invesco.com?size=128', 10),
('PROD_MOD_011', 'Grayscale Bitcoin Trust (GBTC)', 'alternative', 'crypto_nfts', 'Bitcoin exposure through publicly traded trust', '15-30% annually', 'moderate', 'moderate', 500, 'https://logo.clearbit.com/grayscale.com?size=128', 11),
('PROD_MOD_012', 'Global X Blockchain ETF (BKCH)', 'etf', 'crypto_nfts', 'Companies developing blockchain technology', '12-18% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/globalxetfs.com?size=128', 12);

-- Aggressive risk tolerance products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, display_order) VALUES
('PROD_AGG_001', 'Vanguard Growth ETF (VUG)', 'etf', 'stocks', 'Large-cap U.S. growth stocks in technology, healthcare, and consumer', '10-13% annually', 'aggressive', 'aggressive', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 1),
('PROD_AGG_002', 'iShares MSCI EAFE ETF (EFA)', 'etf', 'stocks', 'International equity exposure to developed markets in Europe, Asia, Far East', '7-10% annually', 'aggressive', 'aggressive', 1000, 'https://logo.clearbit.com/ishares.com?size=128', 2),
('PROD_AGG_003', 'Vanguard Mid-Cap Growth ETF (VOT)', 'etf', 'stocks', 'Mid-sized U.S. companies with strong growth potential', '9-12% annually', 'aggressive', 'aggressive', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 3),
('PROD_AGG_004', 'Fidelity Select Technology Portfolio (FSPTX)', 'mutual_fund', 'stocks', 'Technology sector fund focused on innovative companies', '10-14% annually', 'aggressive', 'aggressive', 0, 'https://logo.clearbit.com/fidelity.com?size=128', 4),
('PROD_AGG_005', 'iShares Russell 2000 Growth ETF (IWO)', 'etf', 'stocks', 'Small-cap growth companies with high potential', '12-16% annually', 'aggressive', 'aggressive', 2000, 'https://logo.clearbit.com/ishares.com?size=128', 5),
('PROD_AGG_006', 'First Trust Cloud Computing ETF (SKYY)', 'etf', 'stocks', 'Cloud computing and SaaS companies', '11-15% annually', 'aggressive', 'aggressive', 1500, 'https://logo.clearbit.com/ftportfolios.com?size=128', 6),
('PROD_AGG_007', 'Global X Lithium & Battery Tech ETF (LIT)', 'etf', 'stocks', 'Lithium mining and battery technology for EV revolution', '13-18% annually', 'aggressive', 'aggressive', 2000, 'https://logo.clearbit.com/globalxetfs.com?size=128', 7),
('PROD_AGG_008', 'SPDR S&P Biotech ETF (XBI)', 'etf', 'stocks', 'Biotechnology companies with breakthrough potential', '12-20% annually', 'aggressive', 'aggressive', 1500, 'https://logo.clearbit.com/spdrs.com?size=128', 8),
('PROD_AGG_009', 'VanEck Vectors Semiconductor ETF (SMH)', 'etf', 'stocks', 'Semiconductor companies powering AI and technology', '14-18% annually', 'aggressive', 'aggressive', 2500, 'https://logo.clearbit.com/vaneck.com?size=128', 9),
('PROD_AGG_010', 'Invesco Solar ETF (TAN)', 'etf', 'esg', 'Solar energy companies for clean energy transition', '10-16% annually', 'aggressive', 'aggressive', 1800, 'https://logo.clearbit.com/invesco.com?size=128', 10),
('PROD_AGG_011', 'iShares U.S. Home Construction ETF (ITB)', 'etf', 'reits', 'Homebuilders and construction materials', '11-15% annually', 'aggressive', 'aggressive', 1500, 'https://logo.clearbit.com/ishares.com?size=128', 11),
('PROD_AGG_012', 'ProShares Ultra QQQ (QLD)', 'etf', 'options', '2x leveraged Nasdaq-100 Index exposure', '20-30% annually', 'aggressive', 'aggressive', 3000, 'https://logo.clearbit.com/proshares.com?size=128', 12);

-- Ultra-Aggressive risk tolerance products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, display_order) VALUES
('PROD_UA_001', 'Vanguard Information Technology ETF (VGT)', 'etf', 'stocks', 'Technology sector concentration for maximum growth potential', '12-16% annually', 'ultra-aggressive', 'ultra-aggressive', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 1),
('PROD_UA_002', 'iShares MSCI Emerging Markets ETF (EEM)', 'etf', 'stocks', 'Exposure to rapidly growing developing economies in Asia, Latin America', '8-14% annually', 'ultra-aggressive', 'ultra-aggressive', 1000, 'https://logo.clearbit.com/ishares.com?size=128', 2),
('PROD_UA_003', 'Vanguard Small-Cap Growth ETF (VBK)', 'etf', 'stocks', 'Small-cap U.S. companies with high growth potential', '10-15% annually', 'ultra-aggressive', 'ultra-aggressive', 1000, 'https://logo.clearbit.com/vanguard.com?size=128', 3),
('PROD_UA_004', 'ARK Innovation ETF (ARKK)', 'etf', 'stocks', 'Disruptive innovation focus: AI, robotics, fintech, genomics', '15-25% annually', 'ultra-aggressive', 'ultra-aggressive', 1000, 'https://logo.clearbit.com/ark-invest.com?size=128', 4),
('PROD_UA_005', 'ARK Genomic Revolution ETF (ARKG)', 'etf', 'stocks', 'Gene editing, CRISPR, and genomics companies', '14-24% annually', 'ultra-aggressive', 'ultra-aggressive', 1200, 'https://logo.clearbit.com/ark-invest.com?size=128', 5),
('PROD_UA_006', 'ARK Autonomous Tech & Robotics ETF (ARKQ)', 'etf', 'stocks', 'Autonomous vehicles, robotics, 3D printing, space exploration', '15-25% annually', 'ultra-aggressive', 'ultra-aggressive', 1200, 'https://logo.clearbit.com/ark-invest.com?size=128', 6),
('PROD_UA_007', 'ARK Next Generation Internet ETF (ARKW)', 'etf', 'stocks', 'Cloud computing, e-commerce, digital media, fintech', '14-26% annually', 'ultra-aggressive', 'ultra-aggressive', 1200, 'https://logo.clearbit.com/ark-invest.com?size=128', 7),
('PROD_UA_008', 'Global X Artificial Intelligence & Technology ETF (AIQ)', 'etf', 'stocks', 'AI, machine learning, and neural networks companies', '16-28% annually', 'ultra-aggressive', 'ultra-aggressive', 2000, 'https://logo.clearbit.com/globalxetfs.com?size=128', 8),
('PROD_UA_009', 'Invesco Nasdaq Internet ETF (PNQI)', 'etf', 'stocks', 'Internet companies with high growth potential', '13-20% annually', 'ultra-aggressive', 'ultra-aggressive', 1500, 'https://logo.clearbit.com/invesco.com?size=128', 9),
('PROD_UA_010', 'Global X Robotics & Artificial Intelligence ETF (BOTZ)', 'etf', 'stocks', 'Industrial robotics and automation', '15-22% annually', 'ultra-aggressive', 'ultra-aggressive', 1800, 'https://logo.clearbit.com/globalxetfs.com?size=128', 10),
('PROD_UA_011', 'ETFMG Prime Cyber Security ETF (HACK)', 'etf', 'stocks', 'Cybersecurity companies protecting digital infrastructure', '12-18% annually', 'ultra-aggressive', 'ultra-aggressive', 1500, 'https://logo.clearbit.com/etfmg.com?size=128', 11),
('PROD_UA_012', 'iShares MSCI China ETF (MCHI)', 'etf', 'stocks', 'Large and mid-cap Chinese equities', '10-18% annually', 'ultra-aggressive', 'ultra-aggressive', 2000, 'https://logo.clearbit.com/ishares.com?size=128', 12),
('PROD_UA_013', 'iShares MSCI India ETF (INDA)', 'etf', 'stocks', 'Indian market exposure with demographic growth', '11-19% annually', 'ultra-aggressive', 'ultra-aggressive', 1800, 'https://logo.clearbit.com/ishares.com?size=128', 13),
('PROD_UA_014', 'VanEck Vectors Africa Index ETF (AFK)', 'etf', 'stocks', 'Frontier African markets with high growth potential', '12-22% annually', 'ultra-aggressive', 'ultra-aggressive', 2500, 'https://logo.clearbit.com/vaneck.com?size=128', 14),
('PROD_UA_015', 'ProShares UltraPro QQQ (TQQQ)', 'etf', 'options', '3x leveraged Nasdaq-100 for maximum volatility', '30-60% annually', 'ultra-aggressive', 'ultra-aggressive', 5000, 'https://logo.clearbit.com/proshares.com?size=128', 15),
('PROD_UA_016', 'Grayscale Ethereum Trust (ETHE)', 'alternative', 'crypto_nfts', 'Ethereum exposure through publicly traded trust', '20-40% annually', 'ultra-aggressive', 'ultra-aggressive', 500, 'https://logo.clearbit.com/grayscale.com?size=128', 16),
('PROD_UA_017', 'Bitwise 10 Crypto Index Fund (BITW)', 'alternative', 'crypto_nfts', 'Diversified cryptocurrency portfolio top 10 by market cap', '25-50% annually', 'ultra-aggressive', 'ultra-aggressive', 1000, 'https://logo.clearbit.com/bitwiseinvestments.com?size=128', 17),
('PROD_UA_018', 'ProShares Bitcoin Strategy ETF (BITO)', 'etf', 'crypto_nfts', 'Bitcoin futures exposure with regulatory approval', '18-35% annually', 'ultra-aggressive', 'ultra-aggressive', 500, 'https://logo.clearbit.com/proshares.com?size=128', 18),
('PROD_UA_019', 'Simplify Volatility Premium ETF (SVOL)', 'alternative', 'options', 'Short volatility strategy for premium capture', '15-25% annually', 'ultra-aggressive', 'ultra-aggressive', 3000, 'https://logo.clearbit.com/simplify.us?size=128', 19),
('PROD_UA_020', 'SPDR Gold MiniShares Trust (GLDM)', 'etf', 'gold', 'Low-cost gold exposure with speculative timing', '5-15% annually', 'ultra-aggressive', 'ultra-aggressive', 500, 'https://logo.clearbit.com/spdrs.com?size=128', 20);

-- Islamic Compliant (Shariah-Compliant) Products - across all risk levels
-- Conservative Islamic products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, is_islamic_compliant, display_order) VALUES
('PROD_ISL_001', 'Wahed FTSE USA Shariah ETF (HLAL)', 'etf', 'stocks', 'Shariah-compliant U.S. large-cap equities excluding prohibited sectors', '7-9% annually', 'conservative', 'conservative', 1500, 'https://logo.clearbit.com/wahedinvest.com?size=128', true, 1),
('PROD_ISL_002', 'SP Funds S&P 500 Sharia Industry Exclusions ETF (SPUS)', 'etf', 'stocks', 'S&P 500 companies filtered for Islamic compliance', '7-9% annually', 'conservative', 'conservative', 2000, 'https://logo.clearbit.com/spglobal.com?size=128', true, 2),
('PROD_ISL_003', 'iShares MSCI USA Islamic UCITS ETF', 'etf', 'stocks', 'U.S. equities screened for Shariah compliance', '7-9% annually', 'conservative', 'conservative', 2500, 'https://logo.clearbit.com/ishares.com?size=128', true, 3),
('PROD_ISL_004', 'HSBC Islamic Global Equity Index Fund', 'mutual_fund', 'stocks', 'Global Shariah-compliant equity exposure with ethical screening', '6-8% annually', 'conservative', 'conservative', 3000, 'https://logo.clearbit.com/hsbc.com?size=128', true, 4),
('PROD_ISL_005', 'Franklin Templeton Shariah Funds', 'mutual_fund', 'stocks', 'Diversified Islamic fund following Shariah principles', '6-8% annually', 'conservative', 'conservative', 2500, 'https://logo.clearbit.com/franklintempleton.com?size=128', true, 5),
('PROD_ISL_006', 'SPDR S&P 500 Shariah ETF', 'etf', 'stocks', 'Shariah-compliant version of S&P 500 index', '7-9% annually', 'conservative', 'conservative', 1800, 'https://logo.clearbit.com/spdrs.com?size=128', true, 6);

-- Moderate Islamic products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, is_islamic_compliant, display_order) VALUES
('PROD_ISL_007', 'iShares MSCI World Islamic UCITS ETF', 'etf', 'stocks', 'Global developed markets with Shariah screening', '8-10% annually', 'moderate', 'moderate', 2000, 'https://logo.clearbit.com/ishares.com?size=128', true, 1),
('PROD_ISL_008', 'Saturna Amana Growth Fund (AMAGX)', 'mutual_fund', 'stocks', 'Growth-oriented Islamic fund avoiding interest-based income', '9-11% annually', 'moderate', 'moderate', 250, 'https://logo.clearbit.com/saturna.com?size=128', true, 2),
('PROD_ISL_009', 'Saturna Amana Developing World Fund (AMDWX)', 'mutual_fund', 'stocks', 'Emerging markets Shariah-compliant equity fund', '9-12% annually', 'moderate', 'moderate', 250, 'https://logo.clearbit.com/saturna.com?size=128', true, 3),
('PROD_ISL_010', 'iShares MSCI Emerging Markets Islamic UCITS ETF', 'etf', 'stocks', 'Emerging markets filtered for Islamic compliance', '9-13% annually', 'moderate', 'moderate', 2500, 'https://logo.clearbit.com/ishares.com?size=128', true, 4),
('PROD_ISL_011', 'Azzad Ethical Fund (ADJEX)', 'mutual_fund', 'stocks', 'Mid-cap growth companies meeting Islamic ethical standards', '10-12% annually', 'moderate', 'moderate', 1000, 'https://logo.clearbit.com/azzadfunds.com?size=128', true, 5),
('PROD_ISL_012', 'HSBC Islamic Global Sukuk Index Fund', 'bond', 'bonds', 'Sukuk (Islamic bonds) providing income without interest', '4-6% annually', 'moderate', 'moderate', 5000, 'https://logo.clearbit.com/hsbc.com?size=128', true, 6),
('PROD_ISL_013', 'Franklin Templeton Shariah Technology Fund', 'mutual_fund', 'stocks', 'Shariah-compliant technology sector investments', '11-14% annually', 'moderate', 'moderate', 3000, 'https://logo.clearbit.com/franklintempleton.com?size=128', true, 7);

-- Aggressive Islamic products
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, is_islamic_compliant, display_order) VALUES
('PROD_ISL_014', 'Wahed Dow Jones Islamic Market International ETF', 'etf', 'stocks', 'International Shariah-compliant equities for growth', '10-13% annually', 'aggressive', 'aggressive', 2000, 'https://logo.clearbit.com/wahedinvest.com?size=128', true, 1),
('PROD_ISL_015', 'Saturna Amana Participation Fund (AMAPX)', 'mutual_fund', 'stocks', 'High-growth Islamic equity fund with active management', '12-15% annually', 'aggressive', 'aggressive', 250, 'https://logo.clearbit.com/saturna.com?size=128', true, 2),
('PROD_ISL_016', 'Azzad Wise Capital Fund (WISEX)', 'mutual_fund', 'stocks', 'Small-cap Shariah-compliant growth opportunities', '13-16% annually', 'aggressive', 'aggressive', 1000, 'https://logo.clearbit.com/azzadfunds.com?size=128', true, 3),
('PROD_ISL_017', 'iShares MSCI EM Islamic UCITS ETF', 'etf', 'stocks', 'High-growth emerging markets with Islamic screening', '11-15% annually', 'aggressive', 'aggressive', 2500, 'https://logo.clearbit.com/ishares.com?size=128', true, 4),
('PROD_ISL_018', 'HSBC Amanah Global Equity Index Fund', 'mutual_fund', 'stocks', 'Aggressive growth Shariah equity portfolio', '12-14% annually', 'aggressive', 'aggressive', 3500, 'https://logo.clearbit.com/hsbc.com?size=128', true, 5);

-- Islamic Gold/Precious Metals (across risk levels)
INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, logo_url, is_islamic_compliant, display_order) VALUES
('PROD_ISL_019', 'OneGram Cryptocurrency', 'alternative', 'gold', 'Gold-backed Islamic cryptocurrency combining digital and physical assets', '5-12% annually', 'moderate', 'moderate', 500, 'https://logo.clearbit.com/onegram.org?size=128', true, 1),
('PROD_ISL_020', 'Physical Gold Investment (Shariah)', 'alternative', 'gold', 'Direct gold ownership compliant with Islamic finance principles', '3-8% annually', 'conservative', 'conservative', 2000, 'https://logo.clearbit.com/islamic-gold.com?size=128', true, 2),
('PROD_ISL_021', 'Islamic Gold Account', 'alternative', 'gold', 'Shariah-compliant gold savings without interest-bearing debt', '3-7% annually', 'conservative', 'conservative', 1000, 'https://logo.clearbit.com/islamic-finance.com?size=128', true, 3);

-- Insert tag definitions
-- Age Group tags
INSERT INTO public.tags (category, value, display_name, description) VALUES
('age_group', 'YOUNG', 'Young', 'Investors in early career stages with long time horizon'),
('age_group', 'MID_CAREER', 'Mid-Career', 'Established professionals with moderate time horizon'),
('age_group', 'SENIOR', 'Senior', 'Near or in retirement with shorter time horizon');

-- Experience Level tags
INSERT INTO public.tags (category, value, display_name, description) VALUES
('experience_level', 'BEGINNER', 'Beginner', 'New to investing, prefer simple and stable products'),
('experience_level', 'STABLE', 'Stable', 'Moderate experience, comfortable with balanced risk'),
('experience_level', 'ADVANCED', 'Advanced', 'Experienced investors comfortable with complex strategies');

-- Time Horizon tags
INSERT INTO public.tags (category, value, display_name, description) VALUES
('time_horizon', 'SHORT_TERM', 'Short-Term (0-24 months)', 'Investment period less than 2 years'),
('time_horizon', 'MEDIUM_TERM', 'Medium-Term (3-7 years)', 'Investment period between 3-7 years'),
('time_horizon', 'LONG_TERM', 'Long-Term (8+ years)', 'Investment period 8 years or longer');

-- Income Need tags
INSERT INTO public.tags (category, value, display_name, description) VALUES
('income_need', 'HNWI', 'High Net Worth Individual', 'Substantial assets, sophisticated investment needs'),
('income_need', 'MODERATE_INCOME', 'Moderate Income', 'Steady income with moderate investment capacity'),
('income_need', 'LOW_ZERO_INCOME', 'Low/Zero Income', 'Limited current income, focus on growth');

-- Life Stage tags
INSERT INTO public.tags (category, value, display_name, description) VALUES
('life_stage', 'EARLY_CAREER', 'Early Career', 'Building wealth, high growth potential'),
('life_stage', 'MID_CAREER', 'Mid Career', 'Peak earning years, balancing growth and stability'),
('life_stage', 'RETIRING', 'Retiring', 'Transitioning to retirement, focus on preservation');

-- Insert product-tag associations
-- Ultra-Conservative products: SENIOR age, BEGINNER experience, SHORT_TERM horizon, MODERATE/LOW income, RETIRING life stage
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_UC_001', 'PROD_UC_002', 'PROD_UC_003', 'PROD_UC_004', 'PROD_UC_005', 'PROD_UC_006')
AND t.value IN ('SENIOR', 'BEGINNER', 'SHORT_TERM', 'MODERATE_INCOME', 'RETIRING');

-- Ultra-Conservative dividend/gold products: can also suit HNWI for preservation
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_UC_007', 'PROD_UC_008')
AND t.value IN ('SENIOR', 'MID_CAREER', 'STABLE', 'MEDIUM_TERM', 'HNWI', 'RETIRING');

-- Conservative products: MID_CAREER/SENIOR age, BEGINNER/STABLE experience, MEDIUM_TERM horizon, MODERATE income, MID_CAREER/RETIRING life
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_CON_001', 'PROD_CON_002', 'PROD_CON_003', 'PROD_CON_004', 'PROD_CON_005', 'PROD_CON_006')
AND t.value IN ('MID_CAREER', 'SENIOR', 'STABLE', 'MEDIUM_TERM', 'MODERATE_INCOME', 'MID_CAREER', 'RETIRING');

-- Conservative ESG/REIT/Gold products: broader appeal with ethical focus
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_CON_007', 'PROD_CON_008', 'PROD_CON_009', 'PROD_CON_010')
AND t.value IN ('MID_CAREER', 'STABLE', 'MEDIUM_TERM', 'LONG_TERM', 'HNWI', 'MODERATE_INCOME', 'MID_CAREER');

-- Moderate products: YOUNG/MID_CAREER age, STABLE experience, MEDIUM/LONG_TERM horizon, all income levels, EARLY/MID career
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_MOD_001', 'PROD_MOD_002', 'PROD_MOD_003', 'PROD_MOD_004', 'PROD_MOD_005', 'PROD_MOD_006')
AND t.value IN ('YOUNG', 'MID_CAREER', 'STABLE', 'MEDIUM_TERM', 'LONG_TERM', 'MODERATE_INCOME', 'EARLY_CAREER', 'MID_CAREER');

-- Moderate growth products: YOUNG age, STABLE/ADVANCED experience, LONG_TERM horizon
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_MOD_007', 'PROD_MOD_008', 'PROD_MOD_009', 'PROD_MOD_010')
AND t.value IN ('YOUNG', 'MID_CAREER', 'STABLE', 'ADVANCED', 'LONG_TERM', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER', 'MID_CAREER');

-- Moderate crypto products: YOUNG age, ADVANCED experience, LONG_TERM, LOW_ZERO/MODERATE income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_MOD_011', 'PROD_MOD_012')
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'LOW_ZERO_INCOME', 'MODERATE_INCOME', 'EARLY_CAREER');

-- Aggressive products: YOUNG/MID_CAREER age, STABLE/ADVANCED experience, LONG_TERM horizon, varied income, EARLY/MID career
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_AGG_001', 'PROD_AGG_002', 'PROD_AGG_003', 'PROD_AGG_004', 'PROD_AGG_005', 'PROD_AGG_006')
AND t.value IN ('YOUNG', 'MID_CAREER', 'STABLE', 'ADVANCED', 'LONG_TERM', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER', 'MID_CAREER');

-- Aggressive sector/thematic products: YOUNG age, ADVANCED experience, LONG_TERM, all income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_AGG_007', 'PROD_AGG_008', 'PROD_AGG_009', 'PROD_AGG_010', 'PROD_AGG_011')
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'LOW_ZERO_INCOME', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER');

-- Aggressive leveraged products: YOUNG age, ADVANCED experience, LONG_TERM, HNWI
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code = 'PROD_AGG_012'
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'HNWI', 'EARLY_CAREER');

-- Ultra-Aggressive innovation/tech products: YOUNG age, ADVANCED experience, LONG_TERM, LOW_ZERO/MODERATE income, EARLY_CAREER
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_UA_001', 'PROD_UA_002', 'PROD_UA_003', 'PROD_UA_004', 'PROD_UA_005', 'PROD_UA_006', 'PROD_UA_007', 'PROD_UA_008', 'PROD_UA_009', 'PROD_UA_010', 'PROD_UA_011')
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'LOW_ZERO_INCOME', 'MODERATE_INCOME', 'EARLY_CAREER');

-- Ultra-Aggressive emerging markets: YOUNG age, ADVANCED experience, LONG_TERM, all income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_UA_012', 'PROD_UA_013', 'PROD_UA_014')
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'LOW_ZERO_INCOME', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER');

-- Ultra-Aggressive leveraged products: YOUNG age, ADVANCED experience, LONG_TERM, HNWI only
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code = 'PROD_UA_015'
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'HNWI', 'EARLY_CAREER');

-- Ultra-Aggressive crypto products: YOUNG age, ADVANCED experience, LONG_TERM, all income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_UA_016', 'PROD_UA_017', 'PROD_UA_018')
AND t.value IN ('YOUNG', 'ADVANCED', 'LONG_TERM', 'LOW_ZERO_INCOME', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER');

-- Ultra-Aggressive options/volatility products: YOUNG/MID_CAREER age, ADVANCED experience, LONG_TERM, HNWI
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_UA_019', 'PROD_UA_020')
AND t.value IN ('YOUNG', 'MID_CAREER', 'ADVANCED', 'LONG_TERM', 'HNWI', 'EARLY_CAREER', 'MID_CAREER');

-- Islamic Conservative products: MID_CAREER/SENIOR age, BEGINNER/STABLE experience, MEDIUM_TERM horizon, all income levels
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_ISL_001', 'PROD_ISL_002', 'PROD_ISL_003', 'PROD_ISL_004', 'PROD_ISL_005', 'PROD_ISL_006')
AND t.value IN ('MID_CAREER', 'SENIOR', 'BEGINNER', 'STABLE', 'MEDIUM_TERM', 'LONG_TERM', 'MODERATE_INCOME', 'HNWI', 'MID_CAREER', 'RETIRING');

-- Islamic Moderate products: YOUNG/MID_CAREER age, STABLE experience, MEDIUM/LONG_TERM horizon, all income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_ISL_007', 'PROD_ISL_008', 'PROD_ISL_009', 'PROD_ISL_010', 'PROD_ISL_011', 'PROD_ISL_012', 'PROD_ISL_013')
AND t.value IN ('YOUNG', 'MID_CAREER', 'STABLE', 'ADVANCED', 'MEDIUM_TERM', 'LONG_TERM', 'LOW_ZERO_INCOME', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER', 'MID_CAREER');

-- Islamic Aggressive products: YOUNG/MID_CAREER age, STABLE/ADVANCED experience, LONG_TERM horizon, all income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_ISL_014', 'PROD_ISL_015', 'PROD_ISL_016', 'PROD_ISL_017', 'PROD_ISL_018')
AND t.value IN ('YOUNG', 'MID_CAREER', 'STABLE', 'ADVANCED', 'LONG_TERM', 'MODERATE_INCOME', 'HNWI', 'EARLY_CAREER', 'MID_CAREER');

-- Islamic Gold products: SENIOR/MID_CAREER age, BEGINNER/STABLE experience, MEDIUM/LONG_TERM, all income
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM public.products p, public.tags t 
WHERE p.product_code IN ('PROD_ISL_019', 'PROD_ISL_020', 'PROD_ISL_021')
AND t.value IN ('SENIOR', 'MID_CAREER', 'YOUNG', 'BEGINNER', 'STABLE', 'MEDIUM_TERM', 'LONG_TERM', 'MODERATE_INCOME', 'HNWI', 'MID_CAREER', 'RETIRING');
