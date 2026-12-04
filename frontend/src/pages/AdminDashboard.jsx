import { useEffect, useState } from 'react';

import {
    ShieldCheck,
    Users,
    Library,
    ListChecks,
    ChartColumn,
    LogOut
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function AdminDashboard() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [accessStatus, setAccessStatus] =
        useState('Checking administrator access...');

    const [authorized, setAuthorized] =
        useState(false);

    useEffect(() => {

        let cancelled = false;

        api.get('/auth/admin')

            .then(response => {

                if (!cancelled) {
                    setAuthorized(true);
                    setAccessStatus(
                        response.data.message
                    );
                }

            })

            .catch(error => {

                if (!cancelled) {
                    setAuthorized(false);
                    setAccessStatus(
                        error.response?.data?.message ||
                        'Unable to verify administrator access'
                    );
                }

            });

        return () => {
            cancelled = true;
        };

    }, []);

    const handleLogout = async () => {

        try {

            await logout();

            toast.success('Logged out successfully');

            navigate('/login', {
                replace: true
            });

        } catch (error) {

            toast.error(error.message);

        }
    };

    const cards = [
        {
            title: 'Manage Scholarships',
            icon: Library
        },
        {
            title: 'Manage Users',
            icon: Users
        },
        {
            title: 'Eligibility Criteria',
            icon: ListChecks
        },
        {
            title: 'System Statistics',
            icon: ChartColumn
        }
    ];

    return (

        <div className="min-h-screen bg-slate-50">

            <nav className="bg-white border-b
                            border-slate-200
                            px-6 py-5 flex items-center
                            justify-between">

                <div className="flex items-center
                                gap-2 text-indigo-600
                                font-bold text-xl">

                    <ShieldCheck size={30} />
                    ScholarSeek Admin

                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2
                               text-slate-600
                               hover:text-red-600"
                >
                    <LogOut size={20} />
                    Logout
                </button>

            </nav>

            <main className="max-w-7xl mx-auto
                             p-6 md:p-10">

                <h1 className="text-3xl font-bold
                               text-slate-900">
                    Administrator Dashboard
                </h1>

                <p className="text-slate-500 mt-2">
                    Welcome, {user?.full_name}.
                </p>

                <p className={
                    `mt-5 ${authorized
                        ? 'text-green-600'
                        : 'text-slate-600'}`
                }>
                    {accessStatus}
                </p>

                {authorized && (

                    <div className="grid grid-cols-1
                                    sm:grid-cols-2
                                    lg:grid-cols-4
                                    gap-6 mt-8">

                        {cards.map(card => {

                            const Icon = card.icon;

                            return (

                                <div
                                    key={card.title}
                                    className="bg-white
                                               border
                                               border-slate-200
                                               rounded-2xl
                                               p-6 shadow-sm"
                                >

                                    <Icon
                                        size={30}
                                        className="text-indigo-600"
                                    />

                                    <h2 className="font-bold
                                                   text-slate-900
                                                   mt-4">
                                        {card.title}
                                    </h2>

                                    <p className="text-sm
                                                  text-slate-500
                                                  mt-2">
                                        Coming soon
                                    </p>

                                </div>
                            );
                        })}

                    </div>

                )}

            </main>

        </div>

    );
}

export default AdminDashboard;