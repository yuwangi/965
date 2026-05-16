import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Response interceptor for error handling (Toast)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.error || '网络错误，请稍后再试';
        // In a real app, we'd trigger a toast here
        console.error('API Error:', message);
        return Promise.reject(error);
    }
);

export default api;
