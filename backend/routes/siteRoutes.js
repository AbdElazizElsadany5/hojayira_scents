const express = require('express');
const StoreSetting = require('../models/StoreSetting');
const { mergePublicSiteConfig } = require('../config/defaultSiteConfig');

const router = express.Router();

// @route   GET /api/site (Public CMS settings: siteInfo, homeMedia, collections, filters, careContent, translations)
router.get('/', async (req, res) => {
  try {
    const setting = await StoreSetting.findOne({ key: 'main' });
    res.json(mergePublicSiteConfig(setting));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
