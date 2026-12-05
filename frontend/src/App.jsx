import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { Toaster } from 'react-hot-toast';

// Context providers

import { AuthProvider }
    from './context/AuthContext';

import { BookmarkProvider }
    from './context/BookmarkContext';

import { NotificationProvider }
    from './context/NotificationContext.jsx';

// Route protection

import ProtectedRoute
    from './components/ProtectedRoute';

import GuestRoute
    from './components/GuestRoute';

// Administrator layout

import AdminLayout
    from './components/AdminLayout';

// Public pages

import LandingPage from './pages/LandingPage';

import Login from './pages/Login';

import Register from './pages/Register';

import AuthCallback from './pages/AuthCallback';

// Student pages

import StudentDashboard
    from './pages/StudentDashboard';

import StudentProfile
    from './pages/StudentProfile';

import ScholarshipDetails
    from './pages/ScholarshipDetails';

import ScholarshipMatches
    from './pages/ScholarshipMatches';

import DiscoverScholarships
    from './pages/DiscoverScholarships';

import SavedScholarships
    from './pages/SavedScholarships';

import Notifications
    from './pages/Notifications';

// Administrator pages

import AdminDashboard
    from './pages/AdminDashboard';

import ManageScholarships
    from './pages/ManageScholarships';

import ScholarshipForm
    from './pages/ScholarshipForm';

import ManageUsers
    from './pages/ManageUsers';


function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <BookmarkProvider>

                    <NotificationProvider>

                        <Toaster
                            position="top-right"
                            toastOptions={{
                                duration: 4000
                            }}
                        />

                        <Routes>

                            {/* Public pages */}

                            <Route
                                path="/"
                                element={<LandingPage />}
                            />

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


                            {/* Student profile */}

                            <Route
                                path="/profile"
                                element={
                                    <ProtectedRoute roles={['student']}>
                                        <StudentProfile />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Scholarship matching */}

                            <Route
                                path="/matches"
                                element={
                                    <ProtectedRoute roles={['student']}>
                                        <ScholarshipMatches />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Scholarship discovery */}

                            <Route
                                path="/discover"
                                element={
                                    <ProtectedRoute roles={['student']}>
                                        <DiscoverScholarships />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Saved scholarships */}

                            <Route
                                path="/saved"
                                element={
                                    <ProtectedRoute roles={['student']}>
                                        <SavedScholarships />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Notification center */}

                            <Route
                                path="/notifications"
                                element={
                                    <ProtectedRoute roles={['student']}>
                                        <Notifications />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Scholarship details */}

                            <Route
                                path="/scholarships/:id"
                                element={
                                    <ProtectedRoute roles={['student']}>
                                        <ScholarshipDetails />
                                    </ProtectedRoute>
                                }
                            />


                            {/* Administrator routes */}

                            <Route
                                path="/admin"
                                element={
                                    <ProtectedRoute roles={['admin']}>
                                        <AdminLayout />
                                    </ProtectedRoute>
                                }
                            >

                                <Route
                                    index
                                    element={
                                        <Navigate
                                            to="/admin/dashboard"
                                            replace
                                        />
                                    }
                                />

                                <Route
                                    path="dashboard"
                                    element={<AdminDashboard />}
                                />

                                <Route
                                    path="scholarships"
                                    element={<ManageScholarships />}
                                />

                                <Route
                                    path="scholarships/new"
                                    element={<ScholarshipForm />}
                                />

                                <Route
                                    path="scholarships/:id/edit"
                                    element={<ScholarshipForm />}
                                />

                                <Route
                                    path="users"
                                    element={<ManageUsers />}
                                />

                            </Route>


                            {/* Unknown routes */}

                            <Route
                                path="*"
                                element={
                                    <Navigate to="/" replace />
                                }
                            />

                        </Routes>

                    </NotificationProvider>

                </BookmarkProvider>

            </AuthProvider>

        </BrowserRouter>

    );
}

export default App;