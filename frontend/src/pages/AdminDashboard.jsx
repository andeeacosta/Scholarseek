import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import DashboardSkeleton
    from '../components/DashboardSkeleton';

import { RefreshCw } from 'lucide-react';

import {
    GraduationCap,
    Users,
    CheckCircle,
    Eye,
    Bookmark,
    UserCheck,
    Plus
} from 'lucide-react';

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from 'recharts';

import {
    getDashboard
} from '../services/adminService';

function AdminDashboard() {

    const [data, setData] = useState(null);

    const [error, setError] = useState('');

    const [loading, setLoading] = useState(true);

    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        let active = true;

        setLoading(true);
        setError('');

        getDashboard(controller.signal)

            .then(response => {

                if (!active) return;

                if (!response?.stats) {
                    throw new Error(
                        'Invalid dashboard response'
                    );
                }

                setData(response);

            })

            .catch(error => {

                if (!active ||
                    error.code === 'ERR_CANCELED') {
                    return;
                }

                console.error(
                    'Dashboard error:',
                    error.message
                );

                setError(

                    error.response?.data?.message ||

                    (
                        error.code === 'ECONNABORTED'
                            ? 'The database is taking too long to respond.'
                            : 'Unable to load dashboard statistics.'
                    )

                );

            })

            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {

            active = false;

            controller.abort();

        };

    }, [retryCount]);


    if (loading) {
        return <DashboardSkeleton />;
    }


    if (error || !data) {

        return (

            <div className="bg-white border
                            border-red-200
                            rounded-2xl p-8
                            text-center">

                <h2 className="text-xl font-bold
                               text-slate-900">

                    Unable to load dashboard

                </h2>

                <p className="text-red-600 mt-3">

                    {error || 'No dashboard data received.'}

                </p>

                <p className="text-slate-500
                              text-sm mt-2">

                    Check your internet connection
                    and try again.

                </p>

                <button
                    onClick={() =>
                        setRetryCount(count => count + 1)
                    }
                    className="inline-flex
                               items-center gap-2
                               bg-indigo-600
                               hover:bg-indigo-700
                               text-white px-5 py-3
                               rounded-xl mt-6"
                >

                    <RefreshCw size={18} />

                    Try Again

                </button>

            </div>

        );

    }

    const { stats } = data;

    const cards = [
        {
            title: 'Total Scholarships',
            value: stats.totalScholarships,
            icon: GraduationCap
        },
        {
            title: 'Active Scholarships',
            value: stats.activeScholarships,
            icon: CheckCircle
        },
        {
            title: 'Registered Students',
            value: stats.totalStudents,
            icon: Users
        },
        {
            title: 'Active Students',
            value: stats.activeStudents,
            icon: UserCheck
        },
        {
            title: 'Total Views',
            value: stats.totalViews,
            icon: Eye
        },
        {
            title: 'Total Bookmarks',
            value: stats.totalBookmarks,
            icon: Bookmark
        }
    ];

    return (
        <div className="space-y-8">

            <div className="flex flex-wrap
                            items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold">
                        Dashboard Overview
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Monitor ScholarSeek platform activity.
                    </p>
                </div>

                <Link
                    to="/admin/scholarships/new"
                    className="bg-indigo-600 text-white
                               rounded-xl px-5 py-3
                               flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Scholarship
                </Link>

            </div>

            <div className="grid grid-cols-1
                            sm:grid-cols-2 xl:grid-cols-3 gap-5">

                {cards.map(card => {

                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className="bg-white border
                                       border-slate-200
                                       rounded-2xl p-6 shadow-sm"
                        >

                            <div className="w-fit bg-indigo-100
                                            text-indigo-600
                                            p-3 rounded-xl">
                                <Icon size={26} />
                            </div>

                            <p className="text-slate-500 mt-4">
                                {card.title}
                            </p>

                            <h2 className="text-3xl
                                           font-bold mt-2">
                                {card.value}
                            </h2>

                        </div>
                    );
                })}

            </div>

            <section className="bg-white border
                                border-slate-200
                                rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-6">
                    Most-Viewed Scholarships
                </h2>

                {stats.totalViews === 0 ? (

                    <p className="text-slate-500">
                        No scholarship views recorded yet.
                    </p>

                ) : (

                    <div className="w-full h-80">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <BarChart
                                data={data.topScholarships}
                                layout="vertical"
                                margin={{ left: 10, right: 20 }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                />

                                <XAxis
                                    type="number"
                                    allowDecimals={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="title"
                                    width={130}
                                    tick={{ fontSize: 11 }}
                                />

                                <Tooltip />

                                <Bar
                                    dataKey="view_count"
                                    name="Views"
                                    fill="#4f46e5"
                                    radius={[0, 6, 6, 0]}
                                />

                            </BarChart>
                        </ResponsiveContainer>

                    </div>
                )}

            </section>

            <section className="bg-white border
                                border-slate-200
                                rounded-2xl p-6">

                <div className="flex justify-between
                                items-center mb-5">

                    <h2 className="text-xl font-bold">
                        Recent Scholarships
                    </h2>

                    <Link
                        to="/admin/scholarships"
                        className="text-indigo-600 text-sm"
                    >
                        View All
                    </Link>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left
                                      text-sm">

                        <thead className="bg-slate-50">

                            <tr>
                                <th className="p-3">Title</th>
                                <th className="p-3">Provider</th>
                                <th className="p-3">Deadline</th>
                                <th className="p-3">Status</th>
                            </tr>

                        </thead>

                        <tbody>

                            {data.recentScholarships.map(s => (

                                <tr
                                    key={s.id}
                                    className="border-b"
                                >

                                    <td className="p-3">
                                        {s.title}
                                    </td>

                                    <td className="p-3">
                                        {s.provider}
                                    </td>

                                    <td className="p-3">
                                        {s.deadline}
                                    </td>

                                    <td className="p-3 capitalize">
                                        {s.status}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </section>
        </div>              
    );
}

export default AdminDashboard;
