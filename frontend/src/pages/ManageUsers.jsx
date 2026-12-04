import { useEffect, useState } from 'react';

import {
    Search,
    Users,
    UserCheck,
    UserX
} from 'lucide-react';

import toast from 'react-hot-toast';

import {
    getUsers,
    updateUserStatus
} from '../services/adminService';

function ManageUsers() {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(null);

    useEffect(() => {

        getUsers()
            .then(data => setUsers(data.users))
            .catch(error => {
                setError(
                    error.response?.data?.message ||
                    'Unable to load users'
                );
            })
            .finally(() => setLoading(false));

    }, []);

    const changeStatus = async user => {

        const nextStatus =
            user.status === 'active'
                ? 'inactive'
                : 'active';

        if (!window.confirm(
            `Change ${user.full_name}'s account ` +
            `status to ${nextStatus}?`
        )) {
            return;
        }

        setBusy(user.id);

        try {

            const result = await updateUserStatus(
                user.id,
                nextStatus
            );

            setUsers(previous =>
                previous.map(item =>
                    item.id === user.id
                        ? { ...item, ...result.user }
                        : item
                )
            );

            toast.success(result.message);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                'Unable to update account'
            );

        } finally {
            setBusy(null);
        }
    };

    const filtered = users.filter(user =>
        user.full_name.toLowerCase()
            .includes(search.toLowerCase())
    );

    const active = users.filter(
        user => user.status === 'active'
    ).length;

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-3xl font-bold">
                    Manage Users
                </h1>

                <p className="text-slate-500 mt-2">
                    Monitor and manage student accounts.
                </p>
            </div>

            <div className="grid grid-cols-1
                            sm:grid-cols-3 gap-4">

                {[
                    ['Total Students', users.length, Users],
                    ['Active Students', active, UserCheck],
                    ['Inactive Students',
                        users.length - active, UserX]
                ].map(([label, value, Icon]) => (

                    <div
                        key={label}
                        className="bg-white border
                                   rounded-2xl p-5"
                    >

                        <Icon
                            size={26}
                            className="text-indigo-600"
                        />

                        <p className="text-slate-500 mt-3">
                            {label}
                        </p>

                        <h2 className="text-3xl font-bold">
                            {loading || error ? '—' : value}
                        </h2>

                    </div>

                ))}

            </div>

            <div className="bg-white border
                            rounded-xl p-3
                            flex items-center gap-3">

                <Search size={20} />

                <input
                    value={search}
                    onChange={e =>
                        setSearch(e.target.value)
                    }
                    placeholder="Search student name..."
                    className="w-full outline-none"
                />

            </div>

            {loading && <p>Loading students...</p>}

            {error && (
                <p className="text-red-600">{error}</p>
            )}

            {!loading && !error && (

                <div className="bg-white border
                                rounded-2xl overflow-x-auto">

                    <table className="w-full text-left
                                      text-sm">

                        <thead className="bg-slate-100">
                            <tr>
                                <th className="p-4">Student</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Joined</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtered.map(user => (

                                <tr
                                    key={user.id}
                                    className="border-t"
                                >

                                    <td className="p-4 font-medium">
                                        {user.full_name}
                                    </td>

                                    <td className="p-4 capitalize">
                                        {user.role}
                                    </td>

                                    <td className="p-4">
                                        {new Date(
                                            user.created_at
                                        ).toLocaleDateString()}
                                    </td>

                                    <td className="p-4">

                                        <span className={`
                                            px-3 py-1 rounded-full
                                            capitalize text-xs
                                            ${user.status === 'active'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-red-100 text-red-700'}
                                        `}>

                                            {user.status}

                                        </span>

                                    </td>

                                    <td className="p-4">

                                        <button
                                            disabled={busy !== null}
                                            onClick={() =>
                                                changeStatus(user)
                                            }
                                            className={`
                                                px-4 py-2 rounded-lg
                                                disabled:opacity-50
                                                ${user.status === 'active'
                                                    ? 'bg-red-50 text-red-600'
                                                    : 'bg-green-50 text-green-700'}
                                            `}
                                        >

                                            {busy === user.id
                                                ? 'Updating...'
                                                : user.status === 'active'
                                                    ? 'Deactivate'
                                                    : 'Activate'}

                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                    {filtered.length === 0 && (
                        <p className="p-8 text-center
                                      text-slate-500">
                            No student accounts found.
                        </p>
                    )}

                </div>
            )}

        </div>
    );
}

export default ManageUsers;