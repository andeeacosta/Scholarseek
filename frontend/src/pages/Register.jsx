import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../context/AuthContext';

function Register() {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [registered, setRegistered] =
        useState(false);

    const handleChange = (event) => {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {

        event.preventDefault();

        if (form.fullName.trim().length < 2) {
            return toast.error(
                'Enter your full name'
            );
        }

        if (form.password.length < 8) {
            return toast.error(
                'Password must contain at least 8 characters'
            );
        }

        if (form.password !== form.confirmPassword) {
            return toast.error(
                'Passwords do not match'
            );
        }

        setSubmitting(true);

        try {

            const data = await register(
                form.fullName.trim(),
                form.email.trim(),
                form.password
            );

            if (data.session) {
                navigate('/dashboard', {
                    replace: true
                });
            } else {
                setRegistered(true);

                toast.success(
                    'Check your email for verification'
                );
            }

        } catch (error) {

            toast.error(
                error.message || 'Registration failed'
            );

        } finally {

            setSubmitting(false);

        }
    };

    const inputClass =
        'w-full border border-slate-300 rounded-xl ' +
        'px-4 py-3 outline-none focus:ring-2 ' +
        'focus:ring-indigo-500';

    return (

        <div className="min-h-screen bg-slate-50
                        flex items-center justify-center
                        px-4 py-10">

            <div className="w-full max-w-md bg-white
                            rounded-3xl shadow-lg
                            border border-slate-200 p-8">

                <Link
                    to="/"
                    className="flex items-center
                               justify-center gap-2
                               text-indigo-600 font-bold
                               text-xl mb-8"
                >
                    <GraduationCap size={32} />
                    ScholarSeek
                </Link>

                {registered ? (

                    <div className="text-center">

                        <h1 className="text-2xl font-bold
                                       text-slate-900">
                            Check your email
                        </h1>

                        <p className="text-slate-600 mt-4">
                            If registration is available
                            for this address, a verification
                            email will be sent to
                            {' '}{form.email}.
                        </p>

                        <p className="text-slate-500 mt-3">
                            Open the verification link,
                            then return to ScholarSeek.
                        </p>

                        <Link
                            to="/login"
                            className="block mt-8
                                       bg-indigo-600
                                       text-white py-3
                                       rounded-xl"
                        >
                            Go to Login
                        </Link>

                    </div>

                ) : (

                    <>

                        <h1 className="text-3xl font-bold
                                       text-slate-900
                                       text-center">
                            Create your account
                        </h1>

                        <p className="text-slate-500
                                      text-center mt-2 mb-8">
                            Find opportunities for your future.
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >

                            <div>
                                <label
                                    htmlFor="fullName"
                                    className="block text-sm
                                               font-medium mb-2"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="fullName"
                                    type="text"
                                    name="fullName"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className={inputClass}
                                    autoComplete="name"
                                    required
                                    maxLength={100}
                                />
                            </div>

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
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="student@example.com"
                                    className={inputClass}
                                    autoComplete="email"
                                    required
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
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="At least 8 characters"
                                        className={`${inputClass} pr-12`}
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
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

                            <div>
                                <label
                                    htmlFor="confirmPassword"
                                    className="block text-sm
                                               font-medium mb-2"
                                >
                                    Confirm Password
                                </label>

                                <input
                                    id="confirmPassword"
                                    type="password"
                                    name="confirmPassword"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Re-enter password"
                                    className={inputClass}
                                    autoComplete="new-password"
                                    required
                                />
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
                                    ? 'Creating account...'
                                    : 'Create Account'}
                            </button>

                        </form>

                        <p className="text-center text-sm
                                      text-slate-600 mt-6">

                            Already have an account?{' '}

                            <Link
                                to="/login"
                                className="text-indigo-600
                                           font-semibold"
                            >
                                Log in
                            </Link>

                        </p>

                    </>

                )}

            </div>

        </div>

    );
}

export default Register;