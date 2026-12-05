import { useState } from 'react';

import { Link } from 'react-router-dom';

import {
    Bell,
    GraduationCap,
    ArrowLeft,
    CalendarDays,
    Clock,
    RefreshCw,
    Check,
    CheckCheck,
    Trash2
} from 'lucide-react';

import {
    useNotifications
} from '../context/NotificationContext';


const typeConfig = {

    deadline_7_days: {
        icon: CalendarDays,
        color: 'text-amber-600 bg-amber-100',
        label: 'Deadline Reminder'
    },

    deadline_3_days: {
        icon: Clock,
        color: 'text-orange-600 bg-orange-100',
        label: 'Deadline Reminder'
    },

    deadline_1_day: {
        icon: Clock,
        color: 'text-red-600 bg-red-100',
        label: 'Urgent Deadline'
    },

    new_match: {
        icon: GraduationCap,
        color: 'text-green-600 bg-green-100',
        label: 'New Scholarship Match'
    },

    scholarship_update: {
        icon: RefreshCw,
        color: 'text-blue-600 bg-blue-100',
        label: 'Scholarship Update'
    }

};


function formatDate(value) {

    return new Date(value).toLocaleString(

        'en-PH',

        {
            timeZone: 'Asia/Manila',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        }

    );
}


function Notifications() {

    const {

        notifications,

        unreadCount,

        loading,

        error,

        busy,

        refreshNotifications,

        markRead,

        markAllRead,

        removeNotification

    } = useNotifications();

    const [filter, setFilter] =
        useState('all');

    const [type, setType] =
        useState('all');


    // ======================================
    // FILTER NOTIFICATIONS
    // ======================================

    const filtered = notifications.filter(item => {

        const statusMatch =

            filter === 'all' ||

            (filter === 'unread' && !item.is_read) ||

            (filter === 'read' && item.is_read);

        const typeMatch =

            type === 'all' ||

            item.type === type ||

            (
                type === 'deadline' &&
                item.type.startsWith('deadline_')
            );

        return statusMatch && typeMatch;

    });


    return (

        <div className="min-h-screen bg-slate-50">

            {/* Navigation */}

            <nav className="bg-white border-b
                            border-slate-200
                            px-6 py-5">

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
                                   text-sm"
                    >

                        <ArrowLeft size={18} />

                        Dashboard

                    </Link>

                </div>

            </nav>


            <main className="max-w-6xl mx-auto
                             px-5 py-10 space-y-6">

                {/* Page Heading */}

                <div className="flex flex-wrap
                                items-center
                                justify-between gap-4">

                    <div>

                        <h1 className="flex items-center
                                       gap-3 text-3xl
                                       font-bold">

                            <Bell
                                size={30}
                                className="text-indigo-600"
                            />

                            Notifications

                        </h1>

                        <p className="text-slate-500 mt-2">

                            Stay updated with scholarship
                            matches and application deadlines.

                        </p>

                    </div>

                    <div className="flex flex-wrap gap-3">

                        <button

                            type="button"

                            disabled={busy || loading}

                            onClick={() =>
                                refreshNotifications(true)
                            }

                            className="flex items-center
                                       gap-2 bg-white
                                       border rounded-xl
                                       px-4 py-3
                                       disabled:opacity-40"

                        >

                            <RefreshCw size={18} />

                            Refresh

                        </button>

                        <button

                            type="button"

                            disabled={
                                busy ||
                                loading ||
                                unreadCount === 0
                            }

                            onClick={markAllRead}

                            className="flex items-center
                                       gap-2 bg-indigo-600
                                       text-white px-4 py-3
                                       rounded-xl
                                       disabled:opacity-40"

                        >

                            <CheckCheck size={20} />

                            Mark All as Read

                        </button>

                    </div>

                </div>


                {/* Statistics */}

                <div className="grid grid-cols-1
                                sm:grid-cols-3 gap-4">

                    {[

                        [
                            'Recent Notifications',
                            notifications.length,
                            Bell
                        ],

                        [
                            'Total Unread',
                            unreadCount,
                            Clock
                        ],

                        [
                            'Recent Read',
                            notifications.filter(
                                item => item.is_read
                            ).length,
                            CheckCheck
                        ]

                    ].map(([label, value, Icon]) => (

                        <div

                            key={label}

                            className="bg-white border
                                       border-slate-200
                                       rounded-2xl p-5"

                        >

                            <Icon
                                size={25}
                                className="text-indigo-600"
                            />

                            <p className="text-sm
                                          text-slate-500 mt-3">

                                {label}

                            </p>

                            <h2 className="text-3xl
                                           font-bold mt-2">

                                {loading || error
                                    ? '—'
                                    : value}

                            </h2>

                        </div>

                    ))}

                </div>


                {/* Filters */}

                <div className="flex flex-wrap
                                items-center
                                justify-between gap-4">

                    <div className="flex flex-wrap gap-2">

                        {['all', 'unread', 'read'].map(value => (

                            <button

                                key={value}

                                type="button"

                                onClick={() =>
                                    setFilter(value)
                                }

                                className={`
                                    px-5 py-2 rounded-xl
                                    capitalize text-sm
                                    font-medium

                                    ${filter === value

                                        ? 'bg-indigo-600 text-white'

                                        : 'bg-white border text-slate-600'}
                                `}

                            >

                                {value}

                            </button>

                        ))}

                    </div>

                    <select

                        value={type}

                        onChange={event =>
                            setType(event.target.value)
                        }

                        aria-label="Notification type"

                        className="bg-white border
                                   px-4 py-3 rounded-xl"

                    >

                        <option value="all">
                            All Notification Types
                        </option>

                        <option value="deadline">
                            Deadline Reminders
                        </option>

                        <option value="new_match">
                            New Scholarship Matches
                        </option>

                        <option value="scholarship_update">
                            Scholarship Updates
                        </option>

                    </select>

                </div>


                {/* Loading */}

                {loading && (

                    <div

                        className="space-y-4 animate-pulse"

                        role="status"

                        aria-label="Loading notifications"

                    >

                        {[1, 2, 3].map(item => (

                            <div

                                key={item}

                                className="bg-white
                                           rounded-xl
                                           border h-28"

                            />

                        ))}

                    </div>

                )}


                {/* Error */}

                {!loading && error && (

                    <div className="bg-red-50
                                    border border-red-200
                                    rounded-xl p-5">

                        <p className="text-red-600">

                            {error}

                        </p>

                        <button

                            onClick={() =>
                                refreshNotifications(true)
                            }

                            className="text-indigo-600 mt-3"

                        >

                            Try Again

                        </button>

                    </div>

                )}


                {/* Notification List */}

                {!loading && !error && (

                    <div className="space-y-4">

                        {filtered.map(item => {

                            const config =

                                typeConfig[item.type] ||

                                {
                                    icon: Bell,
                                    color: 'text-indigo-600 bg-indigo-100',
                                    label: 'Notification'
                                };

                            const Icon = config.icon;

                            return (

                                <article

                                    key={item.id}

                                    className={`
                                        border rounded-2xl
                                        p-5 shadow-sm

                                        ${item.is_read

                                            ? 'bg-white border-slate-200'

                                            : 'bg-indigo-50 border-indigo-200'}
                                    `}

                                >

                                    <div className="flex
                                                    items-start
                                                    gap-4">

                                        <div className={`
                                            p-3 rounded-xl
                                            shrink-0
                                            ${config.color}
                                        `}>

                                            <Icon size={24} />

                                        </div>

                                        <div className="flex-1
                                                        min-w-0">

                                            <div className="flex
                                                            items-center
                                                            gap-2">

                                                <h2 className={`
                                                    text-lg

                                                    ${item.is_read

                                                        ? 'font-medium'

                                                        : 'font-bold'}
                                                `}>

                                                    {item.title}

                                                </h2>

                                                {!item.is_read && (

                                                    <span className="w-2 h-2
                                                                     bg-indigo-600
                                                                     rounded-full
                                                                     shrink-0" />

                                                )}

                                            </div>

                                            <p className="text-xs
                                                          text-slate-500
                                                          mt-1">

                                                {config.label}

                                            </p>

                                            <p className="text-sm
                                                          text-slate-700
                                                          mt-3">

                                                {item.message}

                                            </p>

                                            <p className="text-xs
                                                          text-slate-500
                                                          mt-3">

                                                {formatDate(
                                                    item.created_at
                                                )}

                                            </p>


                                            {/* Actions */}

                                            <div className="flex
                                                            flex-wrap
                                                            gap-4 mt-4">

                                                {item.scholarship_id && (

                                                    <Link

                                                        to={
                                                            `/scholarships/${item.scholarship_id}`
                                                        }

                                                        className="text-indigo-600
                                                                   text-sm
                                                                   font-medium"

                                                    >

                                                        View Scholarship

                                                    </Link>

                                                )}

                                                {!item.is_read && (

                                                    <button

                                                        disabled={busy}

                                                        onClick={() =>
                                                            markRead(item.id)
                                                        }

                                                        className="flex
                                                                   items-center
                                                                   gap-1
                                                                   text-slate-600
                                                                   text-sm
                                                                   disabled:opacity-40"

                                                    >

                                                        <Check size={17} />

                                                        Mark as Read

                                                    </button>

                                                )}

                                            </div>

                                        </div>

                                        <button

                                            disabled={busy}

                                            onClick={() =>
                                                removeNotification(item.id)
                                            }

                                            title="Delete notification"

                                            aria-label="Delete notification"

                                            className="text-slate-400
                                                       hover:text-red-600
                                                       disabled:opacity-40"

                                        >

                                            <Trash2 size={20} />

                                        </button>

                                    </div>

                                </article>

                            );

                        })}


                        {/* Empty State */}

                        {filtered.length === 0 && (

                            <div className="bg-white
                                            border rounded-2xl
                                            p-12 text-center">

                                <Bell

                                    size={48}

                                    className="mx-auto
                                               text-slate-400"

                                />

                                <h2 className="font-bold
                                               text-xl mt-4">

                                    No notifications

                                </h2>

                                <p className="text-slate-500
                                              mt-2">

                                    You're all caught up for
                                    this notification filter.

                                </p>

                                <Link

                                    to="/discover"

                                    className="inline-block
                                               text-indigo-600 mt-4"

                                >

                                    Discover Scholarships

                                </Link>

                            </div>

                        )}

                    </div>

                )}

                <p className="text-xs text-slate-500">

                    Showing up to 100 recent notifications.
                    Notifications automatically refresh
                    while your browser tab is active.

                </p>

            </main>

        </div>

    );
}

export default Notifications;