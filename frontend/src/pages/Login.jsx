import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    GraduationCap,
    Eye,
    EyeOff
} from 'lucide-react';

import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

function Login() {

    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [showPassword, setShowPassword] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const handleSubmit = async (event) => {

        event.preventDefault();
        setSubmitting(true);

        try {

            await login(email.trim(), password);

            navigate('/auth/callback', {
                replace: true
            });

        } catch (error) {

            toast.error(
                error.message || 'Login failed'
            );

        } finally {

            setSubmitting(false);

        }
    };

    return (

        <div className="min-h-screen bg-slate-50
                        flex items-center justify-center
                        px-4 py-10">

            <div className="w-full max-w-md
                            bg-white rounded-3xl
                            border border-slate-200
                            shadow-lg p-8">

                <Link
                    to="/"
                    className="flex items-center
                               justify-center gap-2
                               text-indigo-600
                               font-bold text-xl mb-8"
                >
                    <GraduationCap size={32} />
                    ScholarSeek
                </Link>

                <h1 className="text-3xl font-bold
                               text-center text-slate-900">
                    Welcome back!
                </h1>

                <p className="text-center text-slate-500
                              mt-2 mb-8">
                    Log in to discover your opportunities.
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div>

                        <label
                            htmlFor="email"
                            className="block text-sm
                                       font-medium mb-2"
                        >
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={event =>
                                setEmail(event.target.value)
                            }
                            placeholder="student@example.com"
                            autoComplete="email"
                            required
                            className="w-full border
                                       border-slate-300
                                       rounded-xl px-4 py-3
                                       outline-none
                                       focus:ring-2
                                       focus:ring-indigo-500"
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="password"
                            className="block text-sm
                                       font-medium mb-2"
                        >
                            Password
                        </label>

                        <div className="relative">

                            <input
                                id="password"
                                type={
                                    showPassword
                                    ? 'text'
                                    : 'password'
                                }
                                value={password}
                                onChange={event =>
                                    setPassword(
                                        event.target.value
                                    )
                                }
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                                className="w-full border
                                           border-slate-300
                                           rounded-xl px-4 py-3
                                           pr-12 outline-none
                                           focus:ring-2
                                           focus:ring-indigo-500"
                            />

                            <button
                                type="button"
                                aria-label={
                                    showPassword
                                    ? 'Hide password'
                                    : 'Show password'
                                }
                                onClick={() =>
                                    setShowPassword(
                                        !showPassword
                                    )
                                }
                                className="absolute right-4
                                           top-3.5
                                           text-slate-500"
                            >
                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />}
                            </button>

                        </div>

                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-indigo-600
                                   hover:bg-indigo-700
                                   text-white py-3
                                   rounded-xl font-semibold
                                   disabled:opacity-50"
                    >
                        {submitting
                            ? 'Logging in...'
                            : 'Log In'}
                    </button>

                </form>

                <p className="text-sm text-center
                              text-slate-600 mt-6">

                    Don't have an account?{' '}

                    <Link
                        to="/register"
                        className="text-indigo-600
                                   font-semibold"
                    >
                        Register
                    </Link>

                </p>

            </div>

        </div>

    );
}

export default Login;