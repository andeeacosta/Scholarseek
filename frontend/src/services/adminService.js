import api from './api';

export const getDashboard = async (signal) => {

    const response = await api.get(
        '/admin/dashboard',
        {
            signal
        }
    );

    return response.data;
};

export const getScholarships = async () =>
    (await api.get('/admin/scholarships')).data;

export const getScholarship = async (id) =>
    (await api.get(`/admin/scholarships/${id}`)).data;

export const createScholarship = async (data) =>
    (await api.post('/admin/scholarships', data)).data;

export const updateScholarship = async (id, data) =>
    (await api.put(
        `/admin/scholarships/${id}`, data
    )).data;

export const deleteScholarship = async (id) =>
    (await api.delete(
        `/admin/scholarships/${id}`
    )).data;

export const getUsers = async () =>
    (await api.get('/admin/users')).data;

export const updateUserStatus = async (id, status) =>
    (await api.patch(
        `/admin/users/${id}/status`,
        { status }
    )).data;