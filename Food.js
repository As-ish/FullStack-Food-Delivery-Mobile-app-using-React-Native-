const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    rating: { type: Number, default: 4.5 },
    time: { type: String, default: '25 min' },
    isVeg: { type: Boolean, default: true },
    calories: { type: String, default: '300 kcal' },
    description: { type: String, default: '' },
    image: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Food', foodSchema);
