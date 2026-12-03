const express = require('express');
const ContactMessage = require('../models/ContactMessage');
const Subscriber = require('../models/Subscriber');
const { notifyContactMessage } = require('../services/telegramService');

const router = express.Router();

// @route   POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Please fill in your name, email, and message' });
    }
    const created = await ContactMessage.create({ name, email, subject, message });

    notifyContactMessage(created).catch((e) => console.error('Telegram message alert failed:', e.message));

    res.status(201).json({
      message: 'Thank you! Our fragrance concierge has received your inquiry.',
      data: created,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/contact/subscribe
router.post('/subscribe', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    const existing = await Subscriber.findOne({ email });
    if (existing) {
      return res.json({ message: 'You are already subscribed to our VIP Fragrance Club.' });
    }
    await Subscriber.create({ email });
    res.status(201).json({ message: 'Welcome to the Hojayira Scents VIP Fragrance Club!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
