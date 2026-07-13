
ALTER TABLE public.cards ADD COLUMN IF NOT EXISTS verify_code TEXT;

-- Backfill any existing rows
UPDATE public.cards
SET verify_code = upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8))
WHERE verify_code IS NULL;

-- Generator function for new rows
CREATE OR REPLACE FUNCTION public.gen_verify_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.verify_code IS NULL OR NEW.verify_code = '' THEN
    NEW.verify_code := upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8));
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS cards_set_verify_code ON public.cards;
CREATE TRIGGER cards_set_verify_code
BEFORE INSERT ON public.cards
FOR EACH ROW EXECUTE FUNCTION public.gen_verify_code();

ALTER TABLE public.cards ALTER COLUMN verify_code SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS cards_verify_code_key ON public.cards(verify_code);

-- Auto-record claim history on insert/status change
DROP TRIGGER IF EXISTS claims_history_trg ON public.claims;
CREATE TRIGGER claims_history_trg
BEFORE INSERT OR UPDATE ON public.claims
FOR EACH ROW EXECUTE FUNCTION public.record_claim_history();
