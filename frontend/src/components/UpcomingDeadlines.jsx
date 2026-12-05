import { Link } from 'react-router-dom';

import {
    CalendarDays,
    ArrowRight,
    Clock
} from 'lucide-react';

import {
    useBookmarks
} from '../context/BookmarkContext';


// ==========================================
// CALCULATE DAYS UNTIL DEADLINE
// ==========================================

function getDaysRemaining(deadline) {

    if (!deadline) return null;

    const today = new Intl.DateTimeFormat(

        'en-CA',

        {
            timeZone: 'Asia/Manila',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }

    ).format(new Date());

    const todayMs =
        Date.parse(today + 'T00:00:00Z');

    const deadlineMs =
        Date.parse(deadline + 'T00:00:00Z');

    if (
        !Number.isFinite(todayMs) ||
        !Number.isFinite(deadlineMs)
    ) return null;

    return Math.round(

        (deadlineMs - todayMs) / 86400000

    );
}


function UpcomingDeadlines() {

    const {

        bookmarks,

        loading,

        error,

        reloadBookmarks

    } = useBookmarks();


    const upcoming = bookmarks

        .filter(item =>

            item.scholarship?.status === 'active' &&

            ['interested', 'preparing'].includes(
                item.application_status
            )

        )

        .map(item => ({

            ...item,

            daysRemaining: getDaysRemaining(
                item.scholarship.deadline
            )

        }))

        .filter(item =>

            item.daysRemaining !== null &&

            item.daysRemaining >= 0 &&

            item.daysRemaining <= 30

        )

        .sort((a, b) =>

            a.daysRemaining - b.daysRemaining

        )

        .slice(0, 5);


    const getColor = days => {

        if (days <= 1) {

            return 'bg-red-100 text-red-700';

        }

        if (days <= 3) {

            return 'bg-orange-100 text-orange-700';

        }

        if (days <= 7) {

            return 'bg-amber-100 text-amber-700';

        }

        return 'bg-indigo-100 text-indigo-700';
    };


    const getLabel = days => {

        if (days === 0) return 'Due Today';

        if (days === 1) return '1 Day Left';

        return `${days} Days Left`;
    };


    return (

        <section className="bg-white border
                            border-slate-200
                            rounded-2xl p-6 mt-8">

            <div className="flex flex-wrap
                            items-center
                            justify-between gap-3">

                <div>

                    <h2 className="flex items-center
                                   gap-2 text-xl font-bold">

                        <CalendarDays
                            size={23}
                            className="text-indigo-600"
                        />

                        Upcoming Deadlines

                    </h2>

                    <p className="text-sm
                                  text-slate-500 mt-2">

                        Saved scholarships closing
                        within the next 30 days.

                    </p>

                </div>

                <Link

                    to="/saved"

                    className="flex items-center
                               gap-2 text-sm
                               text-indigo-600
                               font-medium"

                >

                    View Saved Scholarships

                    <ArrowRight size={17} />

                </Link>

            </div>


            {/* Loading */}

            {loading && (

                <div className="animate-pulse
                                space-y-3 mt-5">

                    {[1, 2].map(item => (

                        <div

                            key={item}

                            className="h-20 bg-slate-100
                                       rounded-xl"

                        />

                    ))}

                </div>

            )}


            {/* Error */}

            {!loading && error && (

                <div className="mt-5">

                    <p className="text-red-600
                                  text-sm">

                        {error}

                    </p>

                    <button

                        onClick={reloadBookmarks}

                        className="text-indigo-600 mt-2"

                    >

                        Try Again

                    </button>

                </div>

            )}


            {/* Deadline Cards */}

            {!loading && !error && (

                <div className="space-y-3 mt-5">

                    {upcoming.map(item => (

                        <div

                            key={item.id}

                            className="border
                                       border-slate-200
                                       rounded-xl p-4
                                       flex flex-wrap
                                       items-center
                                       justify-between
                                       gap-4"

                        >

                            <div className="flex
                                            items-center gap-3">

                                <div className={`
                                    p-3 rounded-xl
                                    ${getColor(item.daysRemaining)}
                                `}>

                                    <Clock size={24} />

                                </div>

                                <div>

                                    <Link

                                        to={
                                            `/scholarships/${item.scholarship.id}`
                                        }

                                        className="font-semibold
                                                   hover:text-indigo-600"

                                    >

                                        {item.scholarship.title}

                                    </Link>

                                    <p className="text-sm
                                                  text-slate-500 mt-1">

                                        Deadline:{' '}
                                        {item.scholarship.deadline}

                                    </p>

                                    <p className="text-xs
                                                  text-slate-500
                                                  capitalize mt-1">

                                        {item.application_status}

                                    </p>

                                </div>

                            </div>

                            <span className={`
                                px-3 py-2 rounded-lg
                                font-semibold text-sm
                                ${getColor(item.daysRemaining)}
                            `}>

                                {getLabel(item.daysRemaining)}

                            </span>

                        </div>

                    ))}


                    {/* Empty State */}

                    {upcoming.length === 0 && (

                        <div className="bg-slate-50
                                        rounded-xl p-6
                                        text-center">

                            <CalendarDays

                                size={36}

                                className="mx-auto
                                           text-slate-400"

                            />

                            <p className="font-medium mt-3">

                                No upcoming deadlines

                            </p>

                            <p className="text-sm
                                          text-slate-500 mt-2">

                                Save scholarships that interest
                                you to keep track of application
                                deadlines.

                            </p>

                            <Link

                                to="/discover"

                                className="inline-block
                                           text-indigo-600 mt-3"

                            >

                                Discover Scholarships

                            </Link>

                        </div>

                    )}

                </div>

            )}

        </section>

    );
}

export default UpcomingDeadlines;