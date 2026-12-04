WITH new_scholarships AS (

    INSERT INTO public.scholarships (
        title,
        provider,
        description,
        benefits,
        benefit_type,
        amount,
        application_documents,
        application_link,
        deadline,
        status
    )
    VALUES
    (
        'Academic Excellence Scholarship',
        'ScholarSeek Demo Foundation',
        'Sample scholarship for students with excellent academic performance.',
        'Tuition assistance worth PHP 25,000.',
        'partial_scholarship',
        25000,
        ARRAY[
            'Certificate of Grades',
            'Certificate of Enrollment',
            'Valid Student ID'
        ],
        'https://example.com',
        CURRENT_DATE + 30,
        'active'
    ),
    (
        'Future IT Scholars Grant',
        'ScholarSeek Demo Technology Foundation',
        'Sample financial assistance for information technology and computer science students.',
        'PHP 20,000 educational allowance.',
        'allowance',
        20000,
        ARRAY[
            'Certificate of Enrollment',
            'Certificate of Grades',
            'Application Form'
        ],
        'https://example.com',
        CURRENT_DATE + 45,
        'active'
    ),
    (
        'Student Financial Assistance Grant',
        'ScholarSeek Demo Education Foundation',
        'Sample educational assistance for students from low-income families.',
        'PHP 15,000 financial assistance.',
        'financial_assistance',
        15000,
        ARRAY[
            'Certificate of Indigency',
            'Certificate of Enrollment',
            'Valid Student ID'
        ],
        'https://example.com',
        CURRENT_DATE + 7,
        'active'
    ),
    (
        'Community Education Scholarship',
        'ScholarSeek Demo Community Foundation',
        'Sample scholarship for qualified Quezon City residents.',
        'PHP 10,000 educational assistance.',
        'financial_assistance',
        10000,
        ARRAY[
            'Proof of Residency',
            'Certificate of Enrollment',
            'Valid Student ID'
        ],
        'https://example.com',
        CURRENT_DATE + 60,
        'active'
    )

    RETURNING id, title
)

INSERT INTO public.eligibility_criteria (
    scholarship_id,
    field_name,
    operator,
    required_value,
    description
)

SELECT
    s.id,
    c.field_name,
    c.operator,
    c.required_value,
    c.description

FROM new_scholarships s

JOIN (
    VALUES

    (
        'Academic Excellence Scholarship',
        'gpa',
        '<=',
        '1.75',
        'Must have a GWA of 1.75 or better'
    ),
    (
        'Academic Excellence Scholarship',
        'grading_scale',
        '=',
        '1.00-5.00',
        'Uses the 1.00 to 5.00 grading system'
    ),
    (
        'Academic Excellence Scholarship',
        'year_level',
        '>=',
        '2',
        'Must be at least a second-year student'
    ),

    (
        'Future IT Scholars Grant',
        'course',
        'IN',
        'BSIT,BSCS,BSIS',
        'Must be enrolled in a computing course'
    ),
    (
        'Future IT Scholars Grant',
        'gpa',
        '<=',
        '2.00',
        'Must have a GWA of 2.00 or better'
    ),
    (
        'Future IT Scholars Grant',
        'grading_scale',
        '=',
        '1.00-5.00',
        'Uses the 1.00 to 5.00 grading system'
    ),

    (
        'Student Financial Assistance Grant',
        'family_income',
        '<=',
        '150000',
        'Annual family income must not exceed PHP 150,000'
    ),

    (
        'Community Education Scholarship',
        'location',
        '=',
        'Quezon City',
        'Must be a resident of Quezon City'
    )

) AS c (
    scholarship_title,
    field_name,
    operator,
    required_value,
    description
)

ON s.title = c.scholarship_title;