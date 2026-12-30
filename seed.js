require('dotenv').config();
const mongoose = require('mongoose');
const Food = require('./models/Food');
const Coupon = require('./models/Coupon');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp';

const SEED_COUPONS = [
  { code: 'FOOD50', title: '50% OFF up to ₹150', type: 'percent', value: 50, maxDiscount: 150, minOrder: 149 },
  { code: 'SAVE20', title: '20% OFF on every order', type: 'percent', value: 20, maxDiscount: 200, minOrder: 0 },
  { code: 'FLAT100', title: 'Flat ₹100 OFF on ₹399+', type: 'flat', value: 100, maxDiscount: 100, minOrder: 399 },
  { code: 'FREEDEL', title: 'Free Delivery (₹40 OFF)', type: 'delivery', value: 40, maxDiscount: 40, minOrder: 0 },
];

const SEED_FOODS = [
  {
    name: 'Margherita Pizza',
    category: 'pizza',
    price: 299,
    rating: 4.8,
    time: '25 min',
    isVeg: true,
    calories: '265 kcal',
    description: 'Classic tomato sauce, fresh mozzarella, and basil leaves on crispy crust.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
  },
  {
    name: 'Crispy Chicken Burger',
    category: 'burger',
    price: 199,
    rating: 4.6,
    time: '20 min',
    isVeg: false,
    calories: '420 kcal',
    description: 'Juicy crispy chicken patty with lettuce, cheddar cheese, and spicy mayo.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
  },
  {
    name: 'Hyderabadi Dum Biryani',
    category: 'biryani',
    price: 349,
    rating: 4.9,
    time: '35 min',
    isVeg: false,
    calories: '510 kcal',
    description: 'Fragrant basmati rice slow-cooked with aromatic spices and tender chicken.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
  },
  {
    name: 'Masala Dosa',
    category: 'south_indian',
    price: 159,
    rating: 4.8,
    time: '20 min',
    isVeg: true,
    calories: '290 kcal',
    description: 'Crispy rice crepe stuffed with spiced potato masala, sambar & chutney.',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&q=80',
  },
  {
    name: 'Chocolate Lava Cake',
    category: 'dessert',
    price: 149,
    rating: 4.9,
    time: '15 min',
    isVeg: true,
    calories: '310 kcal',
    description: 'Warm chocolate cake with a gooey molten dark chocolate center.',
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=600&q=80',
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  await Food.deleteMany({});
  await Coupon.deleteMany({});
  await Food.insertMany(SEED_FOODS);
  await Coupon.insertMany(SEED_COUPONS);
  console.log('Seeded foods and coupons into MongoDB');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
