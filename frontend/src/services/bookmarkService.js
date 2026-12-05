import api from './api';

export const getBookmarks = async (signal) => {

    const response = await api.get(
        '/bookmarks',
        { signal }
    );

    return response.data;
};

export const createBookmark = async (scholarshipId) => {

    const response = await api.post(
        '/bookmarks',
        {
            scholarship_id: scholarshipId
        }
    );

    return response.data;
};

export const updateBookmark = async (id, updates) => {

    const response = await api.patch(
        `/bookmarks/${id}`,
        updates
    );

    return response.data;
};

export const deleteBookmark = async (id) => {

    const response = await api.delete(
        `/bookmarks/${id}`
    );

    return response.data;
};