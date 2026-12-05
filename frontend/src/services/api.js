import axios from 'axios';
import { supabase } from './supabase';

const api = axios.create({

    baseURL:
        import.meta.env.PROD
            ? '/api'
            : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api'),

    timeout: 20000

});

const publicRoutes = new Set([
    '/health',
    '/test-db',
    '/scholarships'
]);

api.interceptors.request.use(

    async (config) => {

        // Public endpoints do not need authentication
        if (
            config.method === 'get' &&
            publicRoutes.has(config.url)
        ) {
            return config;
        }

        const {
            data: { session },
            error
        } = await supabase.auth.getSession();

        if (error) {
            throw error;
        }

        if (session?.access_token) {

            config.headers.Authorization =
                `Bearer ${session.access_token}`;

        }

        return config;

    },

    error => Promise.reject(error)

);

export default api;
