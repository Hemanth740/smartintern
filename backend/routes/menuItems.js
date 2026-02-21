const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability
} = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getMenuItems)
  .post(protect, authorize('restaurant_owner', 'admin'), createMenuItem);

router.route('/:id')
  .get(getMenuItem)
  .put(protect, authorize('restaurant_owner', 'admin'), updateMenuItem)
  .delete(protect, authorize('restaurant_owner', 'admin'), deleteMenuItem);

router.put('/:id/toggle-availability', protect, authorize('restaurant_owner', 'admin'), toggleAvailability);

module.exports = router;
