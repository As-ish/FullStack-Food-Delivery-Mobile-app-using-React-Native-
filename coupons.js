const express = require('express');
const Coupon = require('../models/Coupon');

const router = express.Router();

// GET /api/coupons
router.get('/', async (_req, res) => {
  try {
    const coupons = await Coupon.find({ isActive: true });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch coupons', error: err.message });
  }
});

// POST /api/coupons/apply
router.post('/apply', async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({
      code: (code || '').trim().toUpperCase(),
      isActive: true,
    });
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid coupon code' });
    }
    if (subtotal < coupon.minOrder) {
      return res.status(400).json({
        message: `Minimum order ₹${coupon.minOrder} required for ${coupon.code}`,
      });
    }
    let discount = 0;
    if (coupon.type === 'delivery') {
      discount = 40;
    } else if (coupon.type === 'flat') {
      discount = Math.min(coupon.value, subtotal);
    } else {
      discount = Math.min(
        Math.round((subtotal * coupon.value) / 100),
        coupon.maxDiscount,
      );
    }
    res.json({ coupon, discount });
  } catch (err) {
    res.status(500).json({ message: 'Failed to apply coupon', error: err.message });
  }
});

module.exports = router;
