-- Clear existing data
TRUNCATE TABLE public.product_tags CASCADE;
TRUNCATE TABLE public.tags CASCADE;
TRUNCATE TABLE public.products CASCADE;

-- 1. Insert Tags
INSERT INTO public.tags (category, value, display_name, description) VALUES
-- Age Group
('age_group', 'YOUNG', 'Young (18-35)', 'Young investors with long time horizon'),
('age_group', 'MID_CAREER', 'Mid Career (36-55)', 'Investors in their peak earning years'),
('age_group', 'SENIOR', 'Senior (55+)', 'Investors approaching or in retirement'),

-- Experience Level
('experience_level', 'BEGINNER', 'Beginner', 'New to investing'),
('experience_level', 'STABLE', 'Stable/Intermediate', 'Some experience, understands basics'),
('experience_level', 'ADVANCED', 'Advanced', 'Experienced investor, understands complex instruments'),

-- Time Horizon
('time_horizon', 'SHORT_TERM', 'Short Term (0-2 years)', 'Need money soon'),
('time_horizon', 'MEDIUM_TERM', 'Medium Term (3-7 years)', 'Saving for medium term goals'),
('time_horizon', 'LONG_TERM', 'Long Term (8+ years)', 'Saving for retirement or long term wealth'),

-- Income Need
('income_need', 'HNWI', 'High Net Worth', 'High income, looking for growth or preservation'),
('income_need', 'MODERATE_INCOME', 'Moderate Income', 'Steady income, looking for balance'),
('income_need', 'LOW_ZERO_INCOME', 'Low/Zero Income', 'Limited income, looking for growth to build wealth'),

-- Life Stage
('life_stage', 'EARLY_CAREER', 'Early Career', 'Just starting out'),
('life_stage', 'MID_CAREER', 'Mid Career', 'Established in career'),
('life_stage', 'RETIRING', 'Retiring/Retired', 'Transitioning to retirement');


-- 2. Insert Products and Link Tags using CTEs

-- Product 1: Vanguard Total Stock Market ETF (VTI) - Aggressive, Long Term
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('VTI', 'Vanguard Total Stock Market ETF', 'etf', 'stocks', 'Exposure to the entire U.S. equity market, including small-, mid-, and large-cap growth and value stocks.', '8-10% annually', 'aggressive', 'aggressive', 100, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM', 'MEDIUM_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED')) OR
(t.category = 'income_need' AND t.value IN ('LOW_ZERO_INCOME', 'MODERATE_INCOME'));

-- Product 2: Wahed FTSE USA Shariah ETF (HLAL) - Aggressive, Islamic
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('HLAL', 'Wahed FTSE USA Shariah ETF', 'etf', 'stocks', 'Shariah-compliant exposure to U.S. large- and mid-cap stocks.', '8-10% annually', 'aggressive', 'aggressive', 100, true)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product 3: SPDR Gold Shares (GLD) - Moderate, Hedge
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('GLD', 'SPDR Gold Shares', 'etf', 'gold', 'Tracks the price of gold bullion. Good for hedging against inflation and market volatility.', '3-5% annually', 'moderate', 'moderate', 200, true)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED')) OR
(t.category = 'income_need' AND t.value IN ('HNWI', 'MODERATE_INCOME'));

-- Product 4: Vanguard Total Bond Market ETF (BND) - Conservative
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('BND', 'Vanguard Total Bond Market ETF', 'etf', 'bonds', 'Broad exposure to U.S. investment-grade bonds.', '3-4% annually', 'conservative', 'conservative', 100, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('RETIRING', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('SHORT_TERM', 'MEDIUM_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('BEGINNER', 'STABLE'));

-- Product 5: Franklin Global Sukuk Fund (ALSAU) - Conservative, Islamic
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('ALSAU', 'Franklin Global Sukuk Fund', 'mutual_fund', 'bonds', 'Invests in Shariah-compliant fixed income instruments (Sukuk).', '3-5% annually', 'conservative', 'conservative', 1000, true)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('RETIRING', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('SHORT_TERM', 'MEDIUM_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product 6: Invesco QQQ Trust (QQQ) - Aggressive/Ultra-Aggressive
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('QQQ', 'Invesco QQQ Trust', 'etf', 'stocks', 'Tracks the Nasdaq-100 Index. Heavy tech exposure.', '10-12% annually', 'aggressive', 'aggressive', 300, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('ADVANCED', 'STABLE'));

-- Product 7: Realty Income Corp (O) - Moderate, Income
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('O', 'Realty Income Corp', 'stock', 'reits', 'The Monthly Dividend Company. Invests in commercial real estate.', '4-5% dividend + growth', 'moderate', 'moderate', 60, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'income_need' AND t.value IN ('MODERATE_INCOME', 'HNWI')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'RETIRING'));

-- Product 8: SP Funds S&P 500 Sharia Industry Exclusions ETF (SPUS) - Aggressive, Islamic
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('SPUS', 'SP Funds S&P 500 Sharia ETF', 'etf', 'stocks', 'S&P 500 companies that meet Sharia compliance guidelines.', '8-10% annually', 'aggressive', 'aggressive', 100, true)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM', 'MEDIUM_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product 9: iShares MSCI Emerging Markets ETF (EEM) - Ultra-Aggressive
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('EEM', 'iShares MSCI Emerging Markets ETF', 'etf', 'stocks', 'Exposure to large and mid-sized companies in emerging markets.', '10-15% annually (high volatility)', 'ultra-aggressive', 'ultra-aggressive', 100, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('ADVANCED'));

-- Product 10: Vanguard Growth ETF (VUG) - Matches User Request (Mid Career, Stable, Medium Term, Aggressive)
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('VUG', 'Vanguard Growth ETF', 'etf', 'stocks', 'Focuses on large-cap growth stocks. Ideal for building wealth during mid-career.', '9-11% annually', 'aggressive', 'aggressive', 250, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product 11: Apple Inc (AAPL) - Aggressive, Stock
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('AAPL', 'Apple Inc.', 'stock', 'stocks', 'Technology giant. Offers growth potential and modest dividends.', '10-12% annually', 'aggressive', 'aggressive', 150, true)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM'));

-- Product 12: Bitcoin (BTC) - Ultra-Aggressive, Crypto
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant)
    VALUES ('BTC', 'Bitcoin', 'alternative', 'crypto_nfts', 'Digital currency. High risk, high potential reward.', 'High volatility', 'ultra-aggressive', 'ultra-aggressive', 50, false)
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'experience_level' AND t.value IN ('ADVANCED')) OR
(t.category = 'risk_level' AND t.value IN ('ultra-aggressive')); -- Note: risk_level is not a tag category, but implied by profile

