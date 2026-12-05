import {
    Bookmark,
    LoaderCircle
} from 'lucide-react';

import {
    useBookmarks
} from '../context/BookmarkContext';

function BookmarkButton({
    scholarshipId,
    showLabel = false
}) {

    const {
        findBookmark,
        toggleBookmark,
        busyIds,
        loading,
        error
    } = useBookmarks();

    const saved =
        Boolean(findBookmark(scholarshipId));

    const busy =
        busyIds.includes(scholarshipId);

    return (

        <button
            type="button"
            disabled={loading || busy || Boolean(error)}
            onClick={() =>
                toggleBookmark(scholarshipId)
            }
            aria-label={
                saved
                    ? 'Remove saved scholarship'
                    : 'Save scholarship'
            }
            aria-pressed={saved}
            title={
                error ||
                (
                    saved
                        ? 'Remove bookmark'
                        : 'Save scholarship'
                )
            }
            className={`
                inline-flex items-center
                justify-center gap-2
                border rounded-xl px-4 py-3
                transition-colors
                disabled:opacity-40

                ${saved
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-indigo-600'}
            `}
        >

            {busy ? (

                <LoaderCircle
                    size={20}
                    className="animate-spin"
                />

            ) : (

                <Bookmark
                    size={20}
                    fill={saved
                        ? 'currentColor'
                        : 'none'}
                />

            )}

            {showLabel && (

                <span className="text-sm font-medium">

                    {busy
                        ? 'Updating...'
                        : saved
                            ? 'Saved'
                            : 'Save Scholarship'}

                </span>

            )}

        </button>

    );
}

export default BookmarkButton;