BEGIN;

CREATE OR REPLACE FUNCTION public.save_scholarship(
    p_id UUID,
    p_data JSONB,
    p_criteria JSONB,
    p_admin UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_id UUID;
BEGIN

    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = p_admin
          AND role = 'admin'
          AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'Administrator access required';
    END IF;

    IF p_id IS NULL THEN

        INSERT INTO public.scholarships (
            title,
            provider,
            description,
            benefits,
            benefit_type,
            amount,
            application_documents,
            application_link,
            image_url,
            deadline,
            status,
            created_by
        )
        VALUES (
            p_data->>'title',
            p_data->>'provider',
            p_data->>'description',
            p_data->>'benefits',
            p_data->>'benefit_type',
            (p_data->>'amount')::NUMERIC,
            ARRAY(
                SELECT jsonb_array_elements_text(
                    p_data->'application_documents'
                )
            ),
            p_data->>'application_link',
            p_data->>'image_url',
            (p_data->>'deadline')::DATE,
            p_data->>'status',
            p_admin
        )
        RETURNING id INTO v_id;

    ELSE

        UPDATE public.scholarships
        SET
            title = p_data->>'title',
            provider = p_data->>'provider',
            description = p_data->>'description',
            benefits = p_data->>'benefits',
            benefit_type = p_data->>'benefit_type',
            amount = (p_data->>'amount')::NUMERIC,
            application_documents = ARRAY(
                SELECT jsonb_array_elements_text(
                    p_data->'application_documents'
                )
            ),
            application_link = p_data->>'application_link',
            image_url = p_data->>'image_url',
            deadline = (p_data->>'deadline')::DATE,
            status = p_data->>'status'
        WHERE id = p_id
        RETURNING id INTO v_id;

        IF v_id IS NULL THEN
            RAISE EXCEPTION 'Scholarship not found';
        END IF;

        DELETE FROM public.eligibility_criteria
        WHERE scholarship_id = v_id;

    END IF;

    INSERT INTO public.eligibility_criteria (
        scholarship_id,
        field_name,
        operator,
        required_value,
        description,
        is_required,
        weight
    )
    SELECT
        v_id,
        c.field_name,
        c.operator,
        c.required_value,
        c.description,
        c.is_required,
        c.weight
    FROM jsonb_to_recordset(p_criteria) AS c (
        field_name TEXT,
        operator TEXT,
        required_value TEXT,
        description TEXT,
        is_required BOOLEAN,
        weight NUMERIC
    );

    RETURN v_id;

END;
$$;

REVOKE ALL ON FUNCTION public.save_scholarship(
    UUID, JSONB, JSONB, UUID
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.save_scholarship(
    UUID, JSONB, JSONB, UUID
) TO service_role;

COMMIT;

BEGIN;

CREATE OR REPLACE FUNCTION public.get_top_scholarships()
RETURNS TABLE (
    id UUID,
    title TEXT,
    view_count BIGINT
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
    SELECT
        s.id,
        s.title,
        COUNT(v.id) AS view_count
    FROM public.scholarships s
    LEFT JOIN public.scholarship_views v
        ON s.id = v.scholarship_id
    GROUP BY s.id, s.title
    ORDER BY COUNT(v.id) DESC, s.title
    LIMIT 5;
$$;

REVOKE ALL ON FUNCTION
public.get_top_scholarships()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.get_top_scholarships()
TO service_role;

COMMIT;