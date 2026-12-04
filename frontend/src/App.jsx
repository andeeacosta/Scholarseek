import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';

import ProtectedRoute
    from './components/ProtectedRoute';

import GuestRoute
    from './components/GuestRoute';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';

import StudentDashboard
    from './pages/StudentDashboard';

import AdminDashboard
    from './pages/AdminDashboard';

function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000
                    }}
                />

                <Routes>

                    {/* Public landing page */}

                    <Route
                        path="/"
                        element={<LandingPage />}
                    />

                    {/* Guest routes */}

                    <Route
                        path="/login"
                        element={
                            <GuestRoute>
                                <Login />
                            </GuestRoute>
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <GuestRoute>
                                <Register />
                            </GuestRoute>
                        }
                    />

                    {/* Authentication callback */}

                    <Route
                        path="/auth/callback"
                        element={<AuthCallback />}
                    />

                    {/* Student dashboard */}

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute roles={['student']}>
                                <StudentDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Administrator dashboard */}

                    <Route
                        path="/admin/dashboard"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Unknown routes */}

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>

    );
}

export default App;