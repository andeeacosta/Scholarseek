import { useEffect, useState } from 'react';
import RecommendedScholarships
    from '../components/RecommendedScholarships';

import {
    GraduationCap,
    Bookmark,
    CalendarDays,
    UserRound,
    LogOut,
    LayoutDashboard,
    Search,
    Bell,
    Menu,
    X,
    ArrowRight
} from 'lucide-react';

import {
    Link,
    useNavigate
} from 'react-router-dom';

import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

import {
    getProfile
} from '../services/profileService';

import ProfileProgress
    from '../components/ProfileProgress';

import {
    useBookmarks
} from '../context/BookmarkContext';

import NotificationBell
    from '../components/NotificationBell';

import UpcomingDeadlines
    from '../components/UpcomingDeadlines';

import {
    useNotifications
} from '../context/NotificationContext';

function StudentDashboard() {


    const { user, logout } = useAuth();

    const {
    bookmarks,
    loading: bookmarksLoading,
    error: bookmarksError,
    reloadBookmarks
    } = useBookmarks();

    const {

    unreadCount,

    loading: notificationsLoading,

    error: notificationsError

    } = useNotifications();

    const navigate = useNavigate();

    const [completeness, setCompleteness] =
        useState(null);

    const [profileError, setProfileError] =
        useState('');

    const [sidebarOpen, setSidebarOpen] =
        useState(false);


    // Load profile completeness
    useEffect(() => {

        let cancelled = false;

        getProfile()

            .then(response => {

                if (!cancelled) {

                    setCompleteness(
                        response.completeness
                    );

                }

            })

            .catch(error => {

                if (!cancelled) {

                    setProfileError(
                        error.response?.data?.message ||
                        'Unable to load profile information'
                    );

                }

            });

        return () => {
            cancelled = true;
        };

    }, []);


    // Logout
    const handleLogout = async () => {

        try {

            await logout();

            toast.success(
                'Logged out successfully'
            );

            navigate('/login', {
                replace: true
            });

        } catch (error) {

            toast.error(error.message);

        }
    };


    // Sidebar navigation
    const menuItems = [

    {
        title: 'Dashboard',
        icon: LayoutDashboard,
        path: '/dashboard'
    },

    {
        title: 'My Scholarship Matches',
        icon: GraduationCap,
        path: '/matches'
    },

    {
        title: 'Discover Scholarships',
        icon: Search,
        path: '/discover'
    },

    {
        title: 'Saved Scholarships',
        icon: Bookmark,
        path: '/saved'
    },

    {
        title: 'Notifications',
        icon: Bell,
        path: '/notifications'
    },

    {
        title: 'My Profile',
        icon: UserRound,
        path: '/profile'
    }

];

    // Dashboard cards
    const cards = [

        {
    title: 'Notifications',

    icon: Bell,

    description:

        notificationsLoading

            ? 'Loading...'

            : notificationsError

                ? 'Unavailable'

                : `${unreadCount} unread notifications`,

    color: 'bg-red-100 text-red-600'
},

        {
            title: 'Recommended Scholarships',
            icon: GraduationCap,
            description: 'View personalized matches',
            color: 'bg-indigo-100 text-indigo-600'
        },

       {
    title: 'Saved Scholarships',
    icon: Bookmark,

    description: bookmarksLoading

        ? 'Loading...'

        : bookmarksError

            ? 'Unavailable'

            : `${bookmarks.length} saved opportunities`,

    color: 'bg-blue-100 text-blue-600'
},

        {
            title: 'Upcoming Deadlines',
            icon: CalendarDays,
            description: 'Coming in Phase 8',
            color: 'bg-orange-100 text-orange-600'
        },

        {
            title: 'Profile Completeness',
            icon: UserRound,

            description:
                completeness === null
                    ? 'Not available'
                    : `${completeness}% completed`,

            color: 'bg-green-100 text-green-600'
        },



    ];


    return (

        <div className="min-h-screen bg-slate-50">


            {/* Mobile Navigation */}

            <header className="lg:hidden bg-white
                               border-b border-slate-200
                               px-5 py-4 flex items-center
                               justify-between">

                <Link
                    to="/dashboard"
                    className="flex items-center gap-2
                               font-bold text-indigo-600"
                >

                    <GraduationCap size={28} />

                    ScholarSeek

                </Link>

                <button
                    onClick={() =>
                        setSidebarOpen(!sidebarOpen)
                    }
                    aria-label="Toggle navigation"
                    aria-expanded={sidebarOpen}
                >

                    {sidebarOpen
                        ? <X size={26} />
                        : <Menu size={26} />}

                </button>

            </header>


            {/* Mobile Overlay */}

            {sidebarOpen && (

                <div
                    onClick={() =>
                        setSidebarOpen(false)
                    }
                    className="fixed inset-0 bg-black/30
                               z-30 lg:hidden"
                />

            )}


            {/* Sidebar */}

            <aside className={

                `fixed top-0 left-0 z-40
                 w-64 h-screen bg-white
                 border-r border-slate-200
                 flex flex-col transition-transform
                 lg:translate-x-0
                 ${sidebarOpen
                    ? 'translate-x-0'
                    : '-translate-x-full'}`

            }>

                <div className="px-6 py-7
                                border-b border-slate-200">

                    <Link
                        to="/dashboard"
                        className="flex items-center
                                   gap-3 text-indigo-600
                                   font-bold text-xl"
                    >

                        <div className="bg-indigo-600
                                        text-white
                                        p-2 rounded-xl">

                            <GraduationCap size={28} />

                        </div>

                        ScholarSeek

                    </Link>

                </div>


                <div className="p-4 flex-1
                                overflow-y-auto">

                    <p className="text-xs
                                  font-semibold
                                  text-slate-400
                                  px-3 mb-4">

                        STUDENT MENU

                    </p>

                    <nav className="space-y-2">

                        {menuItems.map(item => {

                            const Icon = item.icon;

                            return item.path ? (

                                <Link
                                    key={item.title}
                                    to={item.path}
                                    onClick={() =>
                                        setSidebarOpen(false)
                                    }
                                    className={

                                        `flex items-center
                                         gap-3 px-3 py-3
                                         rounded-xl text-sm
                                         font-medium
                                         ${item.path === '/dashboard'
                                            ? 'bg-indigo-100 text-indigo-700'
                                            : 'text-slate-600 hover:bg-slate-100'}`

                                    }
                                >

                                    <Icon size={20} />

                                    {item.title}

                                </Link>

                            ) : (

                                <button
                                    key={item.title}
                                    disabled
                                    className="w-full flex
                                               items-center gap-3
                                               px-3 py-3
                                               text-sm text-slate-400"
                                >

                                    <Icon size={20} />

                                    {item.title}

                                </button>

                            );

                        })}

                    </nav>

                </div>


                {/* Account Details */}

                <div className="p-4 border-t
                                border-slate-200">

                    <div className="flex items-center
                                    gap-3 mb-5">

                        <div className="bg-indigo-100
                                        text-indigo-600
                                        w-11 h-11 rounded-full
                                        flex items-center
                                        justify-center
                                        font-bold shrink-0">

                            {(user?.full_name ||
                                'S').charAt(0).toUpperCase()}

                        </div>

                        <div className="min-w-0">

                            <p className="font-semibold
                                          text-sm truncate">

                                {user?.full_name}

                            </p>

                            <p className="text-xs
                                          text-slate-500
                                          truncate">

                                {user?.email}

                            </p>

                        </div>

                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center
                                   gap-3 w-full px-3 py-3
                                   rounded-xl text-red-600
                                   hover:bg-red-50 text-sm"
                    >

                        <LogOut size={20} />

                        Logout

                    </button>

                </div>

            </aside>


            {/* Main Dashboard */}

            <main className="lg:ml-64
                             p-5 md:p-10">

                <div className="max-w-7xl mx-auto">


                    {/* Welcome Section */}

                    <div className="mb-8">

                        <div className="flex items-center
                justify-between gap-4">

    <h1 className="text-3xl font-bold">

        Welcome, {user?.full_name}!

    </h1>

    <NotificationBell />

</div>

                        <p className="text-slate-500 mt-2">

                            Discover opportunities for
                            your educational journey.

                        </p>

                    </div>


                    {/* Overview Cards */}

                    <div className="grid grid-cols-1
                                    sm:grid-cols-2
                                    xl:grid-cols-4 gap-5">

                        {cards.map(card => {

                            const Icon = card.icon;

                            return (

                                <div
                                    key={card.title}
                                    className="bg-white border
                                               border-slate-200
                                               p-6 rounded-2xl
                                               shadow-sm"
                                >

                                    <div className={

                                        `${card.color}
                                         p-3 rounded-xl
                                         w-fit`

                                    }>

                                        <Icon size={26} />

                                    </div>

                                    <h2 className="font-semibold
                                                   text-slate-900
                                                   mt-4">

                                        {card.title}

                                    </h2>

                                    <p className="text-sm
                                                  text-slate-500
                                                  mt-2">

                                        {card.description}

                                    </p>

                                </div>

                            );

                        })}

                    </div>


                    {/* Profile Completeness */}

                    <div className="mt-8">

                        {profileError ? (

                            <p className="text-red-600
                                          bg-white border
                                          border-red-200
                                          p-5 rounded-xl">

                                {profileError}

                            </p>

                        ) : completeness === null ? (

                            <p className="text-slate-500">

                                Loading profile progress...

                            </p>

                        ) : (

                            <ProfileProgress
                                percentage={completeness}
                            />

                        )}

                    </div>


                    {/* Profile Action */}

                    <section className="bg-indigo-600
                                        text-white rounded-2xl
                                        p-7 mt-6">

                        <h2 className="text-xl font-bold">

                            {completeness === 100

                                ? 'Your profile is ready!'

                                : 'Complete your student profile'}

                        </h2>

                        <p className="text-indigo-100
                                      mt-2 max-w-xl">

                            Keep your academic and financial
                            information updated so ScholarSeek
                            can provide relevant scholarship
                            recommendations.

                        </p>

                        <Link
                            to="/profile"
                            className="inline-flex items-center
                                       gap-2 bg-white
                                       text-indigo-700
                                       px-5 py-3 rounded-xl
                                       font-semibold mt-5"
                        >

                            {completeness === 100
                                ? 'View My Profile'
                                : 'Complete My Profile'}

                            <ArrowRight size={18} />

                        </Link>

                    </section>

                    <RecommendedScholarships />
                    <UpcomingDeadlines />

                    <section className="bg-white border
                    border-slate-200
                    rounded-2xl p-6 mt-8">

    <div className="flex flex-wrap
                    items-center
                    justify-between gap-3">

        <div>

            <h2 className="text-xl font-bold">

                Saved Scholarships

            </h2>

            <p className="text-sm
                          text-slate-500 mt-1">

                Keep track of your preferred
                scholarship opportunities.

            </p>

        </div>

        <Link
            to="/saved"
            className="text-indigo-600
                       text-sm font-medium"
        >

            View All Saved

        </Link>

    </div>

    {bookmarksLoading && (

        <p className="text-slate-500 mt-5">

            Loading saved scholarships...

        </p>

    )}

    {!bookmarksLoading && bookmarksError && (

        <div className="mt-5">

            <p className="text-red-600 text-sm">

                {bookmarksError}

            </p>

            <button
                onClick={reloadBookmarks}
                className="text-indigo-600 mt-2"
            >

                Try Again

            </button>

        </div>

    )}

    {!bookmarksLoading &&
     !bookmarksError &&
     bookmarks.length === 0 && (

        <div className="bg-slate-50
                        rounded-xl p-5 mt-5">

            <p className="text-slate-600">

                You have not saved any scholarships yet.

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

    {!bookmarksLoading && !bookmarksError && (

        <div className="space-y-3 mt-5">

            {bookmarks.slice(0, 3).map(item => (

                <div
                    key={item.id}
                    className="flex flex-wrap
                               items-center
                               justify-between
                               gap-3 border
                               rounded-xl p-4"
                >

                    <div className="flex
                                    items-center gap-3">

                        <Bookmark
                            className="text-indigo-600"
                            size={24}
                        />

                        <div>

                            <h3 className="font-semibold">

                                {item.scholarship?.title ||
                                 'Unavailable scholarship'}

                            </h3>

                            <p className="text-sm
                                          text-slate-500
                                          capitalize">

                                {item.application_status}

                            </p>

                        </div>

                    </div>

                    <Link
                        to="/saved"
                        className="text-indigo-600
                                   text-sm"
                    >

                        Manage

                    </Link>

                </div>

            ))}

        </div>

    )}

</section>

                <section className="bg-white border
                    border-slate-200
                    rounded-2xl p-6 mt-8">

    <div className="flex items-center
                    justify-between gap-4">

        <div>

            <h2 className="text-xl font-bold">

                Notification Center

            </h2>

            <p className="text-sm
                          text-slate-500 mt-2">

                {notificationsLoading

                    ? 'Checking notifications...'

                    : notificationsError

                        ? 'Notifications temporarily unavailable'

                        : unreadCount > 0

                            ? `You have ${unreadCount} unread notifications.`

                            : 'You have no unread notifications.'}

            </p>

        </div>

        <NotificationBell />

    </div>

    <Link

        to="/notifications"

        className="inline-block
                   bg-indigo-600
                   text-white px-5 py-3
                   rounded-xl mt-5"

    >

        View All Notifications

    </Link>

</section>

                    {/* Account Information */}

                    <section className="bg-white border
                                        border-slate-200
                                        rounded-2xl p-6 mt-8">

                        <h2 className="text-lg font-bold
                                       text-slate-900 mb-5">

                            Account Information

                        </h2>

                        <div className="grid grid-cols-1
                                        md:grid-cols-2
                                        gap-5">

                            <div>

                                <p className="text-sm
                                              text-slate-500">

                                    Full Name

                                </p>

                                <p className="font-medium">

                                    {user?.full_name}

                                </p>

                            </div>

                            <div>

                                <p className="text-sm
                                              text-slate-500">

                                    Email Address

                                </p>

                                <p className="font-medium">

                                    {user?.email}

                                </p>

                            </div>

                            <div>

                                <p className="text-sm
                                              text-slate-500">

                                    Account Role

                                </p>

                                <p className="font-medium
                                              capitalize">

                                    {user?.role}

                                </p>

                            </div>

                            <div>

                                <p className="text-sm
                                              text-slate-500">

                                    Account Status

                                </p>

                                <p className="text-green-600
                                              font-semibold
                                              capitalize">

                                    {user?.status}

                                </p>

                            </div>

                        </div>

                    </section>

                </div>

            </main>

        </div>

    );
}

export default StudentDashboard;