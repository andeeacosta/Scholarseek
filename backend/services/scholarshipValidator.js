const fields = [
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
];

const numericFields = [
    'year_level',
    'gpa',
    'family_income'
];

function validateScholarship(body) {
    const errors = [];

    if (!body || typeof body !== 'object' ||
        Array.isArray(body)) {
        return {
            errors: ['Invalid request body']
        };
    }

    const text = value =>
        typeof value === 'string'
            ? value.trim()
            : '';

    const scholarship = {
        title: text(body.title),
        provider: text(body.provider),
        description: text(body.description),
        benefits: text(body.benefits) || null,
        benefit_type: text(body.benefit_type) || null,
        amount: null,
        application_documents: [],
        application_link:
            text(body.application_link) || null,
        image_url: text(body.image_url) || null,
        deadline: text(body.deadline),
        status: text(body.status) || 'draft'
    };

    if (!scholarship.title ||
        scholarship.title.length > 200) {
        errors.push('Enter a valid scholarship title');
    }

    if (!scholarship.provider ||
        scholarship.provider.length > 150) {
        errors.push('Enter a valid provider');
    }

    if (!scholarship.description ||
        scholarship.description.length > 20000) {
        errors.push('Enter a valid description');
    }

    const statuses = [
        'draft', 'active', 'closed', 'archived'
    ];

    if (!statuses.includes(scholarship.status)) {
        errors.push('Invalid scholarship status');
    }

    const benefitTypes = [
        'full_scholarship',
        'partial_scholarship',
        'financial_assistance',
        'allowance',
        'other'
    ];

    if (scholarship.benefit_type &&
        !benefitTypes.includes(
            scholarship.benefit_type
        )) {
        errors.push('Invalid benefit type');
    }

    const deadline = new Date(
        scholarship.deadline + 'T00:00:00Z'
    );

    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(
            scholarship.deadline
        ) ||
        Number.isNaN(deadline.getTime()) ||
        deadline.toISOString().slice(0, 10) !==
            scholarship.deadline
    ) {
        errors.push('Enter a valid application deadline');
    }

    if (
        body.amount !== '' &&
        body.amount !== null &&
        body.amount !== undefined
    ) {
        const amount = Number(body.amount);

        if (
            !['number', 'string'].includes(
                typeof body.amount
            ) ||
            String(body.amount).trim() === '' ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            amount > 9999999999.99
        ) {
            errors.push('Invalid scholarship amount');
        } else {
            scholarship.amount = amount;
        }
    }

    for (const field of [
        'application_link',
        'image_url'
    ]) {
        if (scholarship[field]) {
            try {
                const url = new URL(scholarship[field]);

                if (!['https:', 'http:'].includes(
                    url.protocol
                )) {
                    throw new Error();
                }
            } catch {
                errors.push(`Invalid ${field}`);
            }
        }
    }

    if (Array.isArray(body.application_documents)) {
        scholarship.application_documents =
            body.application_documents
                .map(text)
                .filter(Boolean);
    } else {
        errors.push('Application documents must be a list');
    }

    const criteria = [];

    if (!Array.isArray(body.eligibility_criteria)) {
        errors.push('Eligibility criteria must be a list');
    } else if (body.eligibility_criteria.length > 50) {
        errors.push('Maximum of 50 eligibility criteria');
    } else {

        for (const item of body.eligibility_criteria) {

            if (!item || typeof item !== 'object') {
                errors.push('Invalid criterion');
                continue;
            }

            const criterion = {
                field_name: text(item.field_name),
                operator: text(item.operator),
                required_value: text(
                    String(item.required_value ?? '')
                ),
                description:
                    text(item.description) || null,
                is_required:
                    item.is_required !== false,
                weight: Number(item.weight ?? 1)
            };

            const label = criterion.field_name;

            if (!fields.includes(label)) {
                errors.push('Invalid eligibility field');
            }

            const allowedOperators =
                numericFields.includes(label)
                ? ['=', '!=', '>=', '<=', '>', '<', 'IN']
                : ['=', '!=', 'IN'];

            if (!allowedOperators.includes(
                criterion.operator
            )) {
                errors.push(`Invalid operator for ${label}`);
            }

            if (!criterion.required_value) {
                errors.push(`Missing value for ${label}`);
            }

            if (numericFields.includes(label)) {
                const values = criterion.operator === 'IN'
                    ? criterion.required_value.split(',')
                    : [criterion.required_value];

                if (values.some(v =>
                    v.trim() === '' ||
                    !Number.isFinite(Number(v)) ||
                    Number(v) < 0
                )) {
                    errors.push(
                        `${label} requires numeric values`
                    );
                }
            }

            if (
                !Number.isFinite(criterion.weight) ||
                criterion.weight <= 0 ||
                criterion.weight > 9999.99
            ) {
                errors.push('Invalid criterion weight');
            }

            criteria.push(criterion);
        }
    }

    return {
        errors,
        scholarship,
        criteria
    };
}

module.exports = validateScholarship;