import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import { supabase } from '../services/supabase';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [session, setSession] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState('');

    // Listen for authentication changes
    useEffect(() => {

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            (event, currentSession) => {

                setSession(currentSession);

            }
        );

        return () => subscription.unsubscribe();

    }, []);

    // Retrieve the user's database profile
    useEffect(() => {

        let cancelled = false;

        const loadUser = async () => {

            setLoading(true);
            setAuthError('');

            try {

                if (!session) {
                    if (!cancelled) {
                        setUser(null);
                    }

                    return;
                }

                const response =
                    await api.get('/auth/me');

                if (!cancelled) {
                    setUser(response.data.user);
                }

            } catch (error) {

                if (!cancelled) {
                    setUser(null);

                    setAuthError(
                        error.response?.data?.message ||
                        'Unable to load your account'
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        };

        loadUser();

        return () => {
            cancelled = true;
        };

    }, [session]);

    // Register student account
    const register = async (
        fullName,
        email,
        password
    ) => {

        const { data, error } =
            await supabase.auth.signUp({

                email,
                password,

                options: {

                    data: {
                        full_name: fullName
                    }

                }
            });

        if (error) {
            throw error;
        }

        if (!data.session) {
            throw new Error(
                'Unable to sign in after registration. Please try logging in.'
            );
        }

        setLoading(true);
        setSession(data.session);
        return data;
    };

    // Login
    const login = async (email, password) => {

        const { data, error } =
            await supabase.auth.signInWithPassword({
                email,
                password
            });

        if (error) {
            throw error;
        }

        if (!data.session) {
            throw new Error('Unable to start your session. Please try again.');
        }

        setLoading(true);
        setSession(data.session);
        return data;
    };

    // Logout
    const logout = async () => {

        const { error } =
            await supabase.auth.signOut();

        if (error) {
            throw error;
        }

        setSession(null);
        setUser(null);
        setAuthError('');
    };

    return (

        <AuthContext.Provider
            value={{
                session,
                user,
                loading,
                authError,
                register,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>

    );
}

export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }

    return context;
}
