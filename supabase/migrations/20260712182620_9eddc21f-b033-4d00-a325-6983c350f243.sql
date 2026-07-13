
-- Batches
CREATE TABLE public.batches (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  winners_count INTEGER NOT NULL,
  template TEXT NOT NULL,
  prize_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.batches TO anon, authenticated;
GRANT ALL ON public.batches TO service_role;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read batches" ON public.batches FOR SELECT USING (true);
CREATE POLICY "public insert batches" ON public.batches FOR INSERT WITH CHECK (true);
CREATE POLICY "public delete batches" ON public.batches FOR DELETE USING (true);

-- Cards
CREATE TABLE public.cards (
  serial TEXT PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  batch_no INTEGER NOT NULL,
  template TEXT NOT NULL,
  is_winner BOOLEAN NOT NULL,
  prize NUMERIC NOT NULL DEFAULT 0,
  winning_numbers JSONB NOT NULL,
  grid JSONB NOT NULL,
  prize_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  qr_payload TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX cards_batch_id_idx ON public.cards(batch_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cards TO anon, authenticated;
GRANT ALL ON public.cards TO service_role;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read cards" ON public.cards FOR SELECT USING (true);
CREATE POLICY "public insert cards" ON public.cards FOR INSERT WITH CHECK (true);
CREATE POLICY "public delete cards" ON public.cards FOR DELETE USING (true);

-- Claims (one active row per serial)
CREATE TABLE public.claims (
  serial TEXT PRIMARY KEY REFERENCES public.cards(serial) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending','approved','rejected','paid')),
  claimant_name TEXT,
  contact TEXT,
  payout_method TEXT,
  payout_details TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.claims TO anon, authenticated;
GRANT ALL ON public.claims TO service_role;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read claims" ON public.claims FOR SELECT USING (true);
CREATE POLICY "public insert claims" ON public.claims FOR INSERT WITH CHECK (true);
CREATE POLICY "public update claims" ON public.claims FOR UPDATE USING (true) WITH CHECK (true);

-- Full status history — append-only timeline per serial
CREATE TABLE public.claim_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  serial TEXT NOT NULL,
  status TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'user',
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX claim_history_serial_idx ON public.claim_history(serial, created_at DESC);
GRANT SELECT, INSERT ON public.claim_history TO anon, authenticated;
GRANT ALL ON public.claim_history TO service_role;
ALTER TABLE public.claim_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read history" ON public.claim_history FOR SELECT USING (true);
CREATE POLICY "public insert history" ON public.claim_history FOR INSERT WITH CHECK (true);

-- Auto-record every status change into claim_history
CREATE OR REPLACE FUNCTION public.record_claim_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO public.claim_history(serial, status, actor, note)
    VALUES (NEW.serial, NEW.status, 'user', NEW.note);
  ELSIF (TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status) THEN
    INSERT INTO public.claim_history(serial, status, actor, note)
    VALUES (NEW.serial, NEW.status, 'admin', NEW.note);
    NEW.updated_at = now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER claims_history_trigger
BEFORE INSERT OR UPDATE ON public.claims
FOR EACH ROW EXECUTE FUNCTION public.record_claim_history();
