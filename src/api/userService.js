import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/users';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Fetch all users. Pass search string (e.g. "user_01") to filter by ID on backend.
 */
export const getUsers = (search = '') =>
  api.get('/', { params: search ? { search } : {} });

/**
 * Create a new user.
 */
export const createUser = (data) => api.post('/', data);

/**
 * Update an existing user by MongoDB _id.
 */
export const updateUser = (id, data) => api.put(`/${id}`, data);

/**
 * Delete a user by MongoDB _id.
 */
export const deleteUser = (id) => api.delete(`/${id}`);

/**
 * Update only the address field of a user.
 */
export const updateAddress = (id, address) => api.put(`/${id}/address`, { address });