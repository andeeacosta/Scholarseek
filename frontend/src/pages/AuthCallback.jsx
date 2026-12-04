import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';

function AuthCallback() {

    const {
        session,
        user,
        loading,
        authError,
        logout
    } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            toast.error(error.message);
        }
    };

    if (loading || (session && !user && !authError)) {

        return (
            <div className="min-h-screen flex
                            flex-col items-center
                            justify-center gap-4">

                <LoaderCircle
                    className="animate-spin text-indigo-600"
                    size={40}
                />

                <p>Checking your account...</p>

            </div>
        );
    }

    if (authError) {

        return (
            <div className="min-h-screen flex
                            flex-col items-center
                            justify-center gap-4 px-6">

                <h1 className="text-2xl font-bold">
                    Unable to access account
                </h1>

                <p className="text-red-600">
                    {authError}
                </p>

                <button
                    onClick={handleLogout}
                    className="bg-indigo-600 text-white
                               px-5 py-3 rounded-xl"
                >
                    Sign Out
                </button>

            </div>
        );
    }

    if (!session || !user) {

        return (
            <div className="min-h-screen flex
                            flex-col items-center
                            justify-center gap-4 px-6">

                <h1 className="text-2xl font-bold">
                    Continue to ScholarSeek
                </h1>

                <p>Log in to access your account.</p>

                <Link
                    to="/login"
                    className="text-indigo-600 font-semibold"
                >
                    Go to Login
                </Link>

            </div>
        );
    }

    return (
        <Navigate
            to={
                user.role === 'admin'
                ? '/admin/dashboard'
                : '/dashboard'
            }
            replace
        />
    );
}

export default AuthCallback;