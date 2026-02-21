import api from './api';

export const menuService = {
  getAll: (params) => api.get('/menu-items', { params }),
  getOne: (id) => api.get(`/menu-items/${id}`),
  create: (restaurantId, data) => api.post('/menu-items', { ...data, restaurantId }),
  update: (id, data) => api.put(`/menu-items/${id}`, data),
  delete: (id) => api.delete(`/menu-items/${id}`),
  toggleAvailability: (id) => api.put(`/menu-items/${id}/toggle-availability`)
};
