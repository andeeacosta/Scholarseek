BEGIN;

CREATE OR REPLACE FUNCTION public.get_admin_dashboard(
    p_admin UUID
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_today DATE;
    v_result JSONB;
BEGIN

    -- Verify administrator permissions
    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = p_admin
          AND role = 'admin'
          AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'Administrator access required';
    END IF;

    v_today := (
        NOW() AT TIME ZONE 'Asia/Manila'
    )::DATE;

    SELECT jsonb_build_object(

        'stats', jsonb_build_object(

            'totalScholarships', (
                SELECT COUNT(*)
                FROM public.scholarships
            ),

            'activeScholarships', (
                SELECT COUNT(*)
                FROM public.scholarships
                WHERE status = 'active'
                  AND deadline >= v_today
            ),

            'totalStudents', (
                SELECT COUNT(*)
                FROM public.profiles
                WHERE role = 'student'
            ),

            'activeStudents', (
                SELECT COUNT(*)
                FROM public.profiles
                WHERE role = 'student'
                  AND status = 'active'
            ),

            'totalViews', (
                SELECT COUNT(*)
                FROM public.scholarship_views
            ),

            'totalBookmarks', (
                SELECT COUNT(*)
                FROM public.saved_scholarships
            )

        ),

        'recentScholarships', (
            SELECT COALESCE(
                jsonb_agg(
                    to_jsonb(recent)
                    ORDER BY recent.created_at DESC
                ),
                '[]'::JSONB
            )
            FROM (
                SELECT
                    id,
                    title,
                    provider,
                    status,
                    deadline,
                    created_at
                FROM public.scholarships
                ORDER BY created_at DESC
                LIMIT 5
            ) recent
        ),

        'topScholarships', (
            SELECT COALESCE(
                jsonb_agg(
                    to_jsonb(top)
                    ORDER BY top.view_count DESC,
                             top.title
                ),
                '[]'::JSONB
            )
            FROM (
                SELECT
                    s.id,
                    s.title,
                    COUNT(v.id) AS view_count
                FROM public.scholarships s
                JOIN public.scholarship_views v
                    ON s.id = v.scholarship_id
                GROUP BY s.id, s.title
                ORDER BY COUNT(v.id) DESC, s.title
                LIMIT 5
            ) top
        )

    )
    INTO v_result;

    RETURN v_result;

END;
$$;

REVOKE ALL ON FUNCTION
public.get_admin_dashboard(UUID)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.get_admin_dashboard(UUID)
TO service_role;

COMMIT;

CREATE INDEX IF NOT EXISTS idx_profiles_role_status
ON public.profiles(role, status);

CREATE INDEX IF NOT EXISTS idx_scholarships_status_deadline
ON public.scholarships(status, deadline);

CREATE INDEX IF NOT EXISTS idx_scholarships_created_at
ON public.scholarships(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_created_at
ON public.profiles(created_at DESC);