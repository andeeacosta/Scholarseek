const test = require('node:test');

const assert = require('node:assert/strict');

const {
    calculateMatch
} = require('../services/matchingService');

const profile = {

    course: 'BSIT',

    year_level: 3,

    gpa: 1.75,

    grading_scale: '1.00-5.00',

    family_income: 120000,

    location: 'Quezon City'
};

const scholarship = {

    eligibility_criteria: [

        {
            field_name: 'course',
            operator: 'IN',
            required_value: 'BSIT,BSCS,BSIS',
            is_required: true,
            weight: 2
        },

        {
            field_name: 'year_level',
            operator: '>=',
            required_value: '2',
            is_required: true,
            weight: 1
        },

        {
            field_name: 'gpa',
            operator: '<=',
            required_value: '2.00',
            is_required: true,
            weight: 3
        },

        {
            field_name: 'grading_scale',
            operator: '=',
            required_value: '1.00-5.00',
            is_required: true,
            weight: 1
        },

        {
            field_name: 'family_income',
            operator: '<=',
            required_value: '150000',
            is_required: true,
            weight: 2
        },

        {
            field_name: 'location',
            operator: '=',
            required_value: 'Quezon City',
            is_required: true,
            weight: 1
        }

    ]
};


test('All requirements satisfied', () => {

    const result = calculateMatch(
        profile,
        scholarship
    );

    assert.equal(result.match_percentage, 100);

    assert.equal(result.eligibility_status, 'eligible');

    assert.equal(result.is_eligible, true);

});


test('Mandatory location requirement unmet', () => {

    const result = calculateMatch(
        {
            ...profile,
            location: 'Manila'
        },
        scholarship
    );

    assert.equal(result.match_percentage, 90);

    assert.equal(
        result.eligibility_status,
        'partial_match'
    );

    assert.equal(result.is_eligible, false);

});


test('Missing GPA is not considered eligible', () => {

    const result = calculateMatch(
        {
            ...profile,
            gpa: null
        },
        scholarship
    );

    assert.equal(result.match_percentage, 70);

    assert.equal(
        result.eligibility_status,
        'incomplete_profile'
    );

    assert.equal(result.is_eligible, false);

});


test('Incompatible grading scale', () => {

    const result = calculateMatch(
        {
            ...profile,
            grading_scale: '0.00-4.00',
            gpa: 3.5
        },
        scholarship
    );

    assert.equal(result.is_eligible, false);

    const gpaResult =
        result.criteria_results.find(
            item => item.field_name === 'gpa'
        );

    assert.equal(gpaResult.status, 'unmet');

});


test('Case-insensitive course matching', () => {

    const result = calculateMatch(
        {
            ...profile,
            course: 'bsit'
        },
        scholarship
    );

    assert.equal(result.match_percentage, 100);

});


test('Zero income is a valid number', () => {

    const result = calculateMatch(
        {
            ...profile,
            family_income: 0
        },
        scholarship
    );

    assert.equal(result.match_percentage, 100);

});


test('Scholarship without criteria is not assessed', () => {

    const result = calculateMatch(
        profile,
        {
            eligibility_criteria: []
        }
    );

    assert.equal(
        result.eligibility_status,
        'no_criteria'
    );

    assert.equal(result.match_percentage, null);

    assert.equal(result.is_eligible, false);

});


test('Unmet preferred criterion does not block eligibility', () => {

    const customScholarship = {

        eligibility_criteria:
            scholarship.eligibility_criteria.map(
                item => item.field_name === 'location'

                    ? {
                        ...item,
                        is_required: false
                    }

                    : item
            )

    };

    const result = calculateMatch(
        {
            ...profile,
            location: 'Manila'
        },
        customScholarship
    );

    assert.equal(result.match_percentage, 90);

    assert.equal(result.is_eligible, true);

});