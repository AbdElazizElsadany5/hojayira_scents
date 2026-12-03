import axios from 'axios';

export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_ORIGIN ? `${API_ORIGIN}/api` : '/api',
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('hojayira_user');
  if (stored) {
    try {
      const user = JSON.parse(stored);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch {
      // ignore invalid JSON
    }
  }
  return config;
});

export const resolveImageUrl = (src) => {
  if (!src) return '/images/hero_perfume_burgundy.jpg';
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  if (API_ORIGIN && (src.startsWith('/api/') || src.startsWith('/uploads/'))) {
    return `${API_ORIGIN}${src}`;
  }
  return src;
};

export const formatEGP = (amount, isAr = false) => {
  const num = Number(amount || 0).toLocaleString('en-US');
  return isAr ? `${num} ج.م` : `${num} EGP`;
};

export default api;
