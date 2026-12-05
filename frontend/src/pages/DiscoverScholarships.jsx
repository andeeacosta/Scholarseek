import { useEffect, useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import {
    GraduationCap,
    ArrowLeft,
    Search,
    CalendarDays,
    Building2,
    SlidersHorizontal,
    RefreshCw
} from 'lucide-react';

import {
    getMatches
} from '../services/matchingService';

import {
    useBookmarks
} from '../context/BookmarkContext';

import MatchBadge
    from '../components/MatchBadge';

import BookmarkButton
    from '../components/BookmarkButton';


const initialFilters = {
    keyword: '',
    provider: '',
    course: '',
    location: '',
    benefit: '',
    deadline: '',
    eligibility: '',
    sort: 'recommended'
};

const benefitOptions = [
    ['full_scholarship', 'Full Scholarship'],
    ['partial_scholarship', 'Partial Scholarship'],
    ['financial_assistance', 'Financial Assistance'],
    ['allowance', 'Allowance'],
    ['other', 'Other Benefits']
];

const courseOptions = [
    'BSIT',
    'BSCS',
    'BSIS',
    'BSCE',
    'BSEE',
    'BSME',
    'BSCPE',
    'BSBA',
    'BSA',
    'BSN',
    'BSED',
    'BEED',
    'BSHM',
    'BSTM',
    'BSPSYCH',
    'BSCRIM',
    'OTHER'
];

const inputClass =
    'w-full bg-white border border-slate-300 ' +
    'rounded-xl px-4 py-3 outline-none ' +
    'focus:ring-2 focus:ring-indigo-500';

const normalize = value =>
    String(value ?? '')
        .trim()
        .toLowerCase();


// ==========================================
// COURSE AND LOCATION FILTER HELPERS
// ==========================================

function matchesTextCriteria(item, field, value) {

    if (!value) return true;

    const criteria =
        (item.criteria_results || []).filter(
            criterion =>
                criterion.field_name === field &&
                criterion.is_required
        );

    // No restriction for this field

    if (criteria.length === 0) {
        return true;
    }

    const actual = normalize(value);

    return criteria.every(criterion => {

        const required =
            normalize(criterion.required_value);

        switch (criterion.operator) {

            case '=':
                return actual === required;

            case '!=':
                return actual !== required;

            case 'IN':
                return required
                    .split(',')
                    .map(normalize)
                    .includes(actual);

            default:
                return false;

        }

    });
}


// ==========================================
// DEADLINE FILTER
// ==========================================

function matchesDeadline(deadline, days) {

    if (!days) return true;

    const today = new Intl.DateTimeFormat(
        'en-CA',
        {
            timeZone: 'Asia/Manila',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }
    ).format(new Date());

    const end = new Date(
        today + 'T00:00:00Z'
    );

    end.setUTCDate(
        end.getUTCDate() + Number(days)
    );

    const endDate =
        end.toISOString().slice(0, 10);

    return deadline >= today &&
           deadline <= endDate;
}


function FilterField({
    label,
    children
}) {

    return (

        <label className="block">

            <span className="block text-sm
                             font-medium mb-2
                             text-slate-700">

                {label}

            </span>

            {children}

        </label>

    );
}


// ==========================================
// MAIN DISCOVERY PAGE
// ==========================================

function DiscoverScholarships() {

    const [data, setData] = useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState('');

    const [retry, setRetry] =
        useState(0);

    const [filters, setFilters] =
        useState({ ...initialFilters });

    const {
        error: bookmarkError,
        reloadBookmarks
    } = useBookmarks();


    // ======================================
    // LOAD SCHOLARSHIPS
    // ======================================

    useEffect(() => {

        const controller =
            new AbortController();

        let active = true;

        setLoading(true);
        setError('');

        getMatches(controller.signal)

            .then(response => {

                if (active) {
                    setData(response);
                }

            })

            .catch(error => {

                if (
                    active &&
                    error.code !== 'ERR_CANCELED'
                ) {

                    setError(
                        error.response?.data?.message ||
                        'Unable to load scholarships'
                    );

                }

            })

            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {

            active = false;
            controller.abort();

        };

    }, [retry]);


    const scholarships =
        data?.matches || [];


    // ======================================
    // GENERATE PROVIDER OPTIONS
    // ======================================

    const providers = useMemo(() =>

        [...new Set(
            (data?.matches || [])
                .map(item => item.provider)
                .filter(Boolean)
        )].sort(),

    [data]);


    // ======================================
    // GENERATE LOCATION OPTIONS
    // ======================================

    const locations = useMemo(() => {

        const values = new Set();

        for (const item of data?.matches || []) {

            for (const criterion of
                item.criteria_results || []) {

                if (
                    criterion.field_name === 'location' &&
                    ['=', 'IN'].includes(criterion.operator)
                ) {

                    String(criterion.required_value)

                        .split(',')

                        .map(value => value.trim())

                        .filter(Boolean)

                        .forEach(value =>
                            values.add(value)
                        );

                }

            }

        }

        return [...values].sort();

    }, [data]);


    const handleChange = event => {

        const { name, value } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: value
        }));

    };


    // ======================================
    // FILTER AND SORT SCHOLARSHIPS
    // ======================================

    const filtered = useMemo(() => {

        const keyword =
            normalize(filters.keyword);

        const result =
            (data?.matches || []).filter(item => {

                const searchable = normalize(
                    [
                        item.title,
                        item.provider,
                        item.description,
                        item.benefits
                    ].join(' ')
                );

                const keywordMatch =
                    searchable.includes(keyword);

                const providerMatch =
                    !filters.provider ||
                    item.provider === filters.provider;

                const benefitMatch =
                    !filters.benefit ||
                    item.benefit_type === filters.benefit;

                const courseMatch =
                    matchesTextCriteria(
                        item,
                        'course',
                        filters.course
                    );

                const locationMatch =
                    matchesTextCriteria(
                        item,
                        'location',
                        filters.location
                    );

                const deadlineMatch =
                    matchesDeadline(
                        item.deadline,
                        filters.deadline
                    );

                const eligibilityMatch =
                    !filters.eligibility ||
                    item.eligibility_status ===
                        filters.eligibility;

                return (
                    keywordMatch &&
                    providerMatch &&
                    benefitMatch &&
                    courseMatch &&
                    locationMatch &&
                    deadlineMatch &&
                    eligibilityMatch
                );

            });

        if (filters.sort === 'match') {

            result.sort((a, b) =>

                (b.match_percentage ?? -1) -
                (a.match_percentage ?? -1)

            );

        } else if (filters.sort === 'deadline') {

            result.sort((a, b) =>

                a.deadline.localeCompare(
                    b.deadline
                )

            );

        } else if (filters.sort === 'amount_high') {

            result.sort((a, b) =>

                Number(b.amount ?? -1) -
                Number(a.amount ?? -1)

            );

        } else if (filters.sort === 'amount_low') {

            result.sort((a, b) =>

                Number(a.amount ?? Infinity) -
                Number(b.amount ?? Infinity)

            );

        } else if (filters.sort === 'title') {

            result.sort((a, b) =>

                a.title.localeCompare(b.title)

            );

        }

        return result;

    }, [data, filters]);


    // ======================================
    // PAGE INTERFACE
    // ======================================

    return (

        <div className="min-h-screen bg-slate-50">

            <nav className="bg-white border-b
                            border-slate-200
                            px-6 py-5">

                <div className="max-w-7xl mx-auto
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
                                   text-sm"
                    >

                        <ArrowLeft size={18} />

                        Dashboard

                    </Link>

                </div>

            </nav>


            <main className="max-w-7xl mx-auto
                             px-5 py-10 space-y-6">

                <div>

                    <h1 className="text-3xl font-bold
                                   text-slate-900">

                        Discover Scholarships

                    </h1>

                    <p className="text-slate-500 mt-2">

                        Explore scholarship opportunities
                        using advanced search and filters.

                    </p>

                </div>


                {/* Bookmark Navigation */}

                <div className="flex flex-wrap gap-3">

                    <Link
                        to="/matches"
                        className="bg-white border
                                   text-indigo-600
                                   px-4 py-2 rounded-xl"
                    >

                        My Scholarship Matches

                    </Link>

                    <Link
                        to="/saved"
                        className="bg-white border
                                   text-indigo-600
                                   px-4 py-2 rounded-xl"
                    >

                        Saved Scholarships

                    </Link>

                </div>


                {/* Advanced Filters */}

                <section className="bg-white border
                                    border-slate-200
                                    rounded-2xl p-6">

                    <div className="flex items-center
                                    justify-between mb-5">

                        <h2 className="flex items-center
                                       gap-2 font-bold">

                            <SlidersHorizontal size={20} />

                            Search and Filters

                        </h2>

                        <button
                            type="button"
                            onClick={() =>
                                setFilters({
                                    ...initialFilters
                                })
                            }
                            className="text-indigo-600
                                       text-sm font-medium"
                        >

                            Reset Filters

                        </button>

                    </div>


                    {/* Keyword Search */}

                    <div className="flex items-center
                                    gap-3 border
                                    border-slate-300
                                    rounded-xl px-4 py-3
                                    mb-5">

                        <Search
                            size={22}
                            className="text-slate-400"
                        />

                        <input
                            name="keyword"
                            value={filters.keyword}
                            onChange={handleChange}
                            placeholder="Search title, provider or keyword..."
                            className="w-full outline-none"
                            aria-label="Search scholarships"
                        />

                    </div>


                    <div className="grid grid-cols-1
                                    sm:grid-cols-2
                                    lg:grid-cols-4
                                    gap-4">

                        <FilterField label="Provider">

                            <select
                                name="provider"
                                value={filters.provider}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    All Providers
                                </option>

                                {providers.map(provider => (

                                    <option
                                        key={provider}
                                        value={provider}
                                    >
                                        {provider}
                                    </option>

                                ))}

                            </select>

                        </FilterField>


                        <FilterField label="Course">

                            <select
                                name="course"
                                value={filters.course}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    All Courses
                                </option>

                                {courseOptions.map(course => (

                                    <option
                                        key={course}
                                        value={course}
                                    >
                                        {course}
                                    </option>

                                ))}

                            </select>

                        </FilterField>


                        <FilterField label="Location">

                            <select
                                name="location"
                                value={filters.location}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    All Locations
                                </option>

                                {locations.map(location => (

                                    <option
                                        key={location}
                                        value={location}
                                    >
                                        {location}
                                    </option>

                                ))}

                            </select>

                        </FilterField>


                        <FilterField label="Benefit Type">

                            <select
                                name="benefit"
                                value={filters.benefit}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    All Benefits
                                </option>

                                {benefitOptions.map(
                                    ([value, label]) => (

                                    <option
                                        key={value}
                                        value={value}
                                    >
                                        {label}
                                    </option>

                                ))}

                            </select>

                        </FilterField>


                        <FilterField label="Deadline">

                            <select
                                name="deadline"
                                value={filters.deadline}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    Any Deadline
                                </option>

                                <option value="7">
                                    Within 7 Days
                                </option>

                                <option value="30">
                                    Within 30 Days
                                </option>

                                <option value="60">
                                    Within 60 Days
                                </option>

                            </select>

                        </FilterField>


                        <FilterField label="Eligibility">

                            <select
                                name="eligibility"
                                value={filters.eligibility}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    All Eligibility Results
                                </option>

                                <option value="eligible">
                                    Eligible
                                </option>

                                <option value="partial_match">
                                    Partial Match
                                </option>

                                <option value="incomplete_profile">
                                    Needs Information
                                </option>

                                <option value="ineligible">
                                    Ineligible
                                </option>

                                <option value="no_criteria">
                                    Not Assessed
                                </option>

                            </select>

                        </FilterField>


                        <FilterField label="Sort By">

                            <select
                                name="sort"
                                value={filters.sort}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="recommended">
                                    Recommended First
                                </option>

                                <option value="match">
                                    Highest Match Percentage
                                </option>

                                <option value="deadline">
                                    Nearest Deadline
                                </option>

                                <option value="amount_high">
                                    Highest Amount
                                </option>

                                <option value="amount_low">
                                    Lowest Amount
                                </option>

                                <option value="title">
                                    Title A–Z
                                </option>

                            </select>

                        </FilterField>

                    </div>

                    <p className="text-xs
                                  text-slate-500 mt-4">

                        Course and location filters include
                        scholarships without restrictions
                        for those selected fields.

                    </p>

                </section>


                {/* Bookmark Error */}

                {bookmarkError && (

                    <div className="bg-amber-50
                                    rounded-xl p-4">

                        <p>{bookmarkError}</p>

                        <button
                            onClick={reloadBookmarks}
                            className="text-indigo-600 mt-2"
                        >

                            Refresh Saved Scholarships

                        </button>

                    </div>

                )}


                {/* Loading */}

                {loading && (

                    <div className="grid grid-cols-1
                                    md:grid-cols-2
                                    xl:grid-cols-3 gap-5
                                    animate-pulse"
                         role="status"
                         aria-label="Loading scholarships">

                        {[1, 2, 3, 4, 5, 6].map(item => (

                            <div
                                key={item}
                                className="h-80 bg-white
                                           border rounded-2xl"
                            />

                        ))}

                    </div>

                )}


                {/* Error */}

                {!loading && error && (

                    <div className="bg-white border
                                    border-red-200
                                    rounded-2xl p-8
                                    text-center">

                        <p className="text-red-600">

                            {error}

                        </p>

                        <button
                            onClick={() =>
                                setRetry(value => value + 1)
                            }
                            className="inline-flex items-center
                                       gap-2 bg-indigo-600
                                       text-white px-5 py-3
                                       rounded-xl mt-4"
                        >

                            <RefreshCw size={18} />

                            Try Again

                        </button>

                    </div>

                )}


                {/* Results */}

                {!loading && !error && (

                    <>

                        <p className="text-sm
                                      text-slate-500">

                            Showing {filtered.length}
                            {' of '}
                            {scholarships.length}
                            {' scholarships'}

                        </p>

                        <div className="grid grid-cols-1
                                        md:grid-cols-2
                                        xl:grid-cols-3 gap-6">

                            {filtered.map(item => (

                                <article
                                    key={item.id}
                                    className="bg-white border
                                               border-slate-200
                                               rounded-2xl p-6
                                               shadow-sm
                                               flex flex-col"
                                >

                                    <div className="flex
                                                    justify-between
                                                    items-center">

                                        <div className="bg-indigo-100
                                                        text-indigo-600
                                                        p-3 rounded-xl">

                                            <GraduationCap size={28} />

                                        </div>

                                        <BookmarkButton
                                            scholarshipId={item.id}
                                        />

                                    </div>

                                    <h2 className="text-xl
                                                   font-bold mt-4">

                                        {item.title}

                                    </h2>

                                    <p className="flex items-center
                                                  gap-2 text-sm
                                                  text-slate-500
                                                  mt-2">

                                        <Building2 size={16} />

                                        {item.provider}

                                    </p>

                                    <h3 className="text-2xl
                                                   font-bold
                                                   text-indigo-600 mt-4">

                                        {item.amount === null

                                            ? 'See benefits'

                                            : Number(item.amount)
                                                .toLocaleString(
                                                    'en-PH',
                                                    {
                                                        style: 'currency',
                                                        currency: 'PHP'
                                                    }
                                                )}

                                    </h3>

                                    <p className="text-sm
                                                  text-slate-600
                                                  mt-3 line-clamp-3">

                                        {item.benefits ||
                                         item.description}

                                    </p>

                                    <p className="flex items-center
                                                  gap-2 text-sm
                                                  text-slate-500 mt-4">

                                        <CalendarDays size={16} />

                                        Deadline: {item.deadline}

                                    </p>

                                    <div className="bg-slate-50
                                                    rounded-xl
                                                    p-4 mt-5">

                                        <MatchBadge
                                            percentage={
                                                item.match_percentage
                                            }
                                            status={
                                                item.eligibility_status
                                            }
                                        />

                                    </div>

                                    <div className="mt-auto pt-5">

                                        <Link
                                            to={`/scholarships/${item.id}`}
                                            className="block
                                                       text-center
                                                       bg-indigo-600
                                                       hover:bg-indigo-700
                                                       text-white py-3
                                                       rounded-xl"
                                        >

                                            View Details

                                        </Link>

                                    </div>

                                </article>

                            ))}

                        </div>

                        {filtered.length === 0 && (

                            <div className="bg-white border
                                            rounded-2xl p-10
                                            text-center">

                                <Search
                                    size={40}
                                    className="mx-auto
                                               text-slate-400"
                                />

                                <h2 className="font-bold mt-4">

                                    No scholarships found

                                </h2>

                                <p className="text-slate-500 mt-2">

                                    Try adjusting your filters.

                                </p>

                                <button
                                    onClick={() =>
                                        setFilters({
                                            ...initialFilters
                                        })
                                    }
                                    className="text-indigo-600 mt-4"
                                >

                                    Clear All Filters

                                </button>

                            </div>

                        )}

                    </>

                )}

            </main>

        </div>

    );
}

export default DiscoverScholarships;