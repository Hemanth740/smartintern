const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect, authorize } = require('../middleware/auth');

router.post('/restaurant/:id', protect, authorize('admin', 'restaurant_owner'), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const Restaurant = require('../models/Restaurant');
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const imageType = req.query.type || 'image';
    if (imageType === 'building') {
      restaurant.buildingImage = `/uploads/${req.file.filename}`;
    } else {
      restaurant.image = `/uploads/${req.file.filename}`;
    }
    await restaurant.save();

    res.json({ success: true, data: { 
      [imageType === 'building' ? 'buildingImage' : 'image']: imageType === 'building' ? restaurant.buildingImage : restaurant.image 
    }});
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/menu-item/:id', protect, authorize('admin', 'restaurant_owner'), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const MenuItem = require('../models/MenuItem');
    const menuItem = await MenuItem.findById(req.params.id);

    if (!menuItem) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    const Restaurant = require('../models/Restaurant');
    const restaurant = await Restaurant.findOne({ owner: req.user.id });

    if (!restaurant || menuItem.restaurant.toString() !== restaurant._id.toString()) {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
    }

    menuItem.image = `/uploads/${req.file.filename}`;
    await menuItem.save();

    res.json({ success: true, data: { image: menuItem.image } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
