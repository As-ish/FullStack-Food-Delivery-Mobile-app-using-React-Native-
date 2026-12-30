const express = require('express');
const Food = require('../models/Food');

const router = express.Router();

// GET /api/foods?category=pizza&search=margherita
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    const foods = await Food.find(filter).sort({ createdAt: 1 });
    res.json(foods);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch foods', error: err.message });
  }
});

// POST /api/foods
router.post('/', async (req, res) => {
  try {
    const food = await Food.create(req.body);
    res.status(201).json(food);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create food item', error: err.message });
  }
});

module.exports = router;
