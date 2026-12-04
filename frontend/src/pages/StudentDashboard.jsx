import {
    GraduationCap,
    Bookmark,
    CalendarDays,
    UserRound,
    LogOut
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

function StudentDashboard() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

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
            title: 'Recommended Scholarships',
            icon: GraduationCap
        },
        {
            title: 'Saved Scholarships',
            icon: Bookmark
        },
        {
            title: 'Upcoming Deadlines',
            icon: CalendarDays
        },
        {
            title: 'My Profile',
            icon: UserRound
        }
    ];

    return (

        <div className="min-h-screen bg-slate-50">

            <nav className="bg-white border-b
                            border-slate-200
                            px-6 py-5 flex items-center
                            justify-between">

                <div className="flex items-center gap-2
                                text-indigo-600
                                font-bold text-xl">

                    <GraduationCap size={30} />
                    ScholarSeek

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

            <main className="max-w-7xl mx-auto p-6
                             md:p-10">

                <h1 className="text-3xl font-bold
                               text-slate-900">
                    Welcome, {user?.full_name || 'Student'}!
                </h1>

                <p className="text-slate-500 mt-2">
                    Your scholarship journey starts here.
                </p>

                <div className="grid grid-cols-1
                                sm:grid-cols-2
                                lg:grid-cols-4
                                gap-6 mt-8">

                    {cards.map(card => {

                        const Icon = card.icon;

                        return (

                            <div
                                key={card.title}
                                className="bg-white border
                                           border-slate-200
                                           rounded-2xl p-6
                                           shadow-sm"
                            >

                                <Icon
                                    className="text-indigo-600"
                                    size={30}
                                />

                                <h2 className="font-bold
                                               mt-4 text-slate-900">
                                    {card.title}
                                </h2>

                                <p className="text-slate-500
                                              text-sm mt-2">
                                    Coming soon
                                </p>

                            </div>

                        );
                    })}

                </div>

                <section className="bg-white rounded-2xl
                                    border border-slate-200
                                    p-6 mt-8">

                    <h2 className="font-bold text-xl mb-5">
                        Account Information
                    </h2>

                    <div className="space-y-3">

                        <p>
                            <strong>Name:</strong>{' '}
                            {user?.full_name}
                        </p>

                        <p>
                            <strong>Email:</strong>{' '}
                            {user?.email}
                        </p>

                        <p>
                            <strong>Role:</strong>{' '}
                            {user?.role}
                        </p>

                        <p className="text-green-600">
                            <strong>Status:</strong>{' '}
                            {user?.status}
                        </p>

                    </div>

                </section>

            </main>

        </div>

    );
}

export default StudentDashboard;