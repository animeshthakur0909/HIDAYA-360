-- Generated SQL from Alpha Vantage Data
-- Fetching O...

-- Product: O - Realty Income Corporation
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('O', 'Realty Income Corporation', 'stock', 'reits', 'Realty Income Corporation (O) is a leading real estate investment trust (REIT) recognized for its strategic acquisition and management of free-standing, single-tenant commercial properties primarily in the U.S., Puerto Rico, and the U.K. With a focus on long-term net lease structures, Realty Income cultivates a diverse portfolio anchored by reliable tenants, predominantly in the retail and healthcare sectors, which generates steady income for its shareholders. Headquartered in San Diego, the company is renowned for its consistent monthly dividend payments, earning it the designation "The Monthly Dividend Company," making it an attractive investment for institutional investors seeking dependable income and a hedge against inflation.', '4-6% dividend + growth', 'moderate', 'moderate', 100, false, 'https://logo.clearbit.com/realtyincome.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching AMT...

-- Product: AMT - American Tower Corp
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('AMT', 'American Tower Corp', 'stock', 'reits', 'American Tower Corporation (AMT) is a leading real estate investment trust (REIT) focused on the ownership and operation of a vast portfolio of wireless and broadcast communications infrastructure worldwide. With its headquarters in Boston, Massachusetts, AMT plays a crucial role in meeting the surging demand for mobile connectivity by supplying essential assets, such as cellular towers, to telecommunications providers and broadcasters. The company''s strategic emphasis on expanding its international footprint not only enhances its competitive position but also capitalizes on the rapid advancements in communication technologies, making AMT an attractive investment opportunity for institutional investors seeking exposure to growth within the dynamic telecommunications sector.', '4-6% dividend + growth', 'moderate', 'moderate', 100, false, 'https://logo.clearbit.com/americantower.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching GLD...

-- Product: GLD - SPDR Gold Shares
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('GLD', 'SPDR Gold Shares', 'etf', 'gold', 'The investment seeks to reflect the performance of the price of gold bullion, less the expenses of the Trust''s operations. The Trust holds gold bars and from time to time, issues Baskets in exchange for deposits of gold and distributes gold in connection with redemptions of Baskets.', 'Store of value / Inflation hedge', 'moderate', 'moderate', 100, true, 'https://logo.clearbit.com/spdrs.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching NEM...

-- Product: NEM - Newmont Goldcorp Corp
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('NEM', 'Newmont Goldcorp Corp', 'stock', 'gold', 'Newmont Corporation, headquartered in Greenwood Village, Colorado, is a leading gold mining company and one of the largest gold producers globally, boasting a diverse portfolio of high-quality assets across North America, South America, Australia, and Africa. With a steadfast commitment to sustainable mining practices, Newmont prioritizes operational excellence, safety, and environmental stewardship, ensuring consistent value creation for its stakeholders. The company''s strategic adaptability to changing market conditions enhances its position for sustained long-term growth, while its innovative technologies and resource management practices underscore its leadership in the mining sector.', 'Leveraged to gold price', 'aggressive', 'aggressive', 100, true, 'https://logo.clearbit.com/newmont.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching BND...

-- Product: BND - Vanguard Total Bond Market ETF
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('BND', 'Vanguard Total Bond Market ETF', 'etf', 'bonds', 'The investment seeks the performance of Bloomberg U.S. Aggregate Float Adjusted Index. This index measures the performance of a wide spectrum of public, investment-grade, taxable, fixed income securities in the United States-including government, corporate, and international dollar-denominated bonds, as well as mortgage-backed and asset-backed securities.', '3-5% annually', 'conservative', 'conservative', 100, false, 'https://logo.clearbit.com/vanguard.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching TLT...

-- Product: TLT - iShares 20+ Year Treasury Bond ETF
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('TLT', 'iShares 20+ Year Treasury Bond ETF', 'etf', 'bonds', 'The investment seeks to track the investment results of an index composed of U.S. Treasury bonds with remaining maturities greater than twenty years. The fund generally invests at least 90% of its assets in the bonds of the underlying index and at least 95% of its assets in U.S. government bonds.', '3-5% annually', 'conservative', 'conservative', 100, false, 'https://logo.clearbit.com/ishares.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching ESGU...

-- Product: ESGU - iShares ESG Aware MSCI USA ETF
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('ESGU', 'iShares ESG Aware MSCI USA ETF', 'etf', 'esg', 'The investment seeks to track the investment results of the MSCI USA Extended ESG Focus Index. The fund generally will invest at least 90% of its assets in the component securities of the underlying index and may invest up to 10% of its assets in certain futures, options and swap contracts, cash and cash equivalents.', 'Market returns (ESG screened)', 'moderate', 'moderate', 100, true, 'https://logo.clearbit.com/ishares.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching COIN...

-- Product: COIN - Coinbase Global Inc
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('COIN', 'Coinbase Global Inc', 'stock', 'crypto_nfts', 'Coinbase Global, Inc. (COIN) is a leading cryptocurrency exchange and financial services platform based in Wilmington, Delaware, instrumental in fostering mainstream adoption of digital assets. Catering to both retail and institutional clients, Coinbase offers a secure and comprehensive platform for buying, selling, and trading a wide variety of cryptocurrencies. The company leverages advanced technology and robust infrastructure to enhance the user experience and enable effective portfolio management, while actively promoting the acceptance of blockchain technology and digital currencies in traditional finance sectors. As a publicly traded entity, Coinbase is pivotal in shaping the future of financial services amidst the rapidly evolving cryptocurrency landscape.', 'High volatility / High growth', 'ultra-aggressive', 'ultra-aggressive', 100, true, 'https://logo.clearbit.com/coinbase.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching NVDA...

-- Product: NVDA - NVIDIA Corporation
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('NVDA', 'NVIDIA Corporation', 'stock', 'stocks', 'NVIDIA Corporation is a prominent American multinational technology firm based in Santa Clara, California, recognized for its leadership in the design and manufacturing of advanced graphics processing units (GPUs) for gaming and professional markets. The company is at the cutting edge of AI and visual computing technologies, developing critical solutions such as System on a Chip (SoC) products that enhance mobile computing and automotive applications, particularly in the expanding field of autonomous driving. With a diverse portfolio that encompasses gaming, data centers, and AI infrastructure, NVIDIA is committed to delivering innovative products and services that meet the demands of a dynamic technology landscape.', '15%+ annually (High Growth)', 'aggressive', 'aggressive', 100, true, 'https://logo.clearbit.com/nvidia.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

