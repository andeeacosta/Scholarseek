import axios from 'axios';
import { supabase } from './supabase';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api',

    headers: {
        'Content-Type': 'application/json'
    },

    timeout: 15000
});

api.interceptors.request.use(async (config) => {

    // Public endpoints do not require authentication
    const publicRoutes = [
        '/health',
        '/test-db',
        '/scholarships'
    ];

    if (
        config.method === 'get' &&
        publicRoutes.includes(config.url)
    ) {
        return config;
    }

    const {
        data: { session }
    } = await supabase.auth.getSession();

    if (session?.access_token) {
        config.headers.Authorization =
            `Bearer ${session.access_token}`;
    }

    return config;
});

export default api;