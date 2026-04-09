import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    let msg = error.response?.data?.detail || error.message || "An unknown network error occurred.";
    if (typeof msg === 'object') msg = JSON.stringify(msg);
    alert("System Alert: " + msg);
    return Promise.reject(error);
  }
);

export default api;
