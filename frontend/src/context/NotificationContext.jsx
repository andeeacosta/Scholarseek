import {

    createContext,

    useContext,

    useEffect,

    useRef,

    useState,

    useCallback

} from 'react';

import toast from 'react-hot-toast';

import { useAuth } from './AuthContext';

import {

    getNotifications,

    markNotificationRead,

    markAllNotificationsRead,

    deleteNotification

} from '../services/notificationService';


const NotificationContext =
    createContext(null);


// Reset notification state when accounts change.

export function NotificationProvider({ children }) {

    const { user } = useAuth();

    const studentId =

        user?.role === 'student'

            ? user.id

            : null;

    return (

        <NotificationState
            key={studentId || 'guest'}
            studentId={studentId}
        >

            {children}

        </NotificationState>

    );
}


function NotificationState({
    studentId,
    children
}) {

    const [notifications, setNotifications] =
        useState([]);

    const [unreadCount, setUnreadCount] =
        useState(0);

    const [loading, setLoading] =
        useState(Boolean(studentId));

    const [error, setError] =
        useState('');

    const [busy, setBusy] =
        useState(false);

    const requestRef = useRef(null);

    const mutationRef = useRef(false);

    const mountedRef = useRef(true);


    // ======================================
    // LOAD NOTIFICATIONS
    // ======================================

    const refreshNotifications = useCallback(

        async (showLoading = false) => {

            if (!studentId) return;

            if (mutationRef.current) return;

            requestRef.current?.abort();

            const controller =
                new AbortController();

            requestRef.current = controller;

            if (showLoading) {
                setLoading(true);
            }

            try {

                const data = await getNotifications(
                    controller.signal
                );

                if (
                    !mountedRef.current ||
                    controller.signal.aborted
                ) return;

                setNotifications(
                    data.notifications || []
                );

                setUnreadCount(
                    data.unread_count || 0
                );

                setError('');

            } catch (error) {

                if (
                    !mountedRef.current ||
                    controller.signal.aborted
                ) return;

                setError(

                    error.response?.data?.message ||

                    'Unable to load notifications'

                );

            } finally {

                if (
                    mountedRef.current &&
                    requestRef.current === controller
                ) {

                    requestRef.current = null;

                    setLoading(false);

                }

            }

        },

        [studentId]

    );


    // ======================================
    // AUTOMATIC NOTIFICATION REFRESH
    // ======================================

    useEffect(() => {

        mountedRef.current = true;

        if (!studentId) {

            setLoading(false);

            return;

        }

        refreshNotifications(true);

        const timer = setInterval(() => {

            if (

                document.visibilityState === 'visible' &&

                !requestRef.current &&

                !mutationRef.current

            ) {

                refreshNotifications();

            }

        }, 120000);


        const handleVisibility = () => {

            if (

                document.visibilityState === 'visible' &&

                !requestRef.current &&

                !mutationRef.current

            ) {

                refreshNotifications();

            }

        };

        document.addEventListener(

            'visibilitychange',

            handleVisibility

        );

        return () => {

            mountedRef.current = false;

            clearInterval(timer);

            requestRef.current?.abort();

            document.removeEventListener(

                'visibilitychange',

                handleVisibility

            );

        };

    }, [
        studentId,
        refreshNotifications
    ]);


    // ======================================
    // EXECUTE NOTIFICATION CHANGES
    // ======================================

    const runMutation = async (
        action,
        successMessage
    ) => {

        if (
            !studentId ||
            mutationRef.current
        ) return;

        mutationRef.current = true;

        requestRef.current?.abort();

        setBusy(true);

        try {

            await action();

            if (mountedRef.current && successMessage) {

                toast.success(successMessage);

            }

        } catch (error) {

            if (mountedRef.current) {

                toast.error(

                    error.response?.data?.message ||

                    'Unable to update notifications'

                );

            }

        } finally {

            mutationRef.current = false;

            if (mountedRef.current) {

                setBusy(false);

                await refreshNotifications();

            }

        }

    };


    // ======================================
    // MARK INDIVIDUAL NOTIFICATION AS READ
    // ======================================

    const markRead = id =>

        runMutation(

            () => markNotificationRead(id)

        );


    // ======================================
    // MARK ALL NOTIFICATIONS AS READ
    // ======================================

    const markAllRead = () =>

        runMutation(

            markAllNotificationsRead,

            'All notifications marked as read'

        );


    // ======================================
    // DISMISS NOTIFICATION
    // ======================================

    const removeNotification = id =>

        runMutation(

            () => deleteNotification(id),

            'Notification removed'

        );


    return (

        <NotificationContext.Provider

            value={{

                notifications,

                unreadCount,

                loading,

                error,

                busy,

                refreshNotifications,

                markRead,

                markAllRead,

                removeNotification

            }}

        >

            {children}

        </NotificationContext.Provider>

    );
}


export function useNotifications() {

    const context = useContext(
        NotificationContext
    );

    if (!context) {

        throw new Error(

            'useNotifications must be used inside NotificationProvider'

        );

    }

    return context;
}