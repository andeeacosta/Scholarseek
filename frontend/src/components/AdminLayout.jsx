import { useState } from 'react';

import {
    NavLink,
    Outlet,
    useNavigate
} from 'react-router-dom';

import {
    GraduationCap,
    LayoutDashboard,
    Library,
    PlusCircle,
    Users,
    LogOut,
    Globe,
    Menu,
    X
} from 'lucide-react';

import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

const links = [
    {
        label: 'Dashboard',
        path: '/admin/dashboard',
        icon: LayoutDashboard
    },
    {
        label: 'Manage Scholarships',
        path: '/admin/scholarships',
        icon: Library
    },
    {
        label: 'Add Scholarship',
        path: '/admin/scholarships/new',
        icon: PlusCircle
    },
    {
        label: 'Manage Users',
        path: '/admin/users',
        icon: Users
    },
    {
        label: 'View Website',
        path: '/',
        icon: Globe
    }
];

function AdminLayout() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [open, setOpen] = useState(false);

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

    return (
        <div className="min-h-screen bg-slate-50">

            <header className="lg:hidden bg-white
                               border-b p-4 flex
                               justify-between items-center">

                <span className="font-bold text-indigo-600">
                    ScholarSeek Admin
                </span>

                <button
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle menu"
                >
                    {open ? <X /> : <Menu />}
                </button>

            </header>

            {open && (
                <div
                    className="fixed inset-0 bg-black/40
                               z-30 lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            <aside className={`
                fixed top-0 left-0 z-40
                w-64 h-screen bg-white
                border-r border-slate-200
                flex flex-col transition-transform
                lg:translate-x-0
                ${open
                    ? 'translate-x-0'
                    : '-translate-x-full'}
            `}>

                <div className="p-6 border-b">

                    <div className="flex items-center
                                    gap-3 text-indigo-600
                                    font-bold text-xl">

                        <GraduationCap size={30} />

                        ScholarSeek

                    </div>

                    <p className="text-xs text-slate-500 mt-2">
                        ADMINISTRATOR PANEL
                    </p>

                </div>

                <nav className="p-4 space-y-2
                                flex-1 overflow-y-auto">

                    {links.map(item => {

                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end
                                onClick={() => setOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-3
                                     px-3 py-3 rounded-xl
                                     text-sm font-medium
                                     ${isActive
                                        ? 'bg-indigo-100 text-indigo-700'
                                        : 'text-slate-600 hover:bg-slate-100'}`
                                }
                            >
                                <Icon size={20} />
                                {item.label}
                            </NavLink>
                        );
                    })}

                </nav>

                <div className="p-4 border-t">

                    <p className="font-semibold truncate">
                        {user?.full_name}
                    </p>

                    <p className="text-xs text-slate-500 truncate">
                        {user?.email}
                    </p>

                    <button
                        onClick={handleLogout}
                        className="mt-4 flex items-center
                                   gap-3 text-red-600
                                   px-3 py-3 w-full
                                   hover:bg-red-50 rounded-xl"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>

                </div>

            </aside>

            <main className="lg:ml-64 p-5 md:p-8">

                <div className="max-w-7xl mx-auto">
                    <Outlet />
                </div>

            </main>

        </div>
    );
}

export default AdminLayout;