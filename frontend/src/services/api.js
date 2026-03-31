import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Add a request interceptor to add the JWT token to headers
api.interceptors.request.use(
    (config) => {
        const userInfo = localStorage.getItem('userInfo')
            ? JSON.parse(localStorage.getItem('userInfo'))
            : null;

        if (userInfo && userInfo.token) {
            config.headers.Authorization = `Bearer ${userInfo.token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to update token if it's refreshed
api.interceptors.response.use(
    (response) => {
        // If response contains a new token (e.g., from profile update), update it
        if (response.data && response.data.token) {
            const userInfo = localStorage.getItem('userInfo')
                ? JSON.parse(localStorage.getItem('userInfo'))
                : {};
            const updatedUserInfo = { ...userInfo, ...response.data };
            localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
        }
        return response;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
