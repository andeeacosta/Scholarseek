import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState
} from 'react';

import toast from 'react-hot-toast';

import { useAuth } from './AuthContext';

import {
    getBookmarks,
    createBookmark,
    updateBookmark,
    deleteBookmark
} from '../services/bookmarkService';

const BookmarkContext = createContext(null);

export function BookmarkProvider({ children }) {

    const { user } = useAuth();

    const [bookmarks, setBookmarks] =
        useState([]);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState('');

    const [retry, setRetry] =
        useState(0);

    const [busyIds, setBusyIds] =
        useState([]);

    const pending = useRef(new Set());

    const generation = useRef(0);

    const studentId =
        user?.role === 'student'
            ? user.id
            : null;


    // ======================================
    // LOAD STUDENT BOOKMARKS
    // ======================================

    useEffect(() => {

        const controller =
            new AbortController();

        const currentGeneration =
            ++generation.current;

        let active = true;

        pending.current.clear();

        setBusyIds([]);
        setBookmarks([]);
        setError('');

        if (!studentId) {

            setLoading(false);
            return;

        }

        setLoading(true);

        getBookmarks(controller.signal)

            .then(response => {

                if (
                    active &&
                    generation.current === currentGeneration
                ) {
                    setBookmarks(response.bookmarks);
                }

            })

            .catch(error => {

                if (
                    active &&
                    error.code !== 'ERR_CANCELED'
                ) {

                    setError(
                        error.response?.data?.message ||
                        'Unable to load saved scholarships'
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

            generation.current++;

        };

    }, [studentId, retry]);


    const reloadBookmarks = () => {

        if (pending.current.size === 0) {
            setRetry(value => value + 1);
        }

    };


    // ======================================
    // FIND SAVED SCHOLARSHIP
    // ======================================

    const findBookmark = scholarshipId =>

        bookmarks.find(
            item =>
                item.scholarship_id === scholarshipId
        );


    // ======================================
    // SAVE OR REMOVE BOOKMARK
    // ======================================

    const toggleBookmark = async scholarshipId => {

        if (!studentId || loading || error) {
            return;
        }

        if (pending.current.has(scholarshipId)) {
            return;
        }

        const currentGeneration =
            generation.current;

        pending.current.add(scholarshipId);

        setBusyIds(previous => [
            ...previous,
            scholarshipId
        ]);

        try {

            const existing =
                findBookmark(scholarshipId);

            if (existing) {

                await deleteBookmark(existing.id);

                if (
                    generation.current !==
                    currentGeneration
                ) return;

                setBookmarks(previous =>

                    previous.filter(
                        item => item.id !== existing.id
                    )

                );

                toast.success(
                    'Scholarship removed'
                );

            } else {

                const response =
                    await createBookmark(scholarshipId);

                if (
                    generation.current !==
                    currentGeneration
                ) return;

                setBookmarks(previous => [

                    response.bookmark,

                    ...previous.filter(
                        item =>
                            item.scholarship_id !== scholarshipId
                    )

                ]);

                toast.success(
                    'Scholarship saved'
                );

            }

        } catch (error) {

            if (
                generation.current ===
                currentGeneration
            ) {

                toast.error(
                    error.response?.data?.message ||
                    'Unable to update saved scholarship'
                );

                // Reconcile local state after
                // a failed or uncertain operation.

                setError(
                    'Saved list needs refreshing.'
                );

            }

        } finally {

            if (
                generation.current ===
                currentGeneration
            ) {

                pending.current.delete(scholarshipId);

                setBusyIds(previous =>

                    previous.filter(
                        id => id !== scholarshipId
                    )

                );

            }

        }

    };


    // ======================================
    // UPDATE NOTES AND APPLICATION STATUS
    // ======================================

    const editBookmark = async (id, updates) => {

        const existing = bookmarks.find(
            item => item.id === id
        );

        if (!existing || loading || error) {
            return false;
        }

        const scholarshipId =
            existing.scholarship_id;

        if (pending.current.has(scholarshipId)) {
            return false;
        }

        const currentGeneration =
            generation.current;

        pending.current.add(scholarshipId);

        setBusyIds(previous => [
            ...previous,
            scholarshipId
        ]);

        try {

            const response =
                await updateBookmark(id, updates);

            if (
                generation.current !==
                currentGeneration
            ) return false;

            setBookmarks(previous =>

                previous.map(item =>

                    item.id === id
                        ? response.bookmark
                        : item

                )

            );

            toast.success(
                'Saved scholarship updated'
            );

            return true;

        } catch (error) {

            if (
                generation.current ===
                currentGeneration
            ) {

                toast.error(
                    error.response?.data?.message ||
                    'Unable to save changes'
                );

            }

            return false;

        } finally {

            if (
                generation.current ===
                currentGeneration
            ) {

                pending.current.delete(scholarshipId);

                setBusyIds(previous =>

                    previous.filter(
                        item => item !== scholarshipId
                    )

                );

            }

        }

    };

    return (

        <BookmarkContext.Provider
            value={{
                bookmarks,
                loading,
                error,
                busyIds,
                findBookmark,
                toggleBookmark,
                editBookmark,
                reloadBookmarks
            }}
        >

            {children}

        </BookmarkContext.Provider>

    );
}

export function useBookmarks() {

    const context =
        useContext(BookmarkContext);

    if (!context) {

        throw new Error(
            'useBookmarks must be used inside BookmarkProvider'
        );

    }

    return context;
}