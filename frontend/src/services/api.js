import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ Response from ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(`❌ Server error: ${error.response.status}`);
    } else if (error.request) {
      console.error('❌ No response from server');
    } else {
      console.error('❌ Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const wordAPI = {
  searchWord: (word) => api.post('/api/words/search', { word }),
  getAllWords: (skip = 0, limit = 20) => api.get('/api/words/', { params: { skip, limit } }),
  getWordById: (id) => api.get(`/api/words/${id}`),
  deleteWord: (id) => api.delete(`/api/words/${id}`),
  getSearchHistory: (limit = 50) => api.get('/api/words/history/all', { params: { limit } }),
  getSuggestions: (q, limit = 5) => api.get('/api/words/suggestions', { params: { q, limit } }),
};

export default api;