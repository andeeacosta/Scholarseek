import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function GuestRoute({ children }) {

    const {
        session,
        user,
        loading
    } = useAuth();

    if (loading) {

        return (
            <div className="min-h-screen flex
                            items-center justify-center">
                Loading...
            </div>
        );
    }

    if (session) {

        if (!user) {
            return (
                <Navigate
                    to="/auth/callback"
                    replace
                />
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

    return children;
}

export default GuestRoute;