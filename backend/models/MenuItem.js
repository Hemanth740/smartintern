const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    required: true,
    enum: ['appetizer', 'main_course', 'side_dish', 'dessert', 'beverage', 'breakfast', 'lunch', 'dinner', 'special', 'other']
  },
  image: {
    type: String,
    default: 'https://via.placeholder.com/200x200?text=Food+Item'
  },
  isVegetarian: {
    type: Boolean,
    default: false
  },
  isVegan: {
    type: Boolean,
    default: false
  },
  isGlutenFree: {
    type: Boolean,
    default: false
  },
  allergens: [{
    type: String,
    enum: ['dairy', 'gluten', 'nuts', 'shellfish', 'soy', 'eggs', 'fish', 'sesame']
  }],
  spices: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  preparationTime: {
    type: String,
    default: '15-20 min'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

menuItemSchema.index({ name: 'text', category: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
