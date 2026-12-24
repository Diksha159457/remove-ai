BEGIN;

ALTER TABLE public.workout_sessions
ADD COLUMN IF NOT EXISTS mission_id UUID
REFERENCES public.ai_missions(id) ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_workout_unique_mission
ON public.workout_sessions (mission_id);

COMMIT;
