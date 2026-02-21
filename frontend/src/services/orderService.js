import api from './api';

export const orderService = {
  getMyOrders: () => api.get('/orders/my-orders'),
  getRestaurantOrders: () => api.get('/orders/restaurant-orders'),
  getOne: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.put(`/orders/${id}`, { status }),
  cancel: (id) => api.put(`/orders/${id}/cancel`, {})
};
