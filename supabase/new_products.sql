-- Generated SQL from Alpha Vantage Data
-- Fetching JNJ...

-- Product: JNJ - Johnson & Johnson
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('JNJ', 'Johnson & Johnson', 'stock', 'stocks', 'Johnson & Johnson (JNJ) is a leading American multinational corporation established in 1886, specializing in medical devices, pharmaceuticals, and consumer health products. With a strong emphasis on innovation and quality, J&J significantly influences the global healthcare sector and is consistently ranked among the world''s most valuable companies. As a key component of the Dow Jones Industrial Average and holding a prestigious AAA credit rating, Johnson & Johnson showcases exceptional financial stability and operational excellence. Positioned 36th on the Fortune 500 list, the company is strategically poised for sustainable growth while continuing to deliver trusted health solutions globally.', '2.5% dividend + growth', 'conservative', 'conservative', 150, true, 'https://logo.clearbit.com/jnj.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching MSFT...

-- Product: MSFT - Microsoft Corporation
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('MSFT', 'Microsoft Corporation', 'stock', 'stocks', 'Microsoft Corporation is a leading American multinational technology firm, celebrated for its diverse portfolio that encompasses operating systems, productivity software, and hardware solutions. Renowned for its Windows OS and Office suite, Microsoft also maintains a strong footprint in the gaming sector with the Xbox brand and in hardware through its Surface devices. A key player in digital transformation, the company capitalizes on its Azure cloud computing services to boost productivity and foster innovation across various industries. With a solid market position and a steadfast commitment to research and development, Microsoft continues to play a crucial role in advancing the global technology landscape.', '8-10% annually', 'moderate', 'moderate', 150, true, 'https://logo.clearbit.com/microsoft.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

-- Fetching TSLA...

-- Product: TSLA - Tesla Inc
WITH p AS (
    INSERT INTO public.products (product_code, name, type, asset_class, description, expected_return, risk_level, target_risk_profile, minimum_investment, is_islamic_compliant, logo_url)
    VALUES ('TSLA', 'Tesla Inc', 'stock', 'stocks', 'Tesla, Inc. is a leading American electric vehicle and clean energy company headquartered in Palo Alto, California, renowned for its groundbreaking innovations in sustainable transportation and energy solutions. As the market leader, Tesla commanded a 16% share of the global plug-in vehicle market and 23% of the battery-electric vehicle sector as of 2020, reflecting its commitment to pushing the boundaries of electric mobility. The company''s diverse portfolio includes electric vehicles, advanced battery technology, and solar energy solutions, with Tesla Energy focusing on battery storage and solar products that enhance renewable energy integration. With strategic investments in production capacity and continued technological advancements, Tesla is well-positioned to capitalize on the accelerating global transition towards sustainable energy.', '12-15% annually', 'ultra-aggressive', 'ultra-aggressive', 150, true, 'https://logo.clearbit.com/tesla.com')
    ON CONFLICT (product_code) DO NOTHING
    RETURNING id
)
INSERT INTO public.product_tags (product_id, tag_id)
SELECT p.id, t.id FROM p, public.tags t WHERE 
(t.category = 'time_horizon' AND t.value IN ('MEDIUM_TERM', 'LONG_TERM')) OR
(t.category = 'experience_level' AND t.value IN ('STABLE', 'ADVANCED'));

