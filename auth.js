const crypto = require('crypto');
const express = require('express');
const User = require('../models/User');

const router = express.Router();

const hashPassword = password => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
};

const parseIdentifier = body => {
  const raw = (body.identifier || body.email || body.phone || '').trim();
  const isEmail = raw.includes('@');
  const email = isEmail ? raw.toLowerCase() : (body.email || '').trim().toLowerCase();
  const phone = !isEmail ? raw.replace(/\s+/g, '') : (body.phone || '').trim().replace(/\s+/g, '');
  return { raw, isEmail, email, phone };
};

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name = '', password = '' } = req.body;
    const { raw, email, phone } = parseIdentifier(req.body);

    if (!raw && !email && !phone) {
      return res.status(400).json({ message: 'Email ID or phone number is required.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (phone && !/^\+?\d{10,15}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit phone number.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const orQuery = [];
    if (email) {
      orQuery.push({ email });
    }
    if (phone) {
      orQuery.push({ phone });
    }

    const existing = await User.findOne({ $or: orQuery });
    if (existing) {
      return res.status(409).json({ message: 'Account already exists with this email or phone number.' });
    }

    const userData = {
      name: name.trim(),
      passwordHash: hashPassword(password),
    };
    if (email) {
      userData.email = email;
    }
    if (phone) {
      userData.phone = phone;
    }

    const user = await User.create(userData);
    return res.status(201).json({
      message: 'Account created successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create account.', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { password = '' } = req.body;
    const { raw, email, phone } = parseIdentifier(req.body);

    if (!raw && !email && !phone) {
      return res.status(400).json({ message: 'Email ID or phone number is required.' });
    }
    if (!password) {
      return res.status(400).json({ message: 'Password is required.' });
    }

    const query = email ? { email } : { phone };
    const user = await User.findOne(query);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email/phone or password.' });
    }

    return res.json({
      message: 'Login successful.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed.', error: err.message });
  }
});

// GET /api/auth/profile/:id
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({ user: user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch profile.', error: err.message });
  }
});

// PUT /api/auth/profile/:id
router.put('/profile/:id', async (req, res) => {
  try {
    const { name, email, phone, gender, dob, address } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (typeof name === 'string') {
      user.name = name.trim();
    }
    if (typeof email === 'string') {
      const cleanedEmail = email.trim().toLowerCase();
      user.email = cleanedEmail || undefined;
    }
    if (typeof phone === 'string') {
      const cleanedPhone = phone.trim().replace(/\s+/g, '');
      user.phone = cleanedPhone || undefined;
    }
    if (typeof gender === 'string') {
      user.gender = gender.trim();
    }
    if (typeof dob === 'string') {
      user.dob = dob.trim();
    }
    if (address && typeof address === 'object') {
      user.address = {
        label: ['Home', 'Work', 'Other'].includes(address.label) ? address.label : 'Home',
        houseNo: (address.houseNo || '').trim(),
        street: (address.street || '').trim(),
        landmark: (address.landmark || '').trim(),
        city: (address.city || '').trim(),
        state: (address.state || '').trim(),
        pincode: (address.pincode || '').trim(),
      };
    }

    await user.save();
    return res.json({
      message: 'Profile and address updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email or phone number is already used by another account.' });
    }
    return res.status(500).json({ message: 'Failed to update profile.', error: err.message });
  }
});

module.exports = router;
