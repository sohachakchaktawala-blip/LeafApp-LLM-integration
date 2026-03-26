import axios from 'axios';

// Detect if we're running locally. For Vite/React apps we can point to localhost
// since the browser runs on the same machine as the backend.
const api = axios.create({
    baseURL: 'http://localhost:8000', // Backend URL
});

// Add a request interceptor to include the Token in headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
