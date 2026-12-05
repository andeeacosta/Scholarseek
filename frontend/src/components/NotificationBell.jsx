import { Link } from 'react-router-dom';

import { Bell } from 'lucide-react';

import {
    useNotifications
} from '../context/NotificationContext';


function NotificationBell() {

    const {

        unreadCount,

        loading,

        error

    } = useNotifications();

    return (

        <Link

            to="/notifications"

            aria-label={

                error

                    ? 'Notifications unavailable'

                    : `Notifications, ${unreadCount} unread`

            }

            title={

                error ||

                `${unreadCount} unread notifications`

            }

            className="relative inline-flex
                       items-center justify-center
                       w-11 h-11 rounded-xl
                       border border-slate-200
                       bg-white text-slate-600
                       hover:bg-indigo-50
                       hover:text-indigo-600"

        >

            <Bell size={23} />

            {!loading &&
             !error &&
             unreadCount > 0 && (

                <span

                    className="absolute
                               -top-2 -right-2
                               bg-red-500
                               text-white
                               min-w-5 h-5
                               px-1 rounded-full
                               text-xs font-bold
                               flex items-center
                               justify-center"

                >

                    {unreadCount > 99

                        ? '99+'

                        : unreadCount}

                </span>

            )}

        </Link>

    );
}

export default NotificationBell;