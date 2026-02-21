const express = require('express');
const router = express.Router();
const {
  getRestaurants,
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  getRestaurantMenu
} = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getRestaurants)
  .post(protect, authorize('admin', 'restaurant_owner'), createRestaurant);

router.route('/:id')
  .get(getRestaurant)
  .put(protect, authorize('admin', 'restaurant_owner'), updateRestaurant)
  .delete(protect, authorize('admin', 'restaurant_owner'), deleteRestaurant);

router.get('/:id/menu', getRestaurantMenu);

module.exports = router;
