import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
    GraduationCap,
    ArrowRight,
    RefreshCw
} from 'lucide-react';

import {
    getMatches
} from '../services/matchingService';

import MatchBadge from './MatchBadge';

function RecommendedScholarships() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const [retry, setRetry] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        let active = true;

        setLoading(true);
        setError('');

        getMatches(controller.signal)

            .then(response => {

                if (active) setData(response);

            })

            .catch(error => {

                if (
                    active &&
                    error.code !== 'ERR_CANCELED'
                ) {

                    setError(
                        error.response?.data?.message ||
                        'Unable to load recommendations.'
                    );

                }

            })

            .finally(() => {

                if (active) setLoading(false);

            });

        return () => {

            active = false;

            controller.abort();

        };

    }, [retry]);

    const recommended = (data?.matches || [])
        .filter(item => item.is_eligible)
        .slice(0, 3);

    return (

        <section className="bg-white border
                            border-slate-200
                            rounded-2xl p-6 mt-8">

            <div className="flex flex-wrap
                            items-center justify-between
                            gap-3 mb-5">

                <div>

                    <h2 className="text-xl font-bold">

                        Recommended Scholarships

                    </h2>

                    <p className="text-sm
                                  text-slate-500 mt-1">

                        Based on your student profile

                    </p>

                </div>

                <Link
                    to="/matches"
                    className="flex items-center
                               gap-2 text-indigo-600
                               text-sm font-medium"
                >

                    View All Matches

                    <ArrowRight size={18} />

                </Link>

            </div>

            {loading && (

                <div
                    className="grid grid-cols-1
                               md:grid-cols-3 gap-4
                               animate-pulse"
                    role="status"
                    aria-label="Loading recommendations"
                >

                    {[1, 2, 3].map(item => (

                        <div
                            key={item}
                            className="h-44 bg-slate-100
                                       rounded-xl"
                        />

                    ))}

                </div>

            )}

            {!loading && error && (

                <div className="bg-red-50
                                rounded-xl p-4">

                    <p className="text-red-600 text-sm">

                        {error}

                    </p>

                    <button
                        onClick={() =>
                            setRetry(value => value + 1)
                        }
                        className="flex items-center
                                   gap-2 text-indigo-600 mt-3"
                    >

                        <RefreshCw size={16} />

                        Try Again

                    </button>

                </div>

            )}

            {!loading &&
             !error &&
             recommended.length === 0 && (

                <div className="bg-slate-50
                                rounded-xl p-6">

                    <p className="font-medium">

                        No fully eligible scholarships yet.

                    </p>

                    <p className="text-sm
                                  text-slate-500 mt-2">

                        Complete your profile or explore
                        partial matches to understand
                        which requirements are missing.

                    </p>

                    <Link
                        to="/matches"
                        className="inline-block
                                   text-indigo-600 mt-4"
                    >

                        Explore My Matches

                    </Link>

                </div>

            )}

            {!loading && !error && (

                <div className="grid grid-cols-1
                                md:grid-cols-2
                                xl:grid-cols-3 gap-4">

                    {recommended.map(item => (

                        <div
                            key={item.id}
                            className="border
                                       border-slate-200
                                       rounded-xl p-5"
                        >

                            <GraduationCap
                                size={30}
                                className="text-indigo-600"
                            />

                            <h3 className="font-bold
                                           text-lg mt-3">

                                {item.title}

                            </h3>

                            <p className="text-xs
                                          text-slate-500 mt-2">

                                {item.provider}

                            </p>

                            <p className="text-xl font-bold
                                          text-indigo-600 mt-4">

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

                            </p>

                            <div className="mt-4">

                                <MatchBadge
                                    percentage={
                                        item.match_percentage
                                    }
                                    status={
                                        item.eligibility_status
                                    }
                                />

                            </div>

                            <Link
                                to={`/scholarships/${item.id}`}
                                className="block text-center
                                           bg-indigo-600
                                           text-white py-2
                                           rounded-lg mt-5"
                            >

                                View Scholarship

                            </Link>

                        </div>

                    ))}

                </div>

            )}

        </section>

    );
}

export default RecommendedScholarships;