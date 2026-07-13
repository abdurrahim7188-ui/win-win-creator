-- ============================================================
-- Performance Migration — run in Supabase Dashboard > SQL Editor
-- Includes: FK fix (prev migration) + indexes + dashboard RPC
-- ============================================================

-- ── 1. FK fix (idempotent, from earlier migration) ─────────
ALTER TABLE public.claims DROP CONSTRAINT IF EXISTS claims_serial_fkey;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS is_winner BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS prize     NUMERIC  NOT NULL DEFAULT 0;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'claims' AND policyname = 'public delete claims'
  ) THEN
    CREATE POLICY "public delete claims" ON public.claims FOR DELETE USING (true);
  END IF;
END $$;

-- ── 2. Performance indexes ──────────────────────────────────
-- Run each CREATE INDEX separately if you get a "cannot run in tx" error.

CREATE INDEX IF NOT EXISTS idx_cards_batch_id
  ON public.cards(batch_id);

CREATE INDEX IF NOT EXISTS idx_cards_is_winner
  ON public.cards(is_winner);

CREATE INDEX IF NOT EXISTS idx_cards_created_at
  ON public.cards(created_at DESC);

-- Enables fast ILIKE '%SN-2026-000123%' searches on serial
CREATE INDEX IF NOT EXISTS idx_cards_serial_pattern
  ON public.cards(serial text_pattern_ops);

CREATE INDEX IF NOT EXISTS idx_claims_status
  ON public.claims(status);

CREATE INDEX IF NOT EXISTS idx_claims_updated_at
  ON public.claims(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_claims_serial_pattern
  ON public.claims(serial text_pattern_ops);

CREATE INDEX IF NOT EXISTS idx_claim_history_serial
  ON public.claim_history(serial);

-- ── 3. Dashboard stats RPC (single server-side aggregate) ───
-- Replaces 4 separate queries + fetching all prize rows into JS.
CREATE OR REPLACE FUNCTION public.get_dashboard_stats()
RETURNS json
LANGUAGE sql
STABLE
AS $$
  SELECT json_build_object(
    'batches',     (SELECT COUNT(*)::int FROM public.batches),
    'total_cards', (SELECT COUNT(*)::int FROM public.cards),
    'winners',     (SELECT COUNT(*)::int FROM public.cards WHERE is_winner = true),
    'total_prize', (
      SELECT COALESCE(
        SUM( (tier->>'amount')::numeric * (tier->>'count')::numeric ),
        0
      )
      FROM public.batches b,
           jsonb_array_elements(b.prize_tiers::jsonb) AS tier
    )
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_dashboard_stats() TO anon, authenticated;
