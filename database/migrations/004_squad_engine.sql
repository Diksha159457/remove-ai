BEGIN;

CREATE OR REPLACE FUNCTION public.create_squad_with_owner(
    p_user_id UUID,
    p_name TEXT,
    p_invite_code TEXT,
    p_target_minutes INTEGER
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
    v_squad_id UUID;
BEGIN
    INSERT INTO public.squads (
        owner_id,
        name,
        invite_code,
        target_minutes
    )
    VALUES (
        p_user_id,
        p_name,
        p_invite_code,
        p_target_minutes
    )
    RETURNING id INTO v_squad_id;

    INSERT INTO public.squad_members (
        squad_id,
        user_id
    )
    VALUES (
        v_squad_id,
        p_user_id
    );

    RETURN v_squad_id;
END;
$$;

REVOKE ALL ON FUNCTION
public.create_squad_with_owner(UUID, TEXT, TEXT, INTEGER)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.create_squad_with_owner(UUID, TEXT, TEXT, INTEGER)
TO service_role;

COMMIT;
