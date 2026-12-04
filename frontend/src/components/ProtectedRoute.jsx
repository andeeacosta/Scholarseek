import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, roles }) {

    const {
        session,
        user,
        loading,
        authError
    } = useAuth();

    if (loading || (session && !user && !authError)) {

        return (
            <div className="min-h-screen flex
                            items-center justify-center">

                <p className="text-slate-600">
                    Loading account...
                </p>

            </div>
        );
    }

    if (!session) {

        return <Navigate to="/login" replace />;

    }

    if (!user) {

        return (
            <Navigate to="/auth/callback" replace />
        );

    }

    if (roles && !roles.includes(user.role)) {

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

    return children;
}

export default ProtectedRoute;