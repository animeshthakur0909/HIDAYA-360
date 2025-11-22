-- Seed data for local development
-- Note: Initial data is already included in the schema migration
-- Add any additional test data here

-- Example: Create a test user profile (after signup)
-- INSERT INTO public.user_profiles (id, email, full_name, is_islamic_compliant) 
-- VALUES ('uuid-here', 'test@example.com', 'Test User', true);

NOTIFY pgrst, 'reload schema';
