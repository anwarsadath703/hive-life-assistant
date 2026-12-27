-- Run once in Supabase SQL Editor before deploying V2.2.4.
ALTER TABLE public.renewals ADD COLUMN IF NOT EXISTS completed_at timestamptz;
CREATE INDEX IF NOT EXISTS renewals_active_user_expiry_idx ON public.renewals (user_id, expiry_date) WHERE completed_at IS NULL;
-- Existing RLS remains unchanged. Completed records remain stored for history.
