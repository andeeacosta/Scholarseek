import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
    GraduationCap,
    ArrowLeft,
    Bookmark,
    CalendarDays,
    ClipboardList,
    CheckCircle,
    Trash2,
    Save,
    Search,
    RefreshCw
} from 'lucide-react';

import {
    useBookmarks
} from '../context/BookmarkContext';


const statusOptions = [
    ['interested', 'Interested'],
    ['preparing', 'Preparing'],
    ['applied', 'Applied'],
    ['accepted', 'Accepted'],
    ['rejected', 'Rejected']
];

const statusColors = {
    interested: 'bg-slate-100 text-slate-700',
    preparing: 'bg-amber-100 text-amber-700',
    applied: 'bg-blue-100 text-blue-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700'
};

const inputClass =
    'w-full border border-slate-300 ' +
    'rounded-xl px-4 py-3 bg-white ' +
    'outline-none focus:ring-2 ' +
    'focus:ring-indigo-500';


// ==========================================
// SAVED SCHOLARSHIP CARD
// ==========================================

function SavedScholarshipCard({ bookmark }) {

    const {
        editBookmark,
        toggleBookmark,
        busyIds,
        loading,
        error
    } = useBookmarks();

    const scholarship =
        bookmark.scholarship;

    const [notes, setNotes] =
        useState(bookmark.notes || '');

    const [status, setStatus] =
        useState(bookmark.application_status);

    useEffect(() => {

        setNotes(bookmark.notes || '');

        setStatus(bookmark.application_status);

    }, [
        bookmark.notes,
        bookmark.application_status
    ]);

    const busy =
        busyIds.includes(bookmark.scholarship_id);

    const disabled =
        busy || loading || Boolean(error);

    const today = new Intl.DateTimeFormat(
        'en-CA',
        {
            timeZone: 'Asia/Manila',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }
    ).format(new Date());

    const available = Boolean(
        scholarship &&
        scholarship.status === 'active' &&
        scholarship.deadline >= today
    );

    const changed =
        notes !== (bookmark.notes || '') ||
        status !== bookmark.application_status;


    // Save notes and application status

    const handleSave = async event => {

        event.preventDefault();

        await editBookmark(
            bookmark.id,
            {
                notes,
                application_status: status
            }
        );

    };


    // Remove saved scholarship

    const handleRemove = async () => {

        const confirmed = window.confirm(

            'Remove this scholarship from your saved list? ' +

            'Your personal notes and application status ' +

            'will also be removed.'

        );

        if (!confirmed) return;

        await toggleBookmark(
            bookmark.scholarship_id
        );

    };


    return (

        <article className="bg-white border
                            border-slate-200
                            rounded-2xl p-6
                            shadow-sm">

            <div className="flex items-start gap-3">

                <div className="bg-indigo-100
                                text-indigo-600
                                p-3 rounded-xl">

                    <Bookmark
                        size={25}
                        fill="currentColor"
                    />

                </div>

                <div className="flex-1 min-w-0">

                    <h2 className="text-lg font-bold">

                        {scholarship?.title ||
                         'Unavailable Scholarship'}

                    </h2>

                    <p className="text-sm
                                  text-slate-500 mt-1">

                        {scholarship?.provider}

                    </p>

                </div>

                <button
                    type="button"
                    onClick={handleRemove}
                    disabled={disabled}
                    title="Remove saved scholarship"
                    aria-label="Remove saved scholarship"
                    className="text-red-600
                               disabled:opacity-40"
                >

                    <Trash2 size={21} />

                </button>

            </div>


            {/* Scholarship Information */}

            <div className="mt-5">

                <p className="text-2xl font-bold
                              text-indigo-600">

                    {scholarship?.amount == null

                        ? 'See benefits'

                        : Number(scholarship.amount)
                            .toLocaleString(
                                'en-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP'
                                }
                            )}

                </p>

                <p className="flex items-center
                              gap-2 text-sm
                              text-slate-500 mt-3">

                    <CalendarDays size={17} />

                    Deadline: {scholarship?.deadline ||
                               'Not available'}

                </p>

                <p className="text-xs text-slate-400 mt-2">

                    Saved on{' '}

                    {new Date(bookmark.saved_at)
                        .toLocaleDateString('en-PH')}

                </p>

            </div>


            {!available && (

                <p className="bg-amber-50
                              text-amber-700
                              rounded-lg p-3
                              text-sm mt-4">

                    This scholarship is no longer
                    accepting applications or
                    is currently unavailable.

                </p>

            )}


            {/* Current Application Status */}

            <div className="mt-4">

                <span className={`
                    inline-block px-3 py-1
                    rounded-full text-xs
                    font-semibold capitalize
                    ${statusColors[
                        bookmark.application_status
                    ]}
                `}>

                    {bookmark.application_status}

                </span>

            </div>


            {/* Editable Information */}

            <form
                onSubmit={handleSave}
                className="space-y-4 mt-5"
            >

                <fieldset
                    disabled={disabled}
                    className="space-y-4
                               disabled:opacity-60"
                >

                    <label className="block">

                        <span className="block
                                         font-medium
                                         text-sm mb-2">

                            Application Status

                        </span>

                        <select
                            value={status}
                            onChange={event =>
                                setStatus(event.target.value)
                            }
                            className={inputClass}
                        >

                            {statusOptions.map(
                                ([value, label]) => (

                                <option
                                    key={value}
                                    value={value}
                                >

                                    {label}

                                </option>

                            ))}

                        </select>

                    </label>


                    <label className="block">

                        <span className="block
                                         font-medium
                                         text-sm mb-2">

                            Personal Notes

                        </span>

                        <textarea
                            value={notes}
                            onChange={event =>
                                setNotes(event.target.value)
                            }
                            maxLength={2000}
                            rows={4}
                            placeholder="Add application reminders or notes..."
                            className={inputClass}
                        />

                        <span className="block
                                         text-xs
                                         text-slate-400 mt-1">

                            {notes.length}/2000 characters

                        </span>

                    </label>

                </fieldset>


                {/* Actions */}

                <div className="flex flex-wrap gap-3">

                    <button
                        type="submit"
                        disabled={disabled || !changed}
                        className="inline-flex
                                   items-center gap-2
                                   bg-indigo-600
                                   text-white px-4 py-3
                                   rounded-xl
                                   disabled:opacity-40"
                    >

                        <Save size={18} />

                        {busy
                            ? 'Updating...'
                            : 'Save Changes'}

                    </button>

                    {available && (

                        <Link
                            to={`/scholarships/${scholarship.id}`}
                            className="inline-block
                                       border border-indigo-200
                                       text-indigo-600
                                       px-4 py-3 rounded-xl"
                        >

                            View Details

                        </Link>

                    )}

                </div>

            </form>

        </article>

    );
}


// ==========================================
// MAIN SAVED SCHOLARSHIPS PAGE
// ==========================================

function SavedScholarships() {

    const {
        bookmarks,
        loading,
        error,
        reloadBookmarks
    } = useBookmarks();

    const [search, setSearch] =
        useState('');

    const [filter, setFilter] =
        useState('');

    const [sort, setSort] =
        useState('recent');

    const statistics = [

        {
            label: 'Total Saved',
            value: bookmarks.length,
            icon: Bookmark,
            color: 'text-indigo-600'
        },

        {
            label: 'Preparing',
            value: bookmarks.filter(
                item =>
                    item.application_status === 'preparing'
            ).length,
            icon: ClipboardList,
            color: 'text-amber-600'
        },

        {
            label: 'Applied',
            value: bookmarks.filter(
                item =>
                    item.application_status === 'applied'
            ).length,
            icon: CheckCircle,
            color: 'text-blue-600'
        },

        {
            label: 'Accepted',
            value: bookmarks.filter(
                item =>
                    item.application_status === 'accepted'
            ).length,
            icon: GraduationCap,
            color: 'text-green-600'
        }

    ];


    // Search and application status filtering

    const filtered = bookmarks.filter(item => {

        const scholarship = item.scholarship;

        const keywordMatch =

            `${scholarship?.title || ''} ` +

            `${scholarship?.provider || ''} ` +

            `${item.notes || ''}`;

        return (

            keywordMatch.toLowerCase()
                .includes(search.toLowerCase()) &&

            (
                !filter ||
                item.application_status === filter
            )

        );

    });


    // Sorting

    if (sort === 'deadline') {

        filtered.sort((a, b) =>

            (a.scholarship?.deadline || '9999-12-31')
                .localeCompare(
                    b.scholarship?.deadline ||
                    '9999-12-31'
                )

        );

    } else if (sort === 'amount') {

        filtered.sort((a, b) =>

            Number(b.scholarship?.amount ?? -1) -
            Number(a.scholarship?.amount ?? -1)

        );

    } else {

        filtered.sort((a, b) =>

            new Date(b.saved_at) -
            new Date(a.saved_at)

        );

    }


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
                                   gap-2 text-slate-600"
                    >

                        <ArrowLeft size={18} />

                        Dashboard

                    </Link>

                </div>

            </nav>


            <main className="max-w-7xl mx-auto
                             px-5 py-10 space-y-6">

                <div className="flex flex-wrap
                                items-center
                                justify-between gap-4">

                    <div>

                        <h1 className="text-3xl font-bold
                                       text-slate-900">

                            Saved Scholarships

                        </h1>

                        <p className="text-slate-500 mt-2">

                            Organize your opportunities
                            and track application progress.

                        </p>

                    </div>

                    <Link
                        to="/discover"
                        className="bg-indigo-600
                                   text-white px-5 py-3
                                   rounded-xl"
                    >

                        Discover Scholarships

                    </Link>

                </div>


                {/* Summary Statistics */}

                <div className="grid grid-cols-2
                                lg:grid-cols-4 gap-4">

                    {statistics.map(item => {

                        const Icon = item.icon;

                        return (

                            <div
                                key={item.label}
                                className="bg-white border
                                           rounded-2xl p-5"
                            >

                                <Icon
                                    size={26}
                                    className={item.color}
                                />

                                <p className="text-sm
                                              text-slate-500 mt-3">

                                    {item.label}

                                </p>

                                <h2 className="text-3xl
                                               font-bold mt-2">

                                    {loading || error
                                        ? '—'
                                        : item.value}

                                </h2>

                            </div>

                        );

                    })}

                </div>


                {/* Search and Filter */}

                <div className="flex flex-wrap gap-3">

                    <div className="flex-1
                                    flex items-center
                                    gap-2 bg-white
                                    border rounded-xl p-3">

                        <Search
                            size={20}
                            className="text-slate-400"
                        />

                        <input
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search saved scholarships..."
                            className="w-full outline-none"
                            aria-label="Search saved scholarships"
                        />

                    </div>

                    <select
                        value={filter}
                        onChange={event =>
                            setFilter(event.target.value)
                        }
                        className="bg-white border
                                   rounded-xl px-4 py-3"
                        aria-label="Filter application status"
                    >

                        <option value="">
                            All Statuses
                        </option>

                        {statusOptions.map(
                            ([value, label]) => (

                            <option
                                key={value}
                                value={value}
                            >
                                {label}
                            </option>

                        ))}

                    </select>

                    <select
                        value={sort}
                        onChange={event =>
                            setSort(event.target.value)
                        }
                        className="bg-white border
                                   rounded-xl px-4 py-3"
                        aria-label="Sort saved scholarships"
                    >

                        <option value="recent">
                            Recently Saved
                        </option>

                        <option value="deadline">
                            Nearest Deadline
                        </option>

                        <option value="amount">
                            Highest Amount
                        </option>

                    </select>

                </div>


                {/* Loading */}

                {loading && (

                    <div className="grid grid-cols-1
                                    md:grid-cols-2 gap-5
                                    animate-pulse"
                         role="status"
                         aria-label="Loading saved scholarships">

                        {[1, 2].map(item => (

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

                    <div className="bg-white
                                    border border-red-200
                                    rounded-xl p-6">

                        <p className="text-red-600">

                            {error}

                        </p>

                        <button
                            onClick={reloadBookmarks}
                            className="flex items-center
                                       gap-2 text-indigo-600
                                       mt-3"
                        >

                            <RefreshCw size={18} />

                            Try Again

                        </button>

                    </div>

                )}


                {/* Saved Cards */}

                {!loading && !error && (

                    <>

                        <p className="text-sm
                                      text-slate-500">

                            Showing {filtered.length}
                            {' of '}
                            {bookmarks.length}
                            {' saved scholarships'}

                        </p>

                        <div className="grid grid-cols-1
                                        lg:grid-cols-2
                                        gap-6 items-start">

                            {filtered.map(bookmark => (

                                <SavedScholarshipCard
                                    key={bookmark.id}
                                    bookmark={bookmark}
                                />

                            ))}

                        </div>

                        {filtered.length === 0 && (

                            <div className="bg-white border
                                            rounded-2xl p-10
                                            text-center">

                                <Bookmark
                                    size={44}
                                    className="mx-auto
                                               text-slate-400"
                                />

                                <h2 className="text-xl
                                               font-bold mt-4">

                                    {bookmarks.length === 0
                                        ? 'No saved scholarships yet'
                                        : 'No matching saved scholarships'}

                                </h2>

                                <p className="text-slate-500 mt-2">

                                    Save scholarships that
                                    interest you or adjust
                                    your search filters.

                                </p>

                                <Link
                                    to="/discover"
                                    className="inline-block
                                               bg-indigo-600
                                               text-white
                                               px-5 py-3
                                               rounded-xl mt-5"
                                >

                                    Explore Scholarships

                                </Link>

                            </div>

                        )}

                    </>

                )}

                <p className="text-xs text-slate-500">

                    Application statuses are recorded
                    by you for personal organization.
                    They are not verified by scholarship
                    providers.

                </p>

            </main>

        </div>

    );
}

export default SavedScholarships;