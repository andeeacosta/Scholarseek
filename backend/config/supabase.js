const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error(
        'Missing Supabase environment variables'
    );
}

const supabase = createClient(
    supabaseUrl,
    supabaseKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false
        },

        global: {
            fetch: async (url, options) => {
                try {
                    return await fetch(url, options);
                } catch (error) {
                    console.error(
                        'Supabase network error:',
                        error.message
                    );

                    console.error(
                        'Network error code:',
                        error.cause?.code
                    );

                    console.error(
                        'Network error details:',
                        error.cause?.message
                    );

                    throw error;
                }
            }
        }
    }
);

module.exports = supabase;