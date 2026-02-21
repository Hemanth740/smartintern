const express = require('express');
const router = express.Router();
const {
  getReviews,
  getReview,
  createReview,
  updateReview,
  deleteReview,
  respondToReview,
  getMyReviews
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('admin', 'restaurant_owner'), getReviews)
  .post(protect, authorize('customer'), createReview);

router.get('/my-reviews', protect, authorize('customer'), getMyReviews);

router.route('/:id')
  .get(getReview)
  .put(protect, authorize('customer', 'admin'), updateReview)
  .delete(protect, authorize('customer', 'admin'), deleteReview);

router.post('/:id/respond', protect, authorize('restaurant_owner'), respondToReview);

module.exports = router;
