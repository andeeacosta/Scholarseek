const NUMERIC_FIELDS = new Set([
    'year_level',
    'gpa',
    'family_income'
]);

const VALID_FIELDS = new Set([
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
]);

const VALID_SCALES = new Set([
    '1.00-5.00',
    '0.00-4.00',
    '0-100'
]);

const normalize = value =>
    String(value ?? '')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();

const isMissing = value =>
    value === null ||
    value === undefined ||
    String(value).trim() === '';


// ==========================================
// COMPARE ELIGIBILITY VALUES
// ==========================================

function compareValues(actual, operator, required) {

    switch (operator) {

        case '=':
            return actual === required;

        case '!=':
            return actual !== required;

        case '>=':
            return actual >= required;

        case '<=':
            return actual <= required;

        case '>':
            return actual > required;

        case '<':
            return actual < required;

        case 'IN':
            return required.includes(actual);

        default:
            return false;
    }
}


// ==========================================
// EVALUATE INDIVIDUAL REQUIREMENTS
// ==========================================

function evaluateCriterion(
    profile,
    criterion,
    allCriteria
) {

    const field = criterion.field_name;

    const actualValue = profile[field];

    const requiredValue =
        criterion.required_value;

    const operator = criterion.operator;

    const mandatory =
        criterion.is_required !== false;

    const weight = Number(criterion.weight);

    const result = {
        criterion_id: criterion.id,
        field_name: field,
        operator,
        required_value: requiredValue,

        student_value: actualValue ?? null,

        description:
            criterion.description ||
            `${field} ${operator} ${requiredValue}`,

        is_required: mandatory,

        weight:
            Number.isFinite(weight) && weight > 0
                ? weight
                : 1,

        status: 'unmet',

        explanation: ''
    };

    if (!VALID_FIELDS.has(field)) {
        return {
            ...result,
            status: 'unverified',
            explanation:
                'Unsupported eligibility requirement.'
        };
    }

    // Missing information is not automatically
    // considered a failed qualification.

    if (isMissing(actualValue)) {

        return {
            ...result,
            status: 'missing',
            explanation:
                `Complete your ${field.replace(/_/g, ' ')} information.`
        };
    }


    // ======================================
    // GRADING SCALE COMPATIBILITY
    // ======================================

    if (field === 'gpa') {

        const scaleCriteria = allCriteria.filter(
            item =>
                item.field_name === 'grading_scale' &&
                item.operator === '=' &&
                item.is_required !== false
        );

        const scales = [
            ...new Set(
                scaleCriteria.map(
                    item => item.required_value.trim()
                )
            )
        ];

        if (
            scales.length !== 1 ||
            !VALID_SCALES.has(scales[0])
        ) {

            return {
                ...result,
                status: 'unverified',
                explanation:
                    'The provider has not specified one valid grading scale.'
            };
        }

        const requiredScale = scales[0];

        if (isMissing(profile.grading_scale)) {

            return {
                ...result,
                status: 'missing',
                explanation:
                    'Select your grading scale first.'
            };
        }

        if (profile.grading_scale !== requiredScale) {

            return {
                ...result,
                status: 'unmet',
                explanation:
                    'Your grading scale differs from the scholarship requirement.'
            };
        }
    }


    // ======================================
    // NORMALIZE AND COMPARE VALUES
    // ======================================

    const numeric = NUMERIC_FIELDS.has(field);

    const allowedOperators = numeric
        ? ['=', '!=', '>=', '<=', '>', '<', 'IN']
        : ['=', '!=', 'IN'];

    if (
        !allowedOperators.includes(operator) ||
        isMissing(requiredValue)
    ) {
        return {
            ...result,
            status: 'unverified',
            explanation:
                'The scholarship requirement needs clarification.'
        };
    }

    let actual;
    let required;

    if (numeric) {

        actual = Number(actualValue);

        const rawValues = operator === 'IN'
            ? String(requiredValue).split(',')
            : [requiredValue];

        const values = rawValues.map(Number);

        if (
            !Number.isFinite(actual) ||
            rawValues.some(isMissing) ||
            values.some(v => !Number.isFinite(v))
        ) {

            return {
                ...result,
                status: 'unverified',
                explanation:
                    'Invalid numerical requirement or profile value.'
            };
        }

        required = operator === 'IN'
            ? values
            : values[0];

    } else {

        actual = normalize(actualValue);

        required = operator === 'IN'
            ? String(requiredValue)
                .split(',')
                .map(normalize)
                .filter(Boolean)
            : normalize(requiredValue);

        if (operator === 'IN' && !required.length) {
            return {
                ...result,
                status: 'unverified',
                explanation:
                    'The list of accepted values is empty.'
            };
        }
    }

    const matched = compareValues(
        actual,
        operator,
        required
    );

    return {

        ...result,

        status: matched
            ? 'met'
            : 'unmet',

        explanation: matched

            ? 'You satisfy this requirement.'

            : `Your ${field.replace(/_/g, ' ')} does not satisfy this requirement.`
    };
}


// ==========================================
// CALCULATE SCHOLARSHIP MATCH
// ==========================================

function calculateMatch(
    profile = {},
    scholarship = {}
) {

    const criteria =
        scholarship.eligibility_criteria || [];

    if (criteria.length === 0) {

        return {
            match_percentage: null,
            eligibility_status: 'no_criteria',
            is_eligible: false,
            total_criteria: 0,
            matched_criteria: 0,
            unmet_required: 0,
            missing_required: 0,
            unverified_required: 0,
            criteria_results: []
        };
    }

    const results = criteria.map(criterion =>

        evaluateCriterion(
            profile,
            criterion,
            criteria
        )

    );

    const totalWeight = results.reduce(
        (sum, item) => sum + item.weight,
        0
    );

    const matchedWeight = results
        .filter(item => item.status === 'met')
        .reduce(
            (sum, item) => sum + item.weight,
            0
        );

    const percentage = Math.round(
        (matchedWeight / totalWeight) * 100
    );

    const mandatory = results.filter(
        item => item.is_required
    );

    const unmetRequired = mandatory.filter(
        item => item.status === 'unmet'
    );

    const missingRequired = mandatory.filter(
        item => item.status === 'missing'
    );

    const unverifiedRequired = mandatory.filter(
        item => item.status === 'unverified'
    );

    const matchedCriteria = results.filter(
        item => item.status === 'met'
    );

    let eligibilityStatus;

    if (unmetRequired.length > 0) {

        eligibilityStatus =
            matchedCriteria.length > 0
                ? 'partial_match'
                : 'ineligible';

    } else if (
        missingRequired.length > 0 ||
        unverifiedRequired.length > 0
    ) {

        eligibilityStatus =
            'incomplete_profile';

    } else {

        eligibilityStatus = 'eligible';

    }

    return {

        match_percentage: percentage,

        eligibility_status: eligibilityStatus,

        is_eligible:
            eligibilityStatus === 'eligible',

        total_criteria: results.length,

        matched_criteria:
            matchedCriteria.length,

        unmet_required:
            unmetRequired.length,

        missing_required:
            missingRequired.length,

        unverified_required:
            unverifiedRequired.length,

        criteria_results: results
    };
}

module.exports = {
    compareValues,
    evaluateCriterion,
    calculateMatch
};