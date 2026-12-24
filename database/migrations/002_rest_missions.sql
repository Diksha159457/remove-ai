BEGIN;

ALTER TABLE public.ai_missions
DROP CONSTRAINT ai_missions_source_check;

ALTER TABLE public.ai_missions
ADD CONSTRAINT ai_missions_source_check
CHECK (source IN ('ai', 'fallback', 'rest'));

COMMIT;
