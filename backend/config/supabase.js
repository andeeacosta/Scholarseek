const { createClient } = require('@supabase/supabase-js');

require('dotenv').config({
    path: require('node:path').join(__dirname, '../.env'),
    quiet: true
});

const { url: supabaseUrl, key: supabaseKey } =
    require('../services/supabaseConfig')(process.env);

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
