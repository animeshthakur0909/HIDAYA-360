-- Migration: Add advanced financial profile fields to user_profiles table
-- Date: 2025-01-22

-- Add new columns to user_profiles
ALTER TABLE public.user_profiles
ADD COLUMN IF NOT EXISTS has_specific_goal BOOLEAN,
ADD COLUMN IF NOT EXISTS monthly_income NUMERIC(12, 2),
ADD COLUMN IF NOT EXISTS liquid_assets NUMERIC(12, 2),
ADD COLUMN IF NOT EXISTS total_debt NUMERIC(12, 2),
ADD COLUMN IF NOT EXISTS primary_goal TEXT,
ADD COLUMN IF NOT EXISTS goal_amount NUMERIC(12, 2),
ADD COLUMN IF NOT EXISTS goal_timeline INTEGER,
ADD COLUMN IF NOT EXISTS monthly_investment NUMERIC(12, 2),
ADD COLUMN IF NOT EXISTS expected_return NUMERIC(5, 2);

-- Add comments for documentation
COMMENT ON COLUMN public.user_profiles.has_specific_goal IS 'Whether user has a specific investment target or goal';
COMMENT ON COLUMN public.user_profiles.monthly_income IS 'Average monthly income after taxes in EUR';
COMMENT ON COLUMN public.user_profiles.liquid_assets IS 'Total liquid savings/investments in EUR';
COMMENT ON COLUMN public.user_profiles.total_debt IS 'Total outstanding liabilities in EUR';
COMMENT ON COLUMN public.user_profiles.primary_goal IS 'Description of primary financial goal';
COMMENT ON COLUMN public.user_profiles.goal_amount IS 'Target amount needed for goal in EUR';
COMMENT ON COLUMN public.user_profiles.goal_timeline IS 'Years to achieve the goal';
COMMENT ON COLUMN public.user_profiles.monthly_investment IS 'Amount willing to invest monthly in EUR';
COMMENT ON COLUMN public.user_profiles.expected_return IS 'Expected annual return percentage';
