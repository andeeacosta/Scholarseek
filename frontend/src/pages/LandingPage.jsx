import { useEffect, useState } from 'react';
import ScholarshipPreview from '../components/ScholarshipPreview';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
  GraduationCap,
  Search,
  Target,
  Bookmark,
  Bell,
  CheckCircle,
  XCircle
} from 'lucide-react';

import api from '../services/api';

function LandingPage() {
 const { user, session } = useAuth();
  const [status, setStatus] = useState('connecting');

  useEffect(() => {
    api.get('/health')
        .then((response) => {
            console.log('Backend response:', response.data);
            setStatus('connected');
        })
        .catch((error) => {
            console.error('Backend error:', error.message);
            console.error('Error response:', error.response?.data);
            setStatus('disconnected');
        });
}, []);

  const features = [
    {
      icon: Search,
      title: 'Discover Scholarships',
      description:
        'Explore scholarship opportunities in one place.'
    },
    {
      icon: Target,
      title: 'Eligibility Matching',
      description:
        'Find scholarships based on your qualifications.'
    },
    {
      icon: Bookmark,
      title: 'Save Opportunities',
      description:
        'Bookmark scholarships you are interested in.'
    },
    {
      icon: Bell,
      title: 'Deadline Reminders',
      description:
        'Keep track of important application deadlines.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5
                        flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <GraduationCap
                className="text-white"
                size={30}
              />
            </div>

            <span className="text-2xl font-bold
                             text-indigo-700">
              ScholarSeek
            </span>
          </div>

          <div className="flex items-center gap-4">
            {session ? (

    <Link
        to={
            user?.role === 'admin'
            ? '/admin/dashboard'
            : user
                ? '/dashboard'
                : '/auth/callback'
        }
        className="bg-indigo-600 text-white
                   px-5 py-2 rounded-lg"
    >
        Dashboard
    </Link>

) : (

    <>

        <Link
            to="/login"
            className="text-slate-600 font-medium
                       hover:text-indigo-600"
        >
            Login
        </Link>

        <Link
            to="/register"
            className="bg-indigo-600 text-white
                       px-5 py-2 rounded-lg
                       hover:bg-indigo-700"
        >
            Get Started
        </Link>

    </>

)}
          </div>

        </div>
      </nav>

      {/* Hero section */}
      <section className="max-w-7xl mx-auto
                          px-6 py-20 text-center">

        <span className="inline-block bg-indigo-100
                         text-indigo-700 px-4 py-2
                         rounded-full text-sm font-semibold">
          Your Future Starts Here
        </span>

        <h1 className="text-4xl md:text-6xl font-bold
                       text-slate-900 mt-6 leading-tight">
          Find Scholarships That
          <br />
          <span className="text-indigo-600">
            Match Your Future.
          </span>
        </h1>

        <p className="max-w-2xl mx-auto mt-6 text-lg
                      text-slate-600">
          Discover scholarship opportunities based on
          your course, academic qualifications,
          financial needs, and location.
        </p>

        
       <a
            href="#scholarships"
            className="inline-block mt-8 bg-indigo-600
                    text-white px-8 py-4 rounded-xl
                    font-semibold hover:bg-indigo-700"
        >
            Explore Scholarships
        </a>

        <p className="text-sm text-slate-500 mt-3">
          Scholarship features coming soon.
        </p>

        {/* Backend connection status */}
        <div className="flex items-center justify-center
                        gap-2 mt-8 text-sm">

          {status === 'connected' ? (
            <>
              <CheckCircle
                size={18}
                className="text-green-600"
              />
              <span className="text-green-600">
                Backend connected successfully
              </span>
            </>
          ) : status === 'connecting' ? (
            <span className="text-slate-500">
              Connecting to backend...
            </span>
          ) : (
            <>
              <XCircle
                size={18}
                className="text-red-600"
              />
              <span className="text-red-600">
                Backend connection failed
              </span>
            </>
          )}

        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto
                          px-6 pb-20">

        <h2 className="text-3xl font-bold text-center
                       text-slate-900 mb-10">
          Why ScholarSeek?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2
                        lg:grid-cols-4 gap-6">

          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-6
                           border border-slate-200 shadow-sm"
              >
                <div className="bg-indigo-100 p-3
                                rounded-xl w-fit mb-5">
                  <Icon
                    size={26}
                    className="text-indigo-600"
                  />
                </div>

                <h3 className="font-bold text-lg
                               text-slate-900">
                  {feature.title}
                </h3>

                <p className="text-slate-600 mt-2
                              text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}

        </div>
      </section>

      {/* Scholarship Preview */}
            <div id="scholarships">
                <ScholarshipPreview />
            </div>

      {/* Footer */}
      <footer className="border-t border-slate-200
                         bg-white py-6 text-center
                         text-slate-500 text-sm">
        © {new Date().getFullYear()} ScholarSeek.
        All rights reserved.
      </footer>

    </div>
  );
}

export default LandingPage;