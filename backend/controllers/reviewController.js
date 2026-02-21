const Review = require('../models/Review');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');

exports.getReviews = async (req, res) => {
  try {
    const { restaurantId, rating } = req.query;
    const query = { isActive: true };

    if (restaurantId) query.restaurant = restaurantId;
    if (rating) query.rating = rating;

    if (req.user && req.user.role === 'restaurant_owner') {
      const restaurant = await Restaurant.findOne({ owner: req.user.id });
      if (restaurant) {
        query.restaurant = restaurant._id;
      }
    }

    const reviews = await Review.find(query)
      .populate('customer', 'name')
      .populate('restaurant', 'name')
      .populate('order', 'items')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('restaurant', 'name')
      .populate('order', 'items total');

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createReview = async (req, res) => {
  try {
    const { restaurantId, orderId, rating, comment, foodRating, deliveryRating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const existingReview = await Review.findOne({
      customer: req.user.id,
      restaurant: restaurantId
    });

    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this restaurant' });
    }

    if (orderId) {
      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      if (order.customer.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      if (order.status !== 'delivered') {
        return res.status(400).json({ success: false, message: 'Can only review delivered orders' });
      }
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const review = await Review.create({
      customer: req.user.id,
      restaurant: restaurantId,
      order: orderId,
      rating,
      comment,
      foodRating,
      deliveryRating
    });

    const populatedReview = await Review.findById(review._id)
      .populate('customer', 'name')
      .populate('restaurant', 'name');

    res.status(201).json({ success: true, data: populatedReview });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateReview = async (req, res) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.customer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('customer', 'name')
      .populate('restaurant', 'name');

    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.customer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await review.deleteOne();

    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.respondToReview = async (req, res) => {
  try {
    const { comment } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    const restaurant = await Restaurant.findOne({ owner: req.user.id });

    if (!restaurant || review.restaurant.toString() !== restaurant._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    review.response = {
      comment,
      respondedAt: Date.now()
    };

    await review.save();

    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ customer: req.user.id })
      .populate('restaurant', 'name image')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
