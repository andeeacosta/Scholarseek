import { useEffect, useState } from 'react';

import {
    GraduationCap,
    CalendarDays,
    Building2
} from 'lucide-react';

import {
    getScholarships
} from '../services/scholarshipService';

function ScholarshipPreview() {

    const [scholarships, setScholarships] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        getScholarships()
            .then(data => {
                setScholarships(data);
            })
            .catch(() => {
                setError(
                    'Unable to load scholarships.'
                );
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    return (

        <section className="max-w-7xl mx-auto
                            px-6 pb-20">

            <div className="text-center mb-10">

                <h2 className="text-3xl font-bold
                               text-slate-900">
                    Available Scholarships
                </h2>

                <p className="text-slate-500 mt-2">
                    Sample opportunities for testing
                </p>

            </div>

            {loading && (
                <p className="text-center
                              text-slate-500">
                    Loading scholarships...
                </p>
            )}

            {error && (
                <p className="text-center
                              text-red-600">
                    {error}
                </p>
            )}

            {!loading &&
             !error &&
             scholarships.length === 0 && (
                <p className="text-center
                              text-slate-500">
                    No available scholarships.
                </p>
            )}

            <div className="grid grid-cols-1
                            md:grid-cols-2
                            lg:grid-cols-4 gap-6">

                {scholarships.map(scholarship => (

                    <div
                        key={scholarship.id}
                        className="bg-white rounded-2xl
                                   border border-slate-200
                                   p-6 shadow-sm
                                   hover:shadow-md transition"
                    >

                        <div className="bg-indigo-100
                                        text-indigo-600
                                        p-3 rounded-xl
                                        w-fit mb-4">

                            <GraduationCap size={28} />

                        </div>

                        <span className="text-xs
                                         font-semibold
                                         text-green-700
                                         bg-green-100
                                         px-3 py-1
                                         rounded-full">
                            Active
                        </span>

                        <h3 className="font-bold
                                       text-lg mt-4
                                       text-slate-900">
                            {scholarship.title}
                        </h3>

                        <div className="flex items-center
                                        gap-2 mt-2
                                        text-slate-500
                                        text-sm">

                            <Building2 size={16} />

                            {scholarship.provider}

                        </div>

                        <p className="text-indigo-700
                                      font-bold
                                      text-2xl mt-5">

                            {scholarship.amount !== null
                                ? Number(
                                    scholarship.amount
                                  ).toLocaleString(
                                    'en-PH',
                                    {
                                        style: 'currency',
                                        currency: 'PHP',
                                        maximumFractionDigits: 0
                                    }
                                  )
                                : 'See benefits'}

                        </p>

                        <p className="text-sm
                                      text-slate-600 mt-3">

                            {scholarship.benefits}

                        </p>

                        <div className="flex items-center
                                        gap-2 text-sm
                                        text-slate-500
                                        mt-5">

                            <CalendarDays size={16} />

                            Deadline: {scholarship.deadline}

                        </div>

                        <button
                            disabled
                            className="w-full mt-5
                                       bg-indigo-600
                                       text-white py-3
                                       rounded-xl
                                       font-medium
                                       disabled:opacity-60"
                        >
                            View Details
                        </button>

                    </div>

                ))}

            </div>

        </section>

    );

}

export default ScholarshipPreview;