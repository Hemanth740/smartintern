import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const uploadImage = async (restaurantId, file, type = 'image') => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await axios.post(`${API_URL}/api/upload/restaurant/${restaurantId}?type=${type}`, formData, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const uploadMenuItemImage = async (menuItemId, file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await axios.post(`${API_URL}/api/upload/menu-item/${menuItemId}`, formData, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export default api;
