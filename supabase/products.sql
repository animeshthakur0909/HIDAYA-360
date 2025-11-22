-- 1. Insert Tags (using ON CONFLICT DO NOTHING to avoid duplicates)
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
('life_stage', 'RETIRING', 'Retiring/Retired', 'Transitioning to retirement')
ON CONFLICT (category, value) DO NOTHING;


-- 2. Insert Products and Link Tags using CTEs

-- ==========================================
-- AGGRESSIVE / ABOVE-AVERAGE RISK PRODUCTS
-- ==========================================

-- Product: Vanguard Growth ETF (VUG)
-- Perfect for: Mid Career, Stable, Medium/Long Term, Aggressive
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('VUG', 'Vanguard Growth ETF', 'etf', 'stocks', 'Focuses on large-cap growth stocks. Ideal for building wealth during mid-career.', '10-12% annually', 'aggressive', 'aggressive', 250, false, 'https://logo.clearbit.com/vanguard.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product: Wahed FTSE USA Shariah ETF (HLAL)
-- Perfect for: Mid Career, Stable, Medium/Long Term, Aggressive, Islamic
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('HLAL', 'Wahed FTSE USA Shariah ETF', 'etf', 'stocks', 'Shariah-compliant exposure to U.S. large- and mid-cap stocks.', '8-10% annually', 'aggressive', 'aggressive', 100, true, 'https://logo.clearbit.com/wahedinvest.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product: SP Funds S&P 500 Sharia ETF (SPUS)
-- Perfect for: Mid Career, Stable, Medium/Long Term, Aggressive, Islamic
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('SPUS', 'SP Funds S&P 500 Sharia ETF', 'etf', 'stocks', 'S&P 500 companies that meet Sharia compliance guidelines.', '9-11% annually', 'aggressive', 'aggressive', 100, true, 'https://logo.clearbit.com/sp-funds.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Product: Invesco QQQ Trust (QQQ)
-- Perfect for: Mid Career, Advanced, Long Term, Aggressive
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('QQQ', 'Invesco QQQ Trust', 'etf', 'stocks', 'Tracks the Nasdaq-100 Index. Heavy tech exposure for high growth.', '12-15% annually', 'aggressive', 'aggressive', 300, false, 'https://logo.clearbit.com/invesco.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('ADVANCED', 'STABLE'));

-- Product: Schwab US Dividend Equity ETF (SCHD)
-- Perfect for: Mid Career, Stable, Medium Term, Moderate/Aggressive
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('SCHD', 'Schwab US Dividend Equity ETF', 'etf', 'stocks', 'High-quality dividend paying stocks. Good balance of growth and income.', '7-9% annually', 'moderate', 'aggressive', 100, false, 'https://logo.clearbit.com/schwab.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'RETIRING')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'BEGINNER'));

-- ==========================================
-- MODERATE RISK PRODUCTS
-- ==========================================

-- Product: Vanguard Total Stock Market ETF (VTI)
-- Perfect for: All stages, Core holding
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('VTI', 'Vanguard Total Stock Market ETF', 'etf', 'stocks', 'Exposure to the entire U.S. equity market.', '8-10% annually', 'moderate', 'moderate', 100, false, 'https://logo.clearbit.com/vanguard.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER', 'MID_CAREER', 'RETIRING')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('BEGINNER', 'STABLE', 'ADVANCED'));

-- Product: SPDR Gold Shares (GLD)
-- Perfect for: Hedging, Moderate Risk
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('GLD', 'SPDR Gold Shares', 'etf', 'gold', 'Tracks the price of gold bullion. Hedge against inflation.', '3-5% annually', 'moderate', 'moderate', 200, true, 'https://logo.clearbit.com/spdrs.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED')) OR
(t.category = 'income_need' AND t.value IN ('HNWI', 'MODERATE_INCOME'));

-- Product: Realty Income Corp (O)
-- Perfect for: Income, Moderate Risk
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('O', 'Realty Income Corp', 'stock', 'reits', 'The Monthly Dividend Company. Commercial real estate.', '4-5% dividend + growth', 'moderate', 'moderate', 60, false, 'https://logo.clearbit.com/realtyincome.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'income_need' AND t.value IN ('MODERATE_INCOME', 'HNWI')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'life_stage' AND t.value IN ('MID_CAREER', 'RETIRING'));

-- ==========================================
-- CONSERVATIVE RISK PRODUCTS
-- ==========================================

-- Product: Vanguard Total Bond Market ETF (BND)
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('BND', 'Vanguard Total Bond Market ETF', 'etf', 'bonds', 'Broad exposure to U.S. investment-grade bonds.', '3-4% annually', 'conservative', 'conservative', 100, false, 'https://logo.clearbit.com/vanguard.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('RETIRING', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('SHORT_TERM', 'MEDIUM_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('BEGINNER', 'STABLE'));

-- Product: Franklin Global Sukuk Fund (ALSAU)
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('ALSAU', 'Franklin Global Sukuk Fund', 'mutual_fund', 'bonds', 'Invests in Shariah-compliant fixed income instruments (Sukuk).', '3-5% annually', 'conservative', 'conservative', 1000, true, 'https://logo.clearbit.com/franklintempleton.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('RETIRING', 'MID_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('SHORT_TERM', 'MEDIUM_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- ==========================================
-- ULTRA-AGGRESSIVE RISK PRODUCTS
-- ==========================================

-- Product: iShares MSCI Emerging Markets ETF (EEM)
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('EEM', 'iShares MSCI Emerging Markets ETF', 'etf', 'stocks', 'Exposure to large and mid-sized companies in emerging markets.', '10-15% annually (high volatility)', 'ultra-aggressive', 'ultra-aggressive', 100, false, 'https://logo.clearbit.com/ishares.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'life_stage' AND t.value IN ('EARLY_CAREER')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('ADVANCED'));

-- Product: Bitcoin (BTC)
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('BTC', 'Bitcoin', 'alternative', 'crypto_nfts', 'Digital currency. High risk, high potential reward.', 'High volatility', 'ultra-aggressive', 'ultra-aggressive', 50, false, 'https://logo.clearbit.com/bitcoin.org')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'experience_level' AND t.value IN ('ADVANCED')) OR
(t.category = 'time_horizon' AND t.value IN ('LONG_TERM'));

-- Product: Apple Inc (AAPL)
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('AAPL', 'Apple Inc.', 'stock', 'stocks', 'Technology giant. Offers growth potential and modest dividends.', '10-12% annually', 'aggressive', 'aggressive', 150, true, 'https://logo.clearbit.com/apple.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED')) OR
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM'));

