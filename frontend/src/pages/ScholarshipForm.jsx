import { useEffect, useState } from 'react';

import {
    Link,
    useNavigate,
    useParams
} from 'react-router-dom';

import {
    ArrowLeft,
    Plus,
    Trash2,
    Save
} from 'lucide-react';

import toast from 'react-hot-toast';

import {
    getScholarship,
    createScholarship,
    updateScholarship
} from '../services/adminService';

const initialForm = {
    title: '',
    provider: '',
    description: '',
    benefits: '',
    benefit_type: '',
    amount: '',
    application_documents: '',
    application_link: '',
    image_url: '',
    deadline: '',
    status: 'draft'
};

const newCriterion = () => ({
    field_name: 'course',
    operator: '=',
    required_value: '',
    description: '',
    is_required: true,
    weight: 1
});

const eligibilityFields = [
    ['school', 'School'],
    ['course', 'Course'],
    ['year_level', 'Year Level'],
    ['gpa', 'GPA / GWA'],
    ['grading_scale', 'Grading Scale'],
    ['family_income', 'Annual Family Income'],
    ['income_bracket', 'Income Bracket'],
    ['location', 'City / Municipality'],
    ['province', 'Province'],
    ['region', 'Region']
];

const numericFields = [
    'year_level',
    'gpa',
    'family_income'
];

const inputClass =
    'w-full border border-slate-300 rounded-xl ' +
    'px-4 py-3 outline-none focus:ring-2 ' +
    'focus:ring-indigo-500 bg-white';

function Field({ label, children }) {
    return (
        <label className="block">
            <span className="block text-sm font-medium mb-2">
                {label}
            </span>
            {children}
        </label>
    );
}

function ScholarshipForm() {

    const { id } = useParams();
    const navigate = useNavigate();

    const editing = Boolean(id);

    const [form, setForm] = useState(initialForm);
    const [criteria, setCriteria] = useState([]);
    const [loading, setLoading] = useState(editing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {

        let cancelled = false;

        setError('');

        if (!id) {
            setForm({ ...initialForm });
            setCriteria([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        getScholarship(id)
            .then(response => {

                if (cancelled) return;

                const scholarship = response.scholarship;

                const values = Object.fromEntries(
                    Object.keys(initialForm).map(key => [
                        key,
                        scholarship[key] ?? ''
                    ])
                );

                values.application_documents =
                    (scholarship.application_documents || [])
                        .join('\n');

                setForm(values);

                setCriteria(
                    scholarship.eligibility_criteria || []
                );
            })
            .catch(error => {
                if (!cancelled) {
                    setError(
                        error.response?.data?.message ||
                        'Unable to load scholarship'
                    );
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };

    }, [id]);

    const handleChange = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const addCriterion = () => {
        setCriteria(previous => [
            ...previous,
            newCriterion()
        ]);
    };

    const removeCriterion = index => {
        setCriteria(previous =>
            previous.filter((_, i) => i !== index)
        );
    };

    const updateCriterion = (index, name, value) => {
        setCriteria(previous =>
            previous.map((criterion, i) =>

                i === index

                    ? {
                        ...criterion,
                        [name]: value,

                        ...(name === 'field_name'
                            ? {
                                operator: '=',
                                required_value: ''
                            }
                            : {})
                    }

                    : criterion
            )
        );
    };

    const handleSubmit = async event => {

        event.preventDefault();

        if (saving) return;

        setSaving(true);

        try {

            const payload = {
                ...form,

                amount: form.amount === ''
                    ? null
                    : Number(form.amount),

                application_documents:
                    form.application_documents
                        .split('\n')
                        .map(value => value.trim())
                        .filter(Boolean),

                eligibility_criteria:
                    criteria.map(criterion => ({
                        field_name: criterion.field_name,
                        operator: criterion.operator,
                        required_value:
                            criterion.required_value,
                        description:
                            criterion.description || '',
                        is_required:
                            criterion.is_required,
                        weight: Number(criterion.weight)
                    }))
            };

            const result = editing
                ? await updateScholarship(id, payload)
                : await createScholarship(payload);

            toast.success(result.message);

            navigate('/admin/scholarships');

        } catch (error) {

            const errors =
                error.response?.data?.errors;

            toast.error(
                Array.isArray(errors)
                    ? errors.join('\n')
                    : error.response?.data?.message ||
                      'Unable to save scholarship'
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading scholarship...</p>;
    }

    if (error) {
        return (
            <div className="space-y-4">
                <p className="text-red-600">{error}</p>
                <Link
                    to="/admin/scholarships"
                    className="text-indigo-600"
                >
                    Back to Scholarships
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl space-y-6">

            <Link
                to="/admin/scholarships"
                className="flex items-center gap-2
                           text-slate-600"
            >
                <ArrowLeft size={18} />
                Back to Scholarships
            </Link>

            <h1 className="text-3xl font-bold">
                {editing
                    ? 'Edit Scholarship'
                    : 'Add New Scholarship'}
            </h1>

            <form
                onSubmit={handleSubmit}
                className="space-y-6"
            >

                <fieldset
                    disabled={saving}
                    className="space-y-6"
                >

                    {/* Basic Information */}

                    <section className="bg-white border
                                        rounded-2xl p-6">

                        <h2 className="text-xl font-bold mb-6">
                            Basic Information
                        </h2>

                        <div className="grid grid-cols-1
                                        md:grid-cols-2 gap-5">

                            <Field label="Scholarship Title">
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                    maxLength={200}
                                />
                            </Field>

                            <Field label="Provider">
                                <input
                                    name="provider"
                                    value={form.provider}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                    maxLength={150}
                                />
                            </Field>

                            <Field label="Benefit Type">
                                <select
                                    name="benefit_type"
                                    value={form.benefit_type}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    <option value="">
                                        Select benefit type
                                    </option>
                                    <option value="full_scholarship">
                                        Full Scholarship
                                    </option>
                                    <option value="partial_scholarship">
                                        Partial Scholarship
                                    </option>
                                    <option value="financial_assistance">
                                        Financial Assistance
                                    </option>
                                    <option value="allowance">
                                        Allowance
                                    </option>
                                    <option value="other">
                                        Other
                                    </option>
                                </select>
                            </Field>

                            <Field label="Amount (PHP)">
                                <input
                                    type="number"
                                    name="amount"
                                    value={form.amount}
                                    onChange={handleChange}
                                    className={inputClass}
                                    min="0"
                                    step="0.01"
                                />
                            </Field>

                            <Field label="Application Deadline">
                                <input
                                    type="date"
                                    name="deadline"
                                    value={form.deadline}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                />
                            </Field>

                            <Field label="Publication Status">
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    <option value="draft">
                                        Draft
                                    </option>
                                    <option value="active">
                                        Active
                                    </option>
                                    <option value="closed">
                                        Closed
                                    </option>
                                    <option value="archived">
                                        Archived
                                    </option>
                                </select>
                            </Field>

                            <div className="md:col-span-2">

                                <Field label="Description">
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        className={inputClass}
                                        rows={5}
                                        required
                                    />
                                </Field>

                            </div>

                            <div className="md:col-span-2">

                                <Field label="Benefits">
                                    <textarea
                                        name="benefits"
                                        value={form.benefits}
                                        onChange={handleChange}
                                        className={inputClass}
                                        rows={3}
                                    />
                                </Field>

                            </div>

                        </div>

                    </section>

                    {/* Application Information */}

                    <section className="bg-white border
                                        rounded-2xl p-6
                                        space-y-5">

                        <h2 className="text-xl font-bold">
                            Application Information
                        </h2>

                        <Field label="Application Documents (one per line)">

                            <textarea
                                name="application_documents"
                                value={form.application_documents}
                                onChange={handleChange}
                                className={inputClass}
                                rows={5}
                                placeholder={
                                    'Certificate of Grades\n' +
                                    'Certificate of Enrollment\n' +
                                    'Valid Student ID'
                                }
                            />

                        </Field>

                        <Field label="Official Application Link">

                            <input
                                type="url"
                                name="application_link"
                                value={form.application_link}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="https://..."
                            />

                        </Field>

                        <Field label="Scholarship Image URL (Optional)">

                            <input
                                type="url"
                                name="image_url"
                                value={form.image_url}
                                onChange={handleChange}
                                className={inputClass}
                                placeholder="https://..."
                            />

                        </Field>

                    </section>

                    {/* Eligibility Criteria */}

                    <section className="bg-white border
                                        rounded-2xl p-6">

                        <div className="flex flex-wrap
                                        items-center
                                        justify-between gap-3 mb-6">

                            <h2 className="text-xl font-bold">
                                Eligibility Requirements
                            </h2>

                            <button
                                type="button"
                                onClick={addCriterion}
                                className="bg-indigo-100
                                           text-indigo-700
                                           px-4 py-2 rounded-lg
                                           flex items-center gap-2"
                            >
                                <Plus size={18} />
                                Add Criterion
                            </button>

                        </div>

                        {criteria.length === 0 && (
                            <p className="text-slate-500">
                                No eligibility requirements added.
                            </p>
                        )}

                        <div className="space-y-4">

                            {criteria.map((criterion, index) => {

                                const operators =
                                    numericFields.includes(
                                        criterion.field_name
                                    )

                                        ? [
                                            '=', '!=', '>=',
                                            '<=', '>', '<', 'IN'
                                          ]

                                        : ['=', '!=', 'IN'];

                                return (
                                    <div
                                        key={index}
                                        className="border
                                                   rounded-xl p-4
                                                   space-y-4"
                                    >

                                        <div className="flex
                                                        justify-between">

                                            <h3 className="font-semibold">
                                                Criterion {index + 1}
                                            </h3>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeCriterion(index)
                                                }
                                                className="text-red-600"
                                                title="Remove criterion"
                                            >
                                                <Trash2 size={20} />
                                            </button>

                                        </div>

                                        <div className="grid
                                                        grid-cols-1
                                                        md:grid-cols-3 gap-4">

                                            <Field label="Field">

                                                <select
                                                    value={criterion.field_name}
                                                    onChange={e =>
                                                        updateCriterion(
                                                            index,
                                                            'field_name',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={inputClass}
                                                >

                                                    {eligibilityFields.map(
                                                        ([value, label]) => (

                                                        <option
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </option>

                                                    ))}

                                                </select>

                                            </Field>

                                            <Field label="Operator">

                                                <select
                                                    value={criterion.operator}
                                                    onChange={e =>
                                                        updateCriterion(
                                                            index,
                                                            'operator',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={inputClass}
                                                >

                                                    {operators.map(operator => (
                                                        <option
                                                            key={operator}
                                                            value={operator}
                                                        >
                                                            {operator}
                                                        </option>
                                                    ))}

                                                </select>

                                            </Field>

                                            <Field label="Required Value">

                                                <input
                                                    value={criterion.required_value}
                                                    onChange={e =>
                                                        updateCriterion(
                                                            index,
                                                            'required_value',
                                                            e.target.value
                                                        )
                                                    }
                                                    placeholder={
                                                        criterion.operator === 'IN'
                                                            ? 'BSIT,BSCS,BSIS'
                                                            : 'Enter value'
                                                    }
                                                    className={inputClass}
                                                    required
                                                />

                                            </Field>

                                        </div>

                                        <Field label="Requirement Description">

                                            <input
                                                value={criterion.description || ''}
                                                onChange={e =>
                                                    updateCriterion(
                                                        index,
                                                        'description',
                                                        e.target.value
                                                    )
                                                }
                                                className={inputClass}
                                                placeholder="Explain this requirement"
                                            />

                                        </Field>

                                        <div className="flex flex-wrap
                                                        items-end gap-5">

                                            <label className="flex
                                                              items-center
                                                              gap-2 py-3">

                                                <input
                                                    type="checkbox"
                                                    checked={criterion.is_required}
                                                    onChange={e =>
                                                        updateCriterion(
                                                            index,
                                                            'is_required',
                                                            e.target.checked
                                                        )
                                                    }
                                                    className="accent-indigo-600"
                                                />

                                                Mandatory requirement

                                            </label>

                                            <Field label="Weight">

                                                <input
                                                    type="number"
                                                    value={criterion.weight}
                                                    min="0.01"
                                                    max="9999.99"
                                                    step="0.01"
                                                    required
                                                    onChange={e =>
                                                        updateCriterion(
                                                            index,
                                                            'weight',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={inputClass}
                                                />

                                            </Field>

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    </section>

                </fieldset>

                {/* Save Actions */}

                <div className="flex flex-wrap
                                justify-end gap-3">

                    <Link
                        to="/admin/scholarships"
                        className="px-6 py-3 rounded-xl
                                   border bg-white"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-indigo-600
                                   text-white px-6 py-3
                                   rounded-xl flex items-center
                                   gap-2 disabled:opacity-50"
                    >

                        <Save size={20} />

                        {saving
                            ? 'Saving...'
                            : 'Save Scholarship'}

                    </button>

                </div>

            </form>

        </div>
    );
}

export default ScholarshipForm;