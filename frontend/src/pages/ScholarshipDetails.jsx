import { useEffect, useState } from 'react';

import {
    getSingleMatch
} from '../services/matchingService';

import MatchBadge
    from '../components/MatchBadge';

import MatchBreakdown
    from '../components/MatchBreakdown';

import {
    Link,
    useParams
} from 'react-router-dom';

import {
    GraduationCap,
    ArrowLeft,
    CalendarDays,
    Building2,
    ExternalLink,
    CheckCircle
} from 'lucide-react';

import BookmarkButton
    from '../components/BookmarkButton';

import {
    useBookmarks
} from '../context/BookmarkContext';

import api from '../services/api';

function ScholarshipDetails() {

    const {
    error: bookmarkError,
    reloadBookmarks
    } = useBookmarks();

    const { id } = useParams();

    const [scholarship, setScholarship] = useState(null);
    const [error, setError] = useState('');
    const [match, setMatch] = useState(null);
    const [matchLoading, setMatchLoading] = useState(true);
    const [matchError, setMatchError] = useState('');

    useEffect(() => {

        let cancelled = false;

        setScholarship(null);
        setError('');

        api.get(`/scholarships/${id}`)
            .then(response => {

                if (!cancelled) {
                    setScholarship(
                        response.data.scholarship
                    );
                }

            })
            .catch(error => {

                if (!cancelled) {
                    setError(
                        error.response?.data?.message ||
                        'Unable to load scholarship'
                    );
                }

            });

        return () => {
            cancelled = true;
        };

    }, [id]);

    useEffect(() => {

    const controller = new AbortController();

    let active = true;

    setMatch(null);
    setMatchLoading(true);
    setMatchError('');

    getSingleMatch(id, controller.signal)

        .then(response => {

            if (active) {

                setMatch(response);

            }

        })

        .catch(error => {

            if (
                active &&
                error.code !== 'ERR_CANCELED'
            ) {

                setMatchError(

                    error.response?.data?.message ||

                    'Unable to calculate your match.'

                );

            }

        })

        .finally(() => {

            if (active) {

                setMatchLoading(false);

            }

        });

    return () => {

        active = false;

        controller.abort();

    };

}, [id]);

    

    if (error) {
        return (
            <div className="max-w-3xl mx-auto p-10">
                <p className="text-red-600">{error}</p>
                <Link
                    to="/dashboard"
                    className="text-indigo-600"
                >
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    if (!scholarship) {
        return <p className="p-10">Loading scholarship...</p>;
    }

    const s = scholarship;

    const safeApplicationLink = /^https?:\/\//i.test(
        s.application_link || ''
    );

    return (
        <main className="max-w-4xl mx-auto
                         px-5 py-10 space-y-6">

            <Link
                to="/dashboard"
                className="flex items-center gap-2
                           text-indigo-600"
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </Link>

            <section className="bg-white border
                                rounded-2xl p-8">

                <GraduationCap
                    size={44}
                    className="text-indigo-600"
                />

                <h1 className="text-3xl font-bold mt-4">
                    {s.title}
                </h1>

                <p className="flex items-center gap-2
                              text-slate-500 mt-3">

                    <Building2 size={18} />
                    {s.provider}

                </p>

                <p className="flex items-center gap-2
                              text-slate-600 mt-3">

                    <CalendarDays size={18} />
                    Deadline: {s.deadline}

                </p>

                <h2 className="text-3xl font-bold
                               text-indigo-600 mt-5">

                    {s.amount === null
                        ? 'See scholarship benefits'
                        : '₱' + Number(
                            s.amount
                        ).toLocaleString()}

                </h2>

                <div className="flex flex-wrap gap-3 mt-6">

    <BookmarkButton
        scholarshipId={s.id}
        showLabel={true}
    />

    <Link
        to="/saved"
        className="inline-flex items-center
                   border border-indigo-200
                   text-indigo-600
                   px-5 py-3 rounded-xl"
    >

        View Saved Scholarships

    </Link>

</div>

{bookmarkError && (

    <div className="mt-4 text-sm text-amber-700">

        <p>{bookmarkError}</p>

        <button
            onClick={reloadBookmarks}
            className="text-indigo-600 mt-2"
        >

            Refresh Saved Scholarships

        </button>

    </div>

)}

            </section>

            

            <section className="bg-white border
                                rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-4">
                    About the Scholarship
                </h2>

                <p className="text-slate-600
                              whitespace-pre-wrap">
                    {s.description}
                </p>

                <h2 className="text-xl font-bold mt-6 mb-4">
                    Benefits
                </h2>

                <p className="text-slate-600
                              whitespace-pre-wrap">
                    {s.benefits || 'Not specified'}
                </p>

            </section>

            {/* Personalized Eligibility Assessment */}

<section className="bg-white border
                    border-slate-200
                    rounded-2xl p-6">

    <h2 className="text-xl font-bold mb-5">

        Your Eligibility Assessment

    </h2>

    {matchLoading && (

        <p className="text-slate-500">

            Calculating your scholarship match...

        </p>

    )}

    {!matchLoading && matchError && (

        <p className="text-red-600">

            {matchError}

        </p>

    )}

    {!matchLoading && !matchError && match && (

        <>

            <div className="bg-slate-50
                            rounded-xl p-5">

                <MatchBadge
                    percentage={match.match_percentage}
                    status={match.eligibility_status}
                />

                <p className="text-sm
                              text-slate-600 mt-4">

                    {match.matched_criteria}
                    {' of '}
                    {match.total_criteria}
                    {' requirements satisfied'}

                </p>

                {match.unmet_required > 0 && (

                    <p className="text-red-600
                                  text-sm mt-2">

                        You currently do not meet all
                        mandatory requirements.

                    </p>

                )}

                {match.missing_required > 0 && (

                    <Link
                        to="/profile"
                        className="inline-block
                                   text-indigo-600
                                   font-medium mt-3"
                    >

                        Complete Missing Information

                    </Link>

                )}

            </div>

            <div className="mt-6">

                <h3 className="font-bold mb-4">

                    Matching Explanation

                </h3>

                <MatchBreakdown
                    results={match.criteria_results}
                />

            </div>

            <p className="text-xs
                          text-slate-500 mt-5">

                Final eligibility and approval are
                determined by the scholarship provider.

            </p>

        </>

    )}

</section>

            <section className="bg-white border
                                rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-4">
                    Eligibility Requirements
                </h2>

                <div className="space-y-3">

                    {(s.eligibility_criteria || []).map(c => (

                        <div
                            key={c.id}
                            className="flex items-start gap-3"
                        >

                            <CheckCircle
                                className="text-indigo-600
                                           shrink-0"
                                size={20}
                            />

                            <div>

                                <p>
                                    {c.description ||
                                     `${c.field_name} ${c.operator} ${c.required_value}`}
                                </p>

                                <p className="text-xs
                                              text-slate-500">
                                    {c.is_required
                                        ? 'Required'
                                        : 'Preferred'}
                                </p>

                            </div>

                        </div>

                    ))}

                    {!s.eligibility_criteria?.length && (
                        <p className="text-slate-500">
                            No structured requirements provided.
                        </p>
                    )}

                </div>

            </section>

            <section className="bg-white border
                                rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-4">
                    Application Documents
                </h2>

                <ul className="list-disc pl-6
                               space-y-2 text-slate-600">

                    {(s.application_documents || []).map(
                        (document, index) => (
                            <li key={index}>{document}</li>
                        )
                    )}

                </ul>

                {safeApplicationLink ? (

                    <a
                        href={s.application_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center
                                   gap-2 mt-6 bg-indigo-600
                                   text-white px-6 py-3 rounded-xl"
                    >
                        Visit Application Website
                        <ExternalLink size={18} />
                    </a>

                ) : (

                    <p className="mt-5 text-slate-500">
                        No application link available.
                    </p>

                )}

            </section>

        </main>
    );
}

export default ScholarshipDetails;