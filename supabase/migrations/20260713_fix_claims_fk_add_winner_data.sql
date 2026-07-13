-- Allow cards to be deleted independently of claims
-- (cards are deleted on verify; claims must persist for admin review)
ALTER TABLE public.claims DROP CONSTRAINT IF EXISTS claims_serial_fkey;

-- Store winner/prize data on the claim itself so it survives card deletion
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS is_winner BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.claims ADD COLUMN IF NOT EXISTS prize NUMERIC NOT NULL DEFAULT 0;

-- Allow admins to delete claims too
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'claims' AND policyname = 'public delete claims'
  ) THEN
    CREATE POLICY "public delete claims" ON public.claims FOR DELETE USING (true);
  END IF;
END
$$;
