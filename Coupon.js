const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true },
    type: { type: String, enum: ['percent', 'flat', 'delivery'], required: true },
    value: { type: Number, required: true },
    maxDiscount: { type: Number, default: 0 },
    minOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Coupon', couponSchema);
