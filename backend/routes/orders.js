const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  getMyOrders,
  getRestaurantOrders,
  cancelOrder
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(protect, authorize('admin'), getOrders)
  .post(protect, authorize('customer'), createOrder);

router.get('/my-orders', protect, authorize('customer'), getMyOrders);
router.get('/restaurant-orders', protect, authorize('restaurant_owner'), getRestaurantOrders);

router.route('/:id')
  .get(protect, getOrder)
  .put(protect, updateOrderStatus);

router.put('/:id/cancel', protect, authorize('customer'), cancelOrder);

module.exports = router;
