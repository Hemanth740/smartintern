import api from './api';

export const reviewService = {
  getMyReviews: () => api.get('/reviews/my-reviews'),
  getRestaurantReviews: (restaurantId) => api.get('/reviews', { params: { restaurantId } }),
  create: (data) => api.post('/reviews', data),
  respond: (id, comment) => api.post(`/reviews/${id}/respond`, { comment })
};
