BEGIN;

-- USER PROFILES

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    goal TEXT NOT NULL DEFAULT 'habit'
        CHECK (goal IN ('habit', 'strength', 'energy')),

    duration INTEGER NOT NULL DEFAULT 10
        CHECK (duration IN (5, 10, 15, 20)),

    location TEXT NOT NULL DEFAULT 'home'
        CHECK (location IN ('home', 'gym', 'outdoors')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- WORKOUT HISTORY

CREATE TABLE public.workout_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    title TEXT NOT NULL,

    duration_seconds INTEGER NOT NULL
        CHECK (duration_seconds BETWEEN 1 AND 1200),

    energy TEXT NOT NULL
        CHECK (energy IN ('low', 'medium', 'high')),

    comeback_reason TEXT
        CHECK (
            comeback_reason IN (
                'busy', 'tired', 'bored', 'break'
            )
        ),

    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- AI MISSION HISTORY

CREATE TABLE public.ai_missions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    context JSONB NOT NULL,

    generated_plan JSONB NOT NULL,

    source TEXT NOT NULL
        CHECK (source IN ('ai', 'fallback')),

    model TEXT,

    latency_ms INTEGER
        CHECK (latency_ms >= 0),

    input_tokens INTEGER
        CHECK (input_tokens >= 0),

    output_tokens INTEGER
        CHECK (output_tokens >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- SOCIAL FITNESS SQUADS

CREATE TABLE public.squads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    owner_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    name TEXT NOT NULL
        CHECK (char_length(name) BETWEEN 2 AND 40),

    invite_code TEXT NOT NULL UNIQUE,

    target_minutes INTEGER NOT NULL DEFAULT 60
        CHECK (target_minutes BETWEEN 5 AND 10000),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- SQUAD MEMBERSHIP

CREATE TABLE public.squad_members (
    squad_id UUID NOT NULL
        REFERENCES public.squads(id) ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (squad_id, user_id)
);


-- PERFORMANCE INDEXES

CREATE INDEX idx_workout_user_date
ON public.workout_sessions (
    user_id, completed_at DESC
);

CREATE INDEX idx_mission_user_date
ON public.ai_missions (
    user_id, created_at DESC
);

CREATE INDEX idx_squad_members_user
ON public.squad_members (user_id);


-- ROW LEVEL SECURITY

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.workout_sessions
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ai_missions
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.squads
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.squad_members
ENABLE ROW LEVEL SECURITY;


-- Restrict direct client access.
-- All application data operations will go through FastAPI.

REVOKE ALL ON TABLE
    public.profiles,
    public.workout_sessions,
    public.ai_missions,
    public.squads,
    public.squad_members
FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.profiles,
    public.workout_sessions,
    public.ai_missions,
    public.squads,
    public.squad_members
TO service_role;

COMMIT;
