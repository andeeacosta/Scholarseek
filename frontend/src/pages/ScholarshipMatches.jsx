import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
    GraduationCap,
    CalendarDays,
    Building2,
    ArrowLeft,
    Search,
    ChevronDown,
    ChevronUp,
    RefreshCw,
    Target
} from 'lucide-react';

import {
    getMatches
} from '../services/matchingService';

import MatchBadge
    from '../components/MatchBadge';

import MatchBreakdown
    from '../components/MatchBreakdown';

import BookmarkButton
    from '../components/BookmarkButton';

import {
    useBookmarks
} from '../context/BookmarkContext';


function ScholarshipMatches() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const [retry, setRetry] = useState(0);

    const [search, setSearch] = useState('');

    const [filter, setFilter] = useState('all');

    const [sort, setSort] = useState('recommended');

    const [expanded, setExpanded] = useState(null);

    const {
    error: bookmarkError,
    reloadBookmarks
    } = useBookmarks();

    // ======================================
    // LOAD PERSONALIZED SCHOLARSHIPS
    // ======================================

    useEffect(() => {

        const controller = new AbortController();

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
                    !active ||
                    error.code === 'ERR_CANCELED'
                ) {
                    return;
                }

                setError(
                    error.response?.data?.message ||
                    'Unable to load scholarship matches.'
                );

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


    // ======================================
    // SEARCH AND FILTER
    // ======================================

    const matches = data?.matches || [];

    const filtered = matches.filter(item => {

        const keyword = search
            .trim()
            .toLowerCase();

        const matchesKeyword =
            `${item.title} ${item.provider} ${item.description}`
                .toLowerCase()
                .includes(keyword);

        const matchesStatus =
            filter === 'all' ||
            item.eligibility_status === filter;

        return matchesKeyword && matchesStatus;

    });


    // ======================================
    // SORTING
    // ======================================

    if (sort === 'match') {

        filtered.sort((a, b) =>
            (b.match_percentage ?? -1) -
            (a.match_percentage ?? -1)
        );

    } else if (sort === 'deadline') {

        filtered.sort((a, b) =>
            a.deadline.localeCompare(b.deadline)
        );

    } else if (sort === 'amount') {

        filtered.sort((a, b) =>
            Number(b.amount ?? -1) -
            Number(a.amount ?? -1)
        );

    }

    const summary = data?.summary || {};

    const statistics = [

        {
            label: 'Eligible',
            value: summary.eligible || 0,
            color: 'text-green-600'
        },

        {
            label: 'Partial Match',
            value: summary.partial_match || 0,
            color: 'text-amber-600'
        },

        {
            label: 'Needs Information',
            value: summary.incomplete_profile || 0,
            color: 'text-blue-600'
        },

        {
            label: 'Ineligible',
            value: summary.ineligible || 0,
            color: 'text-red-600'
        },

        {
            label: 'Not Assessed',
            value: summary.no_criteria || 0,
            color: 'text-slate-600'
        }
    ];


    return (

        <div className="min-h-screen bg-slate-50">

            {/* Navigation */}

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
                             px-5 py-10 space-y-8">

                <div>

                    <div className="flex
                                    items-center gap-3">

                        <Target
                            className="text-indigo-600"
                            size={32}
                        />

                        <h1 className="text-3xl font-bold
                                       text-slate-900">

                            Scholarship Matches

                        </h1>

                    </div>

                    <p className="text-slate-500 mt-3">

                        Find scholarships based on your
                        academic, financial and personal
                        qualifications.

                    </p>

                </div>


                {/* Loading State */}

                {loading && (

                    <div
                        className="grid grid-cols-1
                                   md:grid-cols-2 gap-5
                                   animate-pulse"
                        role="status"
                        aria-label="Loading scholarship matches"
                    >

                        {[1, 2, 3, 4].map(item => (

                            <div
                                key={item}
                                className="bg-white border
                                           border-slate-200
                                           rounded-2xl p-6
                                           space-y-5"
                            >

                                <div className="h-12 w-12
                                                bg-slate-200
                                                rounded-xl" />

                                <div className="h-6 w-3/4
                                                bg-slate-200
                                                rounded" />

                                <div className="h-4 w-1/2
                                                bg-slate-200
                                                rounded" />

                                <div className="h-3 w-full
                                                bg-slate-200
                                                rounded-full" />

                            </div>

                        ))}

                    </div>

                )}


                {/* Error State */}

                {!loading && error && (

                    <div className="bg-white border
                                    border-red-200
                                    rounded-2xl p-8
                                    text-center">

                        <h2 className="font-bold text-xl">

                            Unable to load matches

                        </h2>

                        <p className="text-red-600 mt-3">

                            {error}

                        </p>

                        <button
                            onClick={() =>
                                setRetry(value => value + 1)
                            }
                            className="inline-flex
                                       items-center gap-2
                                       bg-indigo-600
                                       text-white px-5 py-3
                                       rounded-xl mt-5"
                        >

                            <RefreshCw size={18} />

                            Try Again

                        </button>

                    </div>

                )}


                {!loading && !error && data && (

                    <>

                        {/* Profile Reminder */}

                        {data.profile_completeness < 100 && (

                            <section className="bg-indigo-50
                                                border
                                                border-indigo-200
                                                rounded-2xl p-6">

                                <h2 className="font-bold
                                               text-indigo-800">

                                    Your profile is{' '}
                                    {data.profile_completeness}%
                                    complete

                                </h2>

                                <p className="text-sm
                                              text-indigo-700 mt-2">

                                    Add missing information
                                    to improve your scholarship
                                    eligibility assessment.

                                </p>

                                <Link
                                    to="/profile"
                                    className="inline-block
                                               bg-indigo-600
                                               text-white
                                               px-5 py-2
                                               rounded-lg mt-4"
                                >

                                    Complete My Profile

                                </Link>

                            </section>

                        )}


                        {/* Matching Statistics */}

                        <div className="grid grid-cols-2
                                        md:grid-cols-3
                                        xl:grid-cols-5 gap-4">

                            {statistics.map(item => (

                                <div
                                    key={item.label}
                                    className="bg-white border
                                               border-slate-200
                                               rounded-2xl p-5"
                                >

                                    <p className="text-sm
                                                  text-slate-500">

                                        {item.label}

                                    </p>

                                    <h2 className={`
                                        text-3xl font-bold mt-2
                                        ${item.color}
                                    `}>

                                        {item.value}

                                    </h2>

                                </div>

                            ))}

                        </div>


                        {/* Search and Filters */}

                        <div className="flex flex-wrap gap-3">

                            <div className="flex-1 flex
                                            items-center gap-3
                                            bg-white border
                                            border-slate-200
                                            rounded-xl px-4 py-3">

                                <Search
                                    size={20}
                                    className="text-slate-400"
                                />

                                <input
                                    value={search}
                                    onChange={event =>
                                        setSearch(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Search scholarships..."
                                    className="w-full outline-none"
                                />

                            </div>

                            <select
                                value={filter}
                                onChange={event =>
                                    setFilter(
                                        event.target.value
                                    )
                                }
                                className="bg-white border
                                           rounded-xl
                                           px-4 py-3"
                            >

                                <option value="all">
                                    All Matches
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

                            <select
                                value={sort}
                                onChange={event =>
                                    setSort(
                                        event.target.value
                                    )
                                }
                                className="bg-white border
                                           rounded-xl
                                           px-4 py-3"
                            >

                                <option value="recommended">
                                    Recommended First
                                </option>

                                <option value="match">
                                    Highest Match %
                                </option>

                                <option value="deadline">
                                    Nearest Deadline
                                </option>

                                <option value="amount">
                                    Highest Amount
                                </option>

                            </select>

                        </div>

                        <p className="text-sm
                                      text-slate-500">

                            Showing {filtered.length}{' '}
                            of {matches.length} scholarships

                        </p>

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


                        {/* Scholarship Match Cards */}

                        <div className="grid grid-cols-1
                                        lg:grid-cols-2
                                        gap-6 items-start">

                            {filtered.map(item => (

                                <article
                                    key={item.id}
                                    className="bg-white border
                                               border-slate-200
                                               rounded-2xl
                                               p-6 shadow-sm"
                                >

                                    <div className="bg-indigo-100
                                                    text-indigo-600
                                                    p-3 rounded-xl
                                                    w-fit">

                                        <GraduationCap size={28} />

                                    </div>

                                    <h2 className="font-bold
                                                   text-xl mt-4">

                                        {item.title}

                                    </h2>

                                    <p className="flex
                                                  items-center gap-2
                                                  text-sm
                                                  text-slate-500 mt-2">

                                        <Building2 size={16} />

                                        {item.provider}

                                    </p>

                                    <h3 className="text-2xl
                                                   font-bold
                                                   text-indigo-600
                                                   mt-4">

                                        {item.amount === null

                                            ? 'See benefits'

                                            : Number(
                                                item.amount
                                              ).toLocaleString(
                                                'en-PH',
                                                {
                                                    style: 'currency',
                                                    currency: 'PHP'
                                                }
                                              )}

                                    </h3>

                                    <p className="text-sm
                                                  text-slate-600
                                                  mt-3">

                                        {item.benefits ||
                                         item.description}

                                    </p>

                                    <p className="flex
                                                  items-center gap-2
                                                  text-sm
                                                  text-slate-500 mt-4">

                                        <CalendarDays size={16} />

                                        Deadline: {item.deadline}

                                    </p>


                                    {/* Match Results */}

                                    <div className="mt-6
                                                    bg-slate-50
                                                    rounded-xl p-4">

                                        <MatchBadge
                                            percentage={
                                                item.match_percentage
                                            }
                                            status={
                                                item.eligibility_status
                                            }
                                        />

                                        <p className="text-xs
                                                      text-slate-500 mt-3">

                                            {item.matched_criteria}
                                            {' of '}
                                            {item.total_criteria}
                                            {' requirements met'}

                                        </p>

                                        {item.unmet_required > 0 && (

                                            <p className="text-sm
                                                          text-red-600 mt-2">

                                                {item.unmet_required}
                                                {' mandatory requirement(s) unmet'}

                                            </p>

                                        )}

                                        {item.missing_required > 0 && (

                                            <p className="text-sm
                                                          text-amber-600 mt-2">

                                                {item.missing_required}
                                                {' required field(s) missing'}

                                            </p>

                                        )}

                                    </div>


                                    {/* Actions */}

                                    <div className="flex
                                                    flex-wrap gap-3 mt-5">

                                        <Link
                                            to={`/scholarships/${item.id}`}
                                            className="flex-1
                                                       text-center
                                                       bg-indigo-600
                                                       text-white
                                                       px-4 py-3
                                                       rounded-xl"
                                        >

                                            View Details

                                        </Link>

                                        <button
                                            onClick={() =>
                                                setExpanded(
                                                    expanded === item.id
                                                        ? null
                                                        : item.id
                                                )
                                            }
                                            aria-expanded={
                                                expanded === item.id
                                            }
                                            className="flex
                                                       items-center gap-2
                                                       border
                                                       border-indigo-200
                                                       text-indigo-600
                                                       px-4 py-3
                                                       rounded-xl"
                                        >

                                            Why this match?

                                            {expanded === item.id

                                                ? <ChevronUp size={18} />

                                                : <ChevronDown size={18} />}

                                        </button>

                                        <BookmarkButton scholarshipId={item.id} />

                                    </div>


                                    {/* Detailed Explanation */}

                                    {expanded === item.id && (

                                        <div className="mt-5">

                                            <MatchBreakdown
                                                results={
                                                    item.criteria_results
                                                }
                                            />

                                        </div>

                                    )}

                                </article>

                            ))}

                        </div>


                        {/* Empty State */}

                        {filtered.length === 0 && (

                            <div className="bg-white border
                                            rounded-2xl p-10
                                            text-center">

                                <GraduationCap
                                    size={40}
                                    className="mx-auto
                                               text-slate-400"
                                />

                                <h2 className="font-bold mt-4">

                                    No scholarships found

                                </h2>

                                <p className="text-slate-500 mt-2">

                                    Try changing your search
                                    or eligibility filter.

                                </p>

                                <button
                                    onClick={() => {

                                        setSearch('');

                                        setFilter('all');

                                        setSort('recommended');

                                    }}
                                    className="mt-4
                                               text-indigo-600
                                               font-medium"
                                >

                                    Reset Filters

                                </button>

                            </div>

                        )}

                        <p className="text-xs text-slate-500">

                            Matching results are estimates based
                            on your profile and the structured
                            requirements recorded in ScholarSeek.
                            Final eligibility and scholarship
                            approval are determined by the provider.

                        </p>

                    </>

                )}

            </main>

        </div>

    );
}

export default ScholarshipMatches;