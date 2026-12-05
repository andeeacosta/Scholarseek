BEGIN;

-- Preserve deleted notification keys so the
-- scheduler does not recreate dismissed alerts.

ALTER TABLE public.notifications
ADD COLUMN IF NOT EXISTS dismissed_at TIMESTAMPTZ;

-- Track when a scholarship is newly published.

ALTER TABLE public.scholarships
ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Improve notification retrieval performance.

CREATE INDEX IF NOT EXISTS idx_notifications_visible
ON public.notifications (
    user_id,
    created_at DESC
)
WHERE dismissed_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_unread
ON public.notifications (user_id)
WHERE is_read = FALSE
  AND dismissed_at IS NULL;

COMMIT;

BEGIN;

CREATE OR REPLACE FUNCTION public.generate_deadline_reminders()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE

    v_today DATE :=
        (NOW() AT TIME ZONE 'Asia/Manila')::DATE;

    v_count INTEGER;

BEGIN

    WITH upcoming AS (

        SELECT
            b.user_id,
            s.id AS scholarship_id,
            s.title,
            s.deadline,
            s.deadline - v_today AS days_left

        FROM public.saved_scholarships b

        JOIN public.scholarships s
            ON s.id = b.scholarship_id

        JOIN public.profiles p
            ON p.id = b.user_id

        WHERE s.status = 'active'

          AND p.role = 'student'

          AND p.status = 'active'

          AND b.application_status IN (
              'interested',
              'preparing'
          )

          AND s.deadline
              BETWEEN v_today AND v_today + 7

    ),

    classified AS (

        SELECT *,

            CASE

                WHEN days_left <= 1
                    THEN 'deadline_1_day'

                WHEN days_left <= 3
                    THEN 'deadline_3_days'

                ELSE 'deadline_7_days'

            END AS reminder_type

        FROM upcoming

    )

    INSERT INTO public.notifications (

        user_id,
        scholarship_id,
        title,
        message,
        type,
        dedup_key

    )

    SELECT

        user_id,

        scholarship_id,

        CASE

            WHEN days_left = 0
                THEN 'Scholarship deadline today!'

            WHEN days_left = 1
                THEN 'Scholarship deadline tomorrow!'

            ELSE
                'Scholarship deadline in ' ||
                days_left || ' days'

        END,

        'Your saved scholarship "' || title ||
        '" has an application deadline on ' ||
        deadline::TEXT ||
        '. Review your application requirements.',

        reminder_type,

        reminder_type || ':' ||
        scholarship_id::TEXT || ':' ||
        deadline::TEXT

    FROM classified

    ON CONFLICT (user_id, dedup_key)
    DO NOTHING;

    GET DIAGNOSTICS v_count = ROW_COUNT;

    RETURN v_count;

END;
$$;

REVOKE ALL ON FUNCTION
public.generate_deadline_reminders()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.generate_deadline_reminders()
TO service_role;

COMMIT;

BEGIN;

CREATE OR REPLACE FUNCTION public.track_scholarship_publication()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN

    IF TG_OP = 'INSERT' THEN

        IF NEW.status = 'active' THEN
            NEW.published_at := NOW();
        ELSE
            NEW.published_at := NULL;
        END IF;

    ELSIF TG_OP = 'UPDATE' THEN

        IF NEW.status = 'active'
           AND OLD.status IS DISTINCT FROM 'active'
        THEN

            NEW.published_at := NOW();

        END IF;

    END IF;

    RETURN NEW;

END;
$$;

DROP TRIGGER IF EXISTS
track_scholarship_publication
ON public.scholarships;

CREATE TRIGGER track_scholarship_publication

BEFORE INSERT OR UPDATE

ON public.scholarships

FOR EACH ROW

EXECUTE FUNCTION
public.track_scholarship_publication();


CREATE OR REPLACE FUNCTION
public.notify_scholarship_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN

    IF ROW(

        OLD.deadline,
        OLD.amount,
        OLD.benefits,
        OLD.status,
        OLD.application_link,
        OLD.application_documents

    ) IS DISTINCT FROM ROW(

        NEW.deadline,
        NEW.amount,
        NEW.benefits,
        NEW.status,
        NEW.application_link,
        NEW.application_documents

    ) THEN

        INSERT INTO public.notifications (

            user_id,
            scholarship_id,
            title,
            message,
            type,
            dedup_key

        )

        SELECT

            b.user_id,

            NEW.id,

            'Saved scholarship updated',

            'Important information for "' ||
            NEW.title ||
            '" has changed. Review its latest status, ' ||
            'deadline and application information.',

            'scholarship_update',

            'scholarship_update:' ||
            NEW.id::TEXT || ':' ||
            gen_random_uuid()::TEXT

        FROM public.saved_scholarships b

        JOIN public.profiles p
            ON p.id = b.user_id

        WHERE b.scholarship_id = NEW.id

          AND p.role = 'student'

          AND p.status = 'active';

    END IF;

    RETURN NEW;

END;
$$;

DROP TRIGGER IF EXISTS
notify_scholarship_update
ON public.scholarships;

CREATE TRIGGER notify_scholarship_update

AFTER UPDATE

ON public.scholarships

FOR EACH ROW

EXECUTE FUNCTION
public.notify_scholarship_update();

REVOKE ALL ON FUNCTION
public.track_scholarship_publication()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION
public.notify_scholarship_update()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
public.track_scholarship_publication()
TO service_role;

GRANT EXECUTE ON FUNCTION
public.notify_scholarship_update()
TO service_role;

COMMIT;