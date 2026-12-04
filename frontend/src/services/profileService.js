import api from './api';

// Retrieve student profile
export const getProfile = async () => {

    const response = await api.get('/profile');

    return response.data;
};

// Create or update profile
export const saveProfile = async (profile) => {

    const response = await api.put(
        '/profile',
        profile
    );

    return response.data;
};

// Delete student eligibility profile
export const deleteProfile = async () => {

    const response = await api.delete('/profile');

    return response.data;
};