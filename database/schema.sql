BEGIN;

-- ==========================================
-- SCHOLARSEEK DATABASE
-- PostgreSQL / Supabase
-- ==========================================


-- ==========================================
-- 1. ACCOUNT PROFILES
-- ==========================================

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL DEFAULT '',

    role TEXT NOT NULL DEFAULT 'student'
        CHECK (role IN ('student', 'admin')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    avatar_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 2. STUDENT PROFILES
-- ==========================================

CREATE TABLE public.student_profiles (
    user_id UUID PRIMARY KEY
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    school TEXT,

    course TEXT,

    year_level INTEGER
        CHECK (year_level BETWEEN 1 AND 8),

    gpa NUMERIC(5,2)
        CHECK (gpa >= 0),

    grading_scale TEXT
        CHECK (
            grading_scale IN (
                '1.00-5.00',
                '0.00-4.00',
                '0-100'
            )
        ),

    family_income NUMERIC(12,2)
        CHECK (family_income >= 0),

    income_bracket TEXT,

    location TEXT,

    province TEXT,

    region TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 3. SCHOLARSHIPS
-- ==========================================

CREATE TABLE public.scholarships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title TEXT NOT NULL,

    provider TEXT NOT NULL,

    description TEXT NOT NULL,

    benefits TEXT,

    benefit_type TEXT
        CHECK (
            benefit_type IN (
                'full_scholarship',
                'partial_scholarship',
                'financial_assistance',
                'allowance',
                'other'
            )
        ),

    amount NUMERIC(12,2)
        CHECK (amount >= 0),

    application_documents TEXT[]
        NOT NULL DEFAULT '{}',

    application_link TEXT,

    image_url TEXT,

    deadline DATE NOT NULL,

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (
            status IN (
                'draft',
                'active',
                'closed',
                'archived'
            )
        ),

    created_by UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 4. ELIGIBILITY CRITERIA
-- ==========================================

CREATE TABLE public.eligibility_criteria (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    scholarship_id UUID NOT NULL
        REFERENCES public.scholarships(id)
        ON DELETE CASCADE,

    field_name TEXT NOT NULL
        CHECK (
            field_name IN (
                'school',
                'course',
                'year_level',
                'gpa',
                'grading_scale',
                'family_income',
                'income_bracket',
                'location',
                'province',
                'region'
            )
        ),

    operator TEXT NOT NULL
        CHECK (
            operator IN (
                '=',
                '!=',
                '>=',
                '<=',
                '>',
                '<',
                'IN'
            )
        ),

    required_value TEXT NOT NULL,

    description TEXT,

    is_required BOOLEAN NOT NULL DEFAULT TRUE,

    weight NUMERIC(6,2) NOT NULL DEFAULT 1
        CHECK (weight > 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 5. SAVED SCHOLARSHIPS
-- ==========================================

CREATE TABLE public.saved_scholarships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    scholarship_id UUID NOT NULL
        REFERENCES public.scholarships(id)
        ON DELETE CASCADE,

    notes TEXT,

    application_status TEXT NOT NULL
        DEFAULT 'interested'
        CHECK (
            application_status IN (
                'interested',
                'preparing',
                'applied',
                'accepted',
                'rejected'
            )
        ),

    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, scholarship_id)
);


-- ==========================================
-- 6. NOTIFICATIONS
-- ==========================================

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    scholarship_id UUID NOT NULL
        REFERENCES public.scholarships(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL,

    message TEXT NOT NULL,

    type TEXT NOT NULL
        CHECK (
            type IN (
                'deadline_7_days',
                'deadline_3_days',
                'deadline_1_day',
                'new_match',
                'scholarship_update'
            )
        ),

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    dedup_key TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (user_id, dedup_key)
);


-- ==========================================
-- 7. SCHOLARSHIP VIEWS
-- ==========================================

CREATE TABLE public.scholarship_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID
        REFERENCES public.profiles(id)
        ON DELETE SET NULL,

    scholarship_id UUID NOT NULL
        REFERENCES public.scholarships(id)
        ON DELETE CASCADE,

    viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ==========================================
-- 8. DATABASE INDEXES
-- ==========================================

CREATE INDEX idx_scholarships_status
ON public.scholarships(status);

CREATE INDEX idx_scholarships_deadline
ON public.scholarships(deadline);

CREATE INDEX idx_scholarships_provider
ON public.scholarships(provider);

CREATE INDEX idx_eligibility_scholarship
ON public.eligibility_criteria(scholarship_id);

CREATE INDEX idx_saved_user
ON public.saved_scholarships(user_id);

CREATE INDEX idx_saved_scholarship
ON public.saved_scholarships(scholarship_id);

CREATE INDEX idx_notifications_user_read
ON public.notifications(user_id, is_read);

CREATE INDEX idx_notifications_scholarship
ON public.notifications(scholarship_id);

CREATE INDEX idx_views_scholarship
ON public.scholarship_views(scholarship_id);

CREATE INDEX idx_views_user
ON public.scholarship_views(user_id);

CREATE INDEX idx_student_course
ON public.student_profiles(course);

CREATE INDEX idx_student_location
ON public.student_profiles(location);

CREATE INDEX idx_scholarships_search
ON public.scholarships
USING GIN (
    to_tsvector(
        'simple',
        title || ' ' || provider || ' ' || description
    )
);


-- ==========================================
-- 9. AUTOMATIC UPDATED_AT TIMESTAMPS
-- ==========================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER student_profiles_updated_at
BEFORE UPDATE ON public.student_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER scholarships_updated_at
BEFORE UPDATE ON public.scholarships
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER eligibility_updated_at
BEFORE UPDATE ON public.eligibility_criteria
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- ==========================================
-- 10. AUTOMATIC PROFILE CREATION
-- ==========================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    INSERT INTO public.profiles (
        id,
        full_name,
        role,
        status
    )
    VALUES (
        NEW.id,
        COALESCE(
            NEW.raw_user_meta_data ->> 'full_name',
            ''
        ),
        'student',
        'active'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.student_profiles (
        user_id
    )
    VALUES (
        NEW.id
    )
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;

END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created
ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();


-- Backfill profiles for existing auth accounts

INSERT INTO public.profiles (
    id,
    full_name
)
SELECT
    id,
    COALESCE(
        raw_user_meta_data ->> 'full_name',
        ''
    )
FROM auth.users
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.student_profiles (user_id)
SELECT id
FROM public.profiles
WHERE role = 'student'
ON CONFLICT (user_id) DO NOTHING;


-- ==========================================
-- 11. ENABLE ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.student_profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.scholarships
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.eligibility_criteria
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.saved_scholarships
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.notifications
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.scholarship_views
ENABLE ROW LEVEL SECURITY;


-- ==========================================
-- 12. DATABASE ACCESS PERMISSIONS
-- Express backend only
-- ==========================================

REVOKE ALL ON TABLE
    public.profiles,
    public.student_profiles,
    public.scholarships,
    public.eligibility_criteria,
    public.saved_scholarships,
    public.notifications,
    public.scholarship_views
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
    public.profiles,
    public.student_profiles,
    public.scholarships,
    public.eligibility_criteria,
    public.saved_scholarships,
    public.notifications,
    public.scholarship_views
TO service_role;

REVOKE EXECUTE ON FUNCTION
public.handle_new_user()
FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION
public.set_updated_at()
FROM PUBLIC, anon, authenticated;

COMMIT;