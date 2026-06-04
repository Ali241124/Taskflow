import axios from 'axios';

const api = axios.create({
  // In production: use the deployed backend URL (set in .env.production)
  // In development: use Vite's proxy (/api → localhost:5000)
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
