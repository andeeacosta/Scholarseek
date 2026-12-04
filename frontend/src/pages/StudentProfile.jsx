import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
    GraduationCap,
    ArrowLeft,
    UserRound,
    BookOpen,
    Wallet,
    MapPin,
    Save,
    Trash2,
    RotateCcw,
    LoaderCircle
} from 'lucide-react';

import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

import ProfileProgress
    from '../components/ProfileProgress';

import {
    getProfile,
    saveProfile,
    deleteProfile
} from '../services/profileService';


// ==========================================
// DEFAULT PROFILE
// ==========================================

const emptyProfile = {
    school: '',
    course: '',
    year_level: '',
    gpa: '',
    grading_scale: '',
    family_income: '',
    location: '',
    province: '',
    region: ''
};


// ==========================================
// COURSE OPTIONS
// ==========================================

const courses = [
    ['BSIT', 'BS Information Technology'],
    ['BSCS', 'BS Computer Science'],
    ['BSIS', 'BS Information Systems'],
    ['BSCE', 'BS Civil Engineering'],
    ['BSEE', 'BS Electrical Engineering'],
    ['BSME', 'BS Mechanical Engineering'],
    ['BSCpE', 'BS Computer Engineering'],
    ['BSBA', 'BS Business Administration'],
    ['BSA', 'BS Accountancy'],
    ['BSN', 'BS Nursing'],
    ['BSED', 'Bachelor of Secondary Education'],
    ['BEED', 'Bachelor of Elementary Education'],
    ['BSHM', 'BS Hospitality Management'],
    ['BSTM', 'BS Tourism Management'],
    ['BSPSYCH', 'BS Psychology'],
    ['BSCrim', 'BS Criminology'],
    ['OTHER', 'Other Course']
].map(([value, label]) => ({
    value: value.toUpperCase(),
    label
}));


// ==========================================
// REGION OPTIONS
// ==========================================

const regions = [
    'NCR',
    'CAR',
    'Region I',
    'Region II',
    'Region III',
    'Region IV-A',
    'Region IV-B',
    'Region V',
    'Region VI',
    'Region VII',
    'Region VIII',
    'Region IX',
    'Region X',
    'Region XI',
    'Region XII',
    'Region XIII',
    'NIR',
    'BARMM'
];


// ==========================================
// FORM UTILITIES
// ==========================================

const inputClass =
    'w-full border border-slate-300 ' +
    'rounded-xl px-4 py-3 outline-none ' +
    'focus:ring-2 focus:ring-indigo-500 ' +
    'focus:border-indigo-500 bg-white';

function toForm(profile = {}) {

    return Object.fromEntries(

        Object.keys(emptyProfile).map(key => [

            key,

            profile[key] === null ||
            profile[key] === undefined

                ? ''

                : String(profile[key])

        ])

    );
}

function incomeBracket(value) {

    if (value === '') {
        return 'Automatically calculated';
    }

    const income = Number(value);

    if (!Number.isFinite(income) || income < 0) {
        return 'Invalid income';
    }

    if (income <= 100000) {
        return '₱100,000 and below';
    }

    if (income <= 150000) {
        return 'Over ₱100,000 to ₱150,000';
    }

    if (income <= 250000) {
        return 'Over ₱150,000 to ₱250,000';
    }

    if (income <= 500000) {
        return 'Over ₱250,000 to ₱500,000';
    }

    return 'Above ₱500,000';
}


// ==========================================
// REUSABLE FORM COMPONENTS
// ==========================================

function Field({ label, children }) {

    return (

        <label className="block">

            <span className="block text-sm
                             font-medium text-slate-700
                             mb-2">
                {label}
            </span>

            {children}

        </label>

    );
}

function Section({
    title,
    description,
    icon: Icon,
    children
}) {

    return (

        <section className="bg-white border
                            border-slate-200
                            rounded-2xl p-6 shadow-sm">

            <div className="flex items-start
                            gap-3 mb-6">

                <div className="bg-indigo-100
                                text-indigo-600
                                p-3 rounded-xl">

                    <Icon size={24} />

                </div>

                <div>

                    <h2 className="text-lg font-bold
                                   text-slate-900">

                        {title}

                    </h2>

                    <p className="text-sm
                                  text-slate-500 mt-1">

                        {description}

                    </p>

                </div>

            </div>

            <div className="grid grid-cols-1
                            md:grid-cols-2 gap-5">

                {children}

            </div>

        </section>

    );
}


// ==========================================
// STUDENT PROFILE PAGE
// ==========================================

function StudentProfile() {

    const { user } = useAuth();

    const [form, setForm] =
        useState({ ...emptyProfile });

    const [savedForm, setSavedForm] =
        useState({ ...emptyProfile });

    const [completeness, setCompleteness] =
        useState(0);

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [loadError, setLoadError] =
        useState('');

    const [deleting, setDeleting] =
        useState(false);


    // Load existing student profile
    useEffect(() => {

        let cancelled = false;

        getProfile()

            .then(response => {

                if (!cancelled) {

                    const data = toForm(
                        response.profile
                    );

                    setForm(data);
                    setSavedForm(data);

                    setCompleteness(
                        response.completeness
                    );
                }

            })

            .catch(error => {

                if (!cancelled) {

                    setLoadError(
                        error.response?.data?.message ||
                        'Unable to load profile'
                    );
                }

            })

            .finally(() => {

                if (!cancelled) {
                    setLoading(false);
                }

            });

        return () => {
            cancelled = true;
        };

    }, []);


    // Handle input changes
    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value,

            ...(name === 'grading_scale'
                ? { gpa: '' }
                : {})
        }));

    };


    // Save profile
    const handleSubmit = async (event) => {

        event.preventDefault();

        if (saving || deleting) return;

        setSaving(true);

        try {

            const response = await saveProfile(form);

            const updatedForm =
                toForm(response.profile);

            setForm(updatedForm);
            setSavedForm(updatedForm);

            setCompleteness(
                response.completeness
            );

            toast.success(
                'Profile saved successfully'
            );

        } catch (error) {

            const errors =
                error.response?.data?.errors;

            if (Array.isArray(errors)) {

                toast.error(errors.join('\n'));

            } else {

                toast.error(
                    error.response?.data?.message ||
                    'Unable to save profile'
                );

            }

        } finally {

            setSaving(false);

        }

    };


    // Discard unsaved changes
    const handleReset = () => {

        setForm({ ...savedForm });

        toast.success('Unsaved changes discarded');

    };


    // Clear eligibility information
    const handleDelete = async () => {

        if (saving || deleting) return;

        const confirmed = window.confirm(

            'Clear your academic, financial, and ' +
            'location information? Your account will ' +
            'not be deleted.'

        );

        if (!confirmed) return;

        setDeleting(true);

        try {

            await deleteProfile();

            setForm({ ...emptyProfile });
            setSavedForm({ ...emptyProfile });
            setCompleteness(0);

            toast.success(
                'Profile cleared successfully'
            );

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                'Unable to clear profile'
            );

        } finally {

            setDeleting(false);

        }
    };


    // GPA range based on selected grading scale
    const gradeRanges = {

        '1.00-5.00': {
            min: 1,
            max: 5
        },

        '0.00-4.00': {
            min: 0,
            max: 4
        },

        '0-100': {
            min: 0,
            max: 100
        }
    };

    const gradeRange =
        gradeRanges[form.grading_scale];


    // Loading screen
    if (loading) {

        return (

            <div className="min-h-screen flex
                            flex-col items-center
                            justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="animate-spin
                               text-indigo-600"
                />

                <p>Loading student profile...</p>

            </div>

        );
    }


    // Error screen
    if (loadError) {

        return (

            <div className="min-h-screen flex
                            flex-col items-center
                            justify-center gap-4 px-6">

                <h1 className="text-2xl font-bold">
                    Unable to load profile
                </h1>

                <p className="text-red-600">
                    {loadError}
                </p>

                <button
                    onClick={() =>
                        window.location.reload()
                    }
                    className="bg-indigo-600
                               text-white px-6
                               py-3 rounded-xl"
                >
                    Try Again
                </button>

                <Link
                    to="/dashboard"
                    className="text-indigo-600"
                >
                    Back to Dashboard
                </Link>

            </div>

        );
    }


    // Main interface
    return (

        <div className="min-h-screen bg-slate-50">

            {/* Navigation */}

            <nav className="bg-white border-b
                            border-slate-200 px-6 py-5">

                <div className="max-w-6xl mx-auto
                                flex items-center
                                justify-between">

                    <Link
                        to="/dashboard"
                        className="flex items-center
                                   gap-2 text-indigo-600
                                   font-bold text-xl"
                    >

                        <GraduationCap size={30} />

                        ScholarSeek

                    </Link>

                    <Link
                        to="/dashboard"
                        className="flex items-center
                                   gap-2 text-slate-600
                                   hover:text-indigo-600
                                   text-sm"
                    >

                        <ArrowLeft size={18} />

                        Dashboard

                    </Link>

                </div>

            </nav>


            {/* Main Content */}

            <main className="max-w-5xl mx-auto
                             px-4 py-10">

                <h1 className="text-3xl font-bold
                               text-slate-900">

                    My Profile

                </h1>

                <p className="text-slate-500 mt-2 mb-8">

                    Manage your information to receive
                    personalized scholarship recommendations.

                </p>

                <ProfileProgress
                    percentage={completeness}
                />

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 mt-6"
                >

                    <fieldset
                        disabled={saving || deleting}
                        className="space-y-6
                                   disabled:opacity-70"
                    >

                        {/* Personal Information */}

                        <Section
                            title="Personal Information"
                            description="Your registered account details."
                            icon={UserRound}
                        >

                            <Field label="Full Name">

                                <input
                                    type="text"
                                    value={user?.full_name || ''}
                                    readOnly
                                    className={`${inputClass}
                                                bg-slate-100`}
                                />

                            </Field>

                            <Field label="Email Address">

                                <input
                                    type="email"
                                    value={user?.email || ''}
                                    readOnly
                                    className={`${inputClass}
                                                bg-slate-100`}
                                />

                            </Field>

                        </Section>


                        {/* Academic Information */}

                        <Section
                            title="Academic Information"
                            description="Enter your school and academic qualifications."
                            icon={BookOpen}
                        >

                            <Field label="School / University">

                                <input
                                    type="text"
                                    name="school"
                                    value={form.school}
                                    onChange={handleChange}
                                    maxLength={150}
                                    placeholder="Enter school name"
                                    className={inputClass}
                                />

                            </Field>

                            <Field label="Course">

                                <select
                                    name="course"
                                    value={form.course}
                                    onChange={handleChange}
                                    className={inputClass}
                                >

                                    <option value="">
                                        Select course
                                    </option>

                                    {courses.map(course => (

                                        <option
                                            key={course.value}
                                            value={course.value}
                                        >
                                            {course.label}
                                        </option>

                                    ))}

                                </select>

                            </Field>

                            <Field label="Year Level">

                                <select
                                    name="year_level"
                                    value={form.year_level}
                                    onChange={handleChange}
                                    className={inputClass}
                                >

                                    <option value="">
                                        Select year level
                                    </option>

                                    {[1, 2, 3, 4, 5, 6, 7, 8]
                                        .map(year => (

                                        <option
                                            key={year}
                                            value={year}
                                        >
                                            Year {year}
                                        </option>

                                    ))}

                                </select>

                            </Field>

                            <Field label="Grading Scale">

                                <select
                                    name="grading_scale"
                                    value={form.grading_scale}
                                    onChange={handleChange}
                                    className={inputClass}
                                >

                                    <option value="">
                                        Select grading scale
                                    </option>

                                    <option value="1.00-5.00">
                                        1.00 - 5.00
                                        (1.00 is highest)
                                    </option>

                                    <option value="0.00-4.00">
                                        0.00 - 4.00
                                        (4.00 is highest)
                                    </option>

                                    <option value="0-100">
                                        Percentage (0 - 100)
                                    </option>

                                </select>

                            </Field>

                            <Field label="GPA / GWA">

                                <input
                                    type="number"
                                    name="gpa"
                                    value={form.gpa}
                                    onChange={handleChange}
                                    step="0.01"
                                    min={gradeRange?.min}
                                    max={gradeRange?.max}
                                    disabled={!gradeRange}
                                    placeholder="Enter your grade"
                                    className={`${inputClass}
                                                disabled:bg-slate-100`}
                                />

                            </Field>

                        </Section>


                        {/* Financial Information */}

                        <Section
                            title="Financial Information"
                            description="Used for income-based scholarship eligibility."
                            icon={Wallet}
                        >

                            <Field label="Annual Family Income (PHP)">

                                <input
                                    type="number"
                                    name="family_income"
                                    value={form.family_income}
                                    onChange={handleChange}
                                    min="0"
                                    max="9999999999.99"
                                    step="0.01"
                                    placeholder="e.g. 120000"
                                    className={inputClass}
                                />

                                <span className="block
                                                 text-xs
                                                 text-slate-500 mt-2">

                                    Enter your family's
                                    estimated income for
                                    the entire year.

                                </span>

                            </Field>

                            <Field label="Income Bracket">

                                <input
                                    type="text"
                                    readOnly
                                    value={
                                        incomeBracket(
                                            form.family_income
                                        )
                                    }
                                    className={`${inputClass}
                                                bg-slate-100`}
                                />

                            </Field>

                            <p className="md:col-span-2
                                          text-xs text-slate-500">

                                Your income information is
                                used for scholarship matching
                                and is not publicly displayed.

                            </p>

                        </Section>


                        {/* Location Information */}

                        <Section
                            title="Location Information"
                            description="Find scholarships available in your area."
                            icon={MapPin}
                        >

                            <Field label="City / Municipality">

                                <input
                                    type="text"
                                    name="location"
                                    value={form.location}
                                    onChange={handleChange}
                                    maxLength={150}
                                    placeholder="e.g. Quezon City"
                                    className={inputClass}
                                />

                            </Field>

                            <Field label="Province (Optional)">

                                <input
                                    type="text"
                                    name="province"
                                    value={form.province}
                                    onChange={handleChange}
                                    maxLength={150}
                                    placeholder="Leave blank if not applicable"
                                    className={inputClass}
                                />

                            </Field>

                            <Field label="Region">

                                <select
                                    name="region"
                                    value={form.region}
                                    onChange={handleChange}
                                    className={inputClass}
                                >

                                    <option value="">
                                        Select region
                                    </option>

                                    {regions.map(region => (

                                        <option
                                            key={region}
                                            value={region}
                                        >
                                            {region}
                                        </option>

                                    ))}

                                </select>

                            </Field>

                        </Section>

                    </fieldset>


                    {/* Form Actions */}

                    <div className="flex flex-wrap
                                    items-center gap-3">

                        <button
                            type="submit"
                            disabled={saving || deleting}
                            className="flex items-center gap-2
                                       bg-indigo-600
                                       hover:bg-indigo-700
                                       text-white px-6 py-3
                                       rounded-xl font-medium
                                       disabled:opacity-50"
                        >

                            <Save size={20} />

                            {saving
                                ? 'Saving...'
                                : 'Save Profile'}

                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={saving || deleting}
                            className="flex items-center gap-2
                                       bg-white border
                                       border-slate-300
                                       text-slate-700 px-6 py-3
                                       rounded-xl
                                       disabled:opacity-50"
                        >

                            <RotateCcw size={18} />

                            Reset Changes

                        </button>

                    </div>


                    {/* Clear Profile */}

                    <section className="bg-white border
                                        border-red-200
                                        rounded-2xl p-6">

                        <h2 className="font-bold
                                       text-red-700">

                            Clear Profile

                        </h2>

                        <p className="text-sm
                                      text-slate-600 mt-2">

                            Remove your academic, financial,
                            and location information.
                            Your login account will remain active.

                        </p>

                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={saving || deleting}
                            className="flex items-center gap-2
                                       mt-4 border border-red-300
                                       text-red-600 px-5 py-3
                                       rounded-xl hover:bg-red-50
                                       disabled:opacity-50"
                        >

                            <Trash2 size={18} />

                            {deleting
                                ? 'Clearing...'
                                : 'Clear Profile'}

                        </button>

                    </section>

                </form>

            </main>

        </div>

    );
}

export default StudentProfile;