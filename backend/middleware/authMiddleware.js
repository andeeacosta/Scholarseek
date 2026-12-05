const supabase = require('../config/supabase');

const authenticateUser = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization ||
            !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const token = authorization.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token is missing'
            });
        }

        // Verify Supabase access token
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser(token);

        if (authError) {

            console.error('Supabase Auth error:', {
                message: authError.message,
                status: authError.status,
                name: authError.name
            });

            if (/unregistered api key|invalid api key/i.test(authError.message)) {
                return res.status(503).json({
                    success: false,
                    message: 'Authentication service is not configured correctly'
                });
            }

            if (
                authError.name === 'AuthRetryableFetchError' ||
                /fetch failed|network|timeout/i.test(
                    authError.message
                ) ||
                authError.status >= 500
            ) {
                return res.status(503).json({
                    success: false,
                    message: 'Unable to connect to Supabase'
                });
            }

            return res.status(401).json({
                success: false,
                message: 'Invalid or expired session'
            });
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User session not found'
            });
        }

        if (!user.email_confirmed_at) {
            return res.status(403).json({
                success: false,
                message: 'Please verify your email'
            });
        }

        // Get account profile
        const {
            data: profile,
            error: profileError
        } = await supabase
            .from('profiles')
            .select(`
                id,
                full_name,
                role,
                status,
                avatar_url
            `)
            .eq('id', user.id)
            .maybeSingle();

        if (profileError) {
            console.error(
                'Profile error:',
                profileError.message
            );

            return res.status(503).json({
                success: false,
                message: 'Unable to retrieve account profile'
            });
        }

        if (!profile) {
            return res.status(403).json({
                success: false,
                message: 'Account profile not found'
            });
        }

        if (profile.status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'Your account is inactive'
            });
        }

        req.user = {
            id: user.id,
            email: user.email,
            full_name: profile.full_name,
            role: profile.role,
            status: profile.status,
            avatar_url: profile.avatar_url
        };

        next();

    } catch (error) {

        console.error('Authentication error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Authentication service unavailable'
        });
    }
};

module.exports = authenticateUser;
