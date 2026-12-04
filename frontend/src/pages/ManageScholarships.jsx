import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
    Plus,
    Pencil,
    Trash2,
    Search
} from 'lucide-react';

import toast from 'react-hot-toast';

import {
    getScholarships,
    deleteScholarship
} from '../services/adminService';

function ManageScholarships() {

    const [scholarships, setScholarships] = useState([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(null);

    useEffect(() => {

        getScholarships()
            .then(data => {
                setScholarships(data.scholarships);
            })
            .catch(error => {
                setError(
                    error.response?.data?.message ||
                    'Unable to load scholarships'
                );
            })
            .finally(() => setLoading(false));

    }, []);

    const handleDelete = async (scholarship) => {

        if (!window.confirm(
            `Permanently delete "${scholarship.title}"? ` +
            'Its criteria, bookmarks, notifications and views ' +
            'will also be deleted.'
        )) {
            return;
        }

        setBusy(scholarship.id);

        try {
            await deleteScholarship(scholarship.id);

            setScholarships(previous =>
                previous.filter(
                    item => item.id !== scholarship.id
                )
            );

            toast.success('Scholarship deleted');

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                'Unable to delete scholarship'
            );
        } finally {
            setBusy(null);
        }
    };

    const filtered = scholarships.filter(item => {

        const matchesSearch =
            `${item.title} ${item.provider}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            !status || item.status === status;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap
                            justify-between items-center gap-4">

                <div>
                    <h1 className="text-3xl font-bold">
                        Manage Scholarships
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Manage all scholarship listings.
                    </p>
                </div>

                <Link
                    to="/admin/scholarships/new"
                    className="bg-indigo-600 text-white
                               px-5 py-3 rounded-xl
                               flex items-center gap-2"
                >
                    <Plus size={20} />
                    Add Scholarship
                </Link>

            </div>

            <div className="flex flex-wrap gap-3">

                <div className="flex items-center gap-3
                                bg-white border rounded-xl
                                px-4 py-3 flex-1">

                    <Search size={20} />

                    <input
                        value={search}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search title or provider"
                        className="w-full outline-none"
                    />

                </div>

                <select
                    value={status}
                    onChange={e =>
                        setStatus(e.target.value)
                    }
                    className="bg-white border
                               px-4 py-3 rounded-xl"
                >
                    <option value="">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                    <option value="archived">Archived</option>
                </select>

            </div>

            {loading && <p>Loading scholarships...</p>}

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
                                <th className="p-4">Title</th>
                                <th className="p-4">Provider</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Deadline</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filtered.map(s => (

                                <tr
                                    key={s.id}
                                    className="border-t"
                                >

                                    <td className="p-4 font-medium">
                                        {s.title}
                                    </td>

                                    <td className="p-4">
                                        {s.provider}
                                    </td>

                                    <td className="p-4">
                                        {s.amount === null
                                            ? 'Not specified'
                                            : '₱' + Number(
                                                s.amount
                                            ).toLocaleString()}
                                    </td>

                                    <td className="p-4">
                                        {s.deadline}
                                    </td>

                                    <td className="p-4">
                                        <span className={`
                                            px-3 py-1 rounded-full
                                            capitalize text-xs
                                            ${s.status === 'active'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-slate-100 text-slate-600'}
                                        `}>
                                            {s.status}
                                        </span>
                                    </td>

                                    <td className="p-4">

                                        <div className="flex gap-3">

                                            <Link
                                                to={`/admin/scholarships/${s.id}/edit`}
                                                className="text-indigo-600"
                                                title="Edit scholarship"
                                            >
                                                <Pencil size={19} />
                                            </Link>

                                            <button
                                                disabled={busy !== null}
                                                onClick={() =>
                                                    handleDelete(s)
                                                }
                                                className="text-red-600
                                                           disabled:opacity-40"
                                                title="Delete scholarship"
                                            >
                                                <Trash2 size={19} />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                    {filtered.length === 0 && (
                        <p className="p-8 text-center
                                      text-slate-500">
                            No scholarships found.
                        </p>
                    )}

                </div>
            )}

        </div>
    );
}

export default ManageScholarships;