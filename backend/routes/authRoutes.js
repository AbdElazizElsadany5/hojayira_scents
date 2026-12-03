const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  city: user.city,
  role: user.role,
  avatar: user.avatar || '',
  authProvider: user.authProvider || 'local',
  wishlist: user.wishlist || [],
  createdAt: user.createdAt,
});

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address, city } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      address: address || '',
      city: city || 'Cairo',
      role: 'user',
      authProvider: 'local',
    });
    res.status(201).json({
      ...formatUserResponse(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (user && (await user.matchPassword(password))) {
      return res.json({
        ...formatUserResponse(user),
        token: generateToken(user._id),
      });
    }
    res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/google
router.post('/google', async (req, res) => {
  try {
    const { credential, accessToken } = req.body;
    let googleProfile = null;

    if (credential) {
      const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
      if (!resp.ok) {
        return res.status(401).json({ message: 'Invalid Google ID token' });
      }
      const data = await resp.json();
      if (process.env.GOOGLE_CLIENT_ID && data.aud !== process.env.GOOGLE_CLIENT_ID) {
        return res.status(401).json({ message: 'Google token audience mismatch' });
      }
      googleProfile = {
        email: data.email,
        name: data.name || data.email?.split('@')[0],
        googleId: data.sub,
        avatar: data.picture || '',
      };
    } else if (accessToken) {
      const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!resp.ok) {
        return res.status(401).json({ message: 'Invalid Google access token' });
      }
      const data = await resp.json();
      googleProfile = {
        email: data.email,
        name: data.name || data.email?.split('@')[0],
        googleId: data.sub,
        avatar: data.picture || '',
      };
    } else {
      return res.status(400).json({ message: 'Google credential or accessToken is required' });
    }

    if (!googleProfile?.email) {
      return res.status(400).json({ message: 'Could not extract email from Google account' });
    }

    let user = await User.findOne({ email: googleProfile.email.toLowerCase() });
    if (!user) {
      user = await User.create({
        name: googleProfile.name,
        email: googleProfile.email.toLowerCase(),
        googleId: googleProfile.googleId,
        avatar: googleProfile.avatar,
        authProvider: 'google',
        role: 'user',
      });
    } else {
      if (!user.googleId) user.googleId = googleProfile.googleId;
      if (googleProfile.avatar && user.avatar !== googleProfile.avatar) user.avatar = googleProfile.avatar;
      await user.save();
    }

    res.json({
      ...formatUserResponse(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/auth/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(formatUserResponse(user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = req.body.name || user.name;
    user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
    user.address = req.body.address !== undefined ? req.body.address : user.address;
    user.city = req.body.city !== undefined ? req.body.city : user.city;
    if (req.body.password && req.body.password.length >= 6) {
      user.password = req.body.password;
    }

    const updated = await user.save();
    res.json({
      ...formatUserResponse(updated),
      token: generateToken(updated._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/wishlist/:productId
router.post('/wishlist/:productId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const prodId = req.params.productId;
    const idx = user.wishlist.findIndex((id) => id.toString() === prodId);
    if (idx >= 0) {
      user.wishlist.splice(idx, 1);
    } else {
      user.wishlist.push(prodId);
    }
    await user.save();
    const populated = await User.findById(req.user._id).populate('wishlist');
    res.json({ wishlist: populated.wishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
