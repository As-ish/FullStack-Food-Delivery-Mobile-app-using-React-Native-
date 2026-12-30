const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    items: [
      {
        foodId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    location: { type: String, required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 40 },
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: null },
    total: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'confirmed',
    },
    deliveryPartner: {
      name: { type: String, default: 'Rahul Sharma' },
      rating: { type: Number, default: 4.9 },
      vehicle: { type: String, default: 'MH-01-AB-2045' },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Order', orderSchema);
