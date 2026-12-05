import api from './api';

// Get personalized scholarship recommendations

export const getMatches = async (signal) => {

    const response = await api.get(
        '/matches',
        { signal }
    );

    return response.data;
};


// Get matching results for one scholarship

export const getSingleMatch = async (id, signal) => {

    const response = await api.get(
        `/matches/${id}`,
        { signal }
    );

    return response.data.match;
};