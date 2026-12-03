const express = require('express');
const jwt = require('jsonwebtoken');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const ContactMessage = require('../models/ContactMessage');
const StoreSetting = require('../models/StoreSetting');
const { protect, adminOnly } = require('../middleware/auth');
const { sendTelegramMessage } = require('../services/telegramService');
const { mergePublicSiteConfig } = require('../config/defaultSiteConfig');

const router = express.Router();

// @route   GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [orders, productCount, userCount, unreadMessages] = await Promise.all([
      Order.find({}).sort({ createdAt: -1 }),
      Product.countDocuments(),
      User.countDocuments({ role: 'user' }),
      ContactMessage.countDocuments({ status: 'New' }),
    ]);

    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingOrders = orders.filter((o) => ['Pending Payment', 'Pending', 'Confirmed', 'Handcrafted'].includes(o.status)).length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const inTransitOrders = orders.filter((o) => o.status === 'In Transit').length;
    const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;

    res.json({
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      deliveredOrders,
      inTransitOrders,
      cancelledOrders,
      productCount,
      userCount,
      unreadMessages,
      recentOrders: orders.slice(0, 6),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/messages
router.get('/messages', protect, adminOnly, async (req, res) => {
  try {
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PATCH /api/admin/messages/:id
router.patch('/messages/:id', protect, adminOnly, async (req, res) => {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    msg.status = req.body.status || 'Reviewed';
    await msg.save();
    res.json(msg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/settings
router.get('/settings', protect, adminOnly, async (req, res) => {
  try {
    let setting = await StoreSetting.findOne({ key: 'main' });
    if (!setting) {
      setting = await StoreSetting.create({
        key: 'main',
        telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
        telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
      });
    }
    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/settings
router.put('/settings', protect, adminOnly, async (req, res) => {
  try {
    const {
      telegramBotToken,
      telegramChatId,
      telegramBotUsername,
      telegramAccountLabel,
      telegramEnabled,
      notifyOnNewOrder,
      notifyOnStatusChange,
      notifyOnMessage,
    } = req.body;

    const updateFields = {
      telegramEnabled: telegramEnabled !== undefined ? Boolean(telegramEnabled) : true,
      notifyOnNewOrder: notifyOnNewOrder !== undefined ? Boolean(notifyOnNewOrder) : true,
      notifyOnStatusChange: notifyOnStatusChange !== undefined ? Boolean(notifyOnStatusChange) : true,
      notifyOnMessage: notifyOnMessage !== undefined ? Boolean(notifyOnMessage) : true,
    };
    if (telegramBotToken !== undefined) updateFields.telegramBotToken = telegramBotToken.trim();
    if (telegramChatId !== undefined) updateFields.telegramChatId = telegramChatId.trim();
    if (telegramBotUsername !== undefined) updateFields.telegramBotUsername = telegramBotUsername.trim();
    if (telegramAccountLabel !== undefined) updateFields.telegramAccountLabel = telegramAccountLabel.trim();

    const setting = await StoreSetting.findOneAndUpdate({ key: 'main' }, updateFields, {
      upsert: true,
      new: true,
    });
    res.json(setting);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/settings/telegram-info (Verify bot token & return bot link)
router.post('/settings/telegram-info', protect, adminOnly, async (req, res) => {
  try {
    const token = (req.body.telegramBotToken || '').trim();
    if (!token) {
      return res.status(400).json({ message: 'Please enter your Telegram Bot Token first.' });
    }
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const tgData = await tgRes.json();
    if (!tgData.ok) {
      return res.status(400).json({ message: `Invalid Bot Token: ${tgData.description}` });
    }

    const botUsername = tgData.result.username;
    const botName = tgData.result.first_name;

    const setting = await StoreSetting.findOneAndUpdate(
      { key: 'main' },
      { telegramBotToken: token, telegramBotUsername: botUsername },
      { upsert: true, new: true }
    );

    res.json({
      botUsername,
      botName,
      startLink: `https://t.me/${botUsername}?start=hojayira_admin`,
      setting,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/settings/telegram-link (Auto-detect & link Telegram account from getUpdates)
router.post('/settings/telegram-link', protect, adminOnly, async (req, res) => {
  try {
    const existing = await StoreSetting.findOne({ key: 'main' });
    const token = (req.body.telegramBotToken || existing?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || '').trim();
    if (!token) {
      return res.status(400).json({ message: 'Please enter and verify your Bot Token first.' });
    }

    const updatesRes = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=25`);
    const updatesData = await updatesRes.json();
    if (!updatesData.ok) {
      return res.status(400).json({ message: `Telegram API Error: ${updatesData.description}` });
    }

    const updates = updatesData.result || [];
    // Find latest private chat message (or any chat)
    const msgUpdate = [...updates]
      .reverse()
      .find((u) => u.message?.chat?.id || u.my_chat_member?.chat?.id);

    if (!msgUpdate) {
      return res.status(404).json({
        message:
          'No Telegram chat detected yet. Click "Open Bot in Telegram" and press START (or send "hi" to the bot), then click Link Account again.',
      });
    }

    const chat = msgUpdate.message?.chat || msgUpdate.my_chat_member?.chat;
    const chatId = String(chat.id);
    const labelParts = [
      [chat.first_name, chat.last_name].filter(Boolean).join(' '),
      chat.username ? `@${chat.username}` : '',
    ].filter(Boolean);
    const accountLabel = labelParts.join(' · ') || `Chat ${chatId}`;

    const setting = await StoreSetting.findOneAndUpdate(
      { key: 'main' },
      {
        telegramBotToken: token,
        telegramChatId: chatId,
        telegramAccountLabel: accountLabel,
        telegramEnabled: true,
      },
      { upsert: true, new: true }
    );

    await sendTelegramMessage(
      `🔗 <b>Account Linked Successfully!</b>\nWelcome <b>${accountLabel}</b> to <b>Hojayira Scents</b>.\nYou will now receive instant alerts for new orders, dispatch updates, and client messages.`,
      { botToken: token, chatId, enabled: true }
    );

    res.json({
      message: `Linked Telegram account: ${accountLabel}`,
      chatId,
      accountLabel,
      setting,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/settings/telegram-unlink
router.post('/settings/telegram-unlink', protect, adminOnly, async (req, res) => {
  try {
    const setting = await StoreSetting.findOneAndUpdate(
      { key: 'main' },
      { telegramChatId: '', telegramAccountLabel: '' },
      { upsert: true, new: true }
    );
    res.json({ message: 'Telegram account unlinked.', setting });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/settings/test-telegram
router.post('/settings/test-telegram', protect, adminOnly, async (req, res) => {
  try {
    const { telegramBotToken, telegramChatId } = req.body;
    const result = await sendTelegramMessage(
      `✅ <b>Hojayira Scents Telegram Connected!</b>\nYour bot is live and will now alert you instantly on:\n• New Orders\n• Order Dispatch / Status Updates\n• Client Concierge Messages`,
      telegramBotToken && telegramChatId
        ? { botToken: telegramBotToken.trim(), chatId: telegramChatId.trim(), enabled: true }
        : null
    );

    if (!result.sent) {
      return res.status(400).json({
        message:
          result.reason === 'missing_credentials'
            ? 'Please link your Telegram account or enter Bot Token & Chat ID first.'
            : `Telegram API Error: ${result.reason}`,
      });
    }
    res.json({ message: 'Test message sent to your Telegram successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/credentials (Update Admin Name, Email & Password)
router.put('/credentials', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;
    const adminUser = await User.findById(req.user._id);
    if (!adminUser) return res.status(404).json({ message: 'Admin account not found' });

    if (adminUser.authProvider !== 'google') {
      if (!currentPassword || !(await adminUser.matchPassword(currentPassword))) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
    }

    if (email && email.toLowerCase().trim() !== adminUser.email) {
      const normalized = email.toLowerCase().trim();
      const taken = await User.findOne({ email: normalized, _id: { $ne: adminUser._id } });
      if (taken) {
        return res.status(400).json({ message: 'This email address is already in use by another account' });
      }
      adminUser.email = normalized;
    }

    if (name && name.trim()) {
      adminUser.name = name.trim();
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters' });
      }
      adminUser.password = newPassword;
    }

    const updated = await adminUser.save();
    const token = jwt.sign({ id: updated._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({
      message: 'Admin credentials updated successfully!',
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        address: updated.address,
        city: updated.city,
        role: updated.role,
        avatar: updated.avatar || '',
        authProvider: updated.authProvider || 'local',
        wishlist: updated.wishlist || [],
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/site (Update all editable storefront CMS data & translations)
router.put('/site', protect, adminOnly, async (req, res) => {
  try {
    const existing = await StoreSetting.findOne({ key: 'main' });
    const current = mergePublicSiteConfig(existing);
    const { siteInfo, homeMedia, homeCollections, shopFilters, careContent, translations } = req.body;

    const nextPayload = {};
    if (siteInfo !== undefined) {
      nextPayload.siteInfo = {
        ...current.siteInfo,
        ...siteInfo,
        freeShippingThreshold:
          siteInfo.freeShippingThreshold !== undefined
            ? Math.max(0, Number(siteInfo.freeShippingThreshold) || 0)
            : current.siteInfo.freeShippingThreshold,
        shippingFee:
          siteInfo.shippingFee !== undefined
            ? Math.max(0, Number(siteInfo.shippingFee) || 0)
            : current.siteInfo.shippingFee,
      };
    }
    if (homeMedia !== undefined) {
      nextPayload.homeMedia = { ...current.homeMedia, ...homeMedia };
    }
    if (Array.isArray(homeCollections)) {
      nextPayload.homeCollections = homeCollections;
    }
    if (shopFilters !== undefined) {
      nextPayload.shopFilters = {
        categories: Array.isArray(shopFilters.categories) ? shopFilters.categories : current.shopFilters.categories,
        families: Array.isArray(shopFilters.families) ? shopFilters.families : current.shopFilters.families,
        priceRanges: Array.isArray(shopFilters.priceRanges) ? shopFilters.priceRanges : current.shopFilters.priceRanges,
        customGroups: Array.isArray(shopFilters.customGroups)
          ? shopFilters.customGroups
          : current.shopFilters.customGroups,
      };
    }
    if (careContent !== undefined) {
      nextPayload.careContent = {
        ...current.careContent,
        ...careContent,
        faqItems: Array.isArray(careContent.faqItems) ? careContent.faqItems : current.careContent.faqItems,
      };
    }
    if (translations !== undefined) {
      nextPayload.translations = {
        en: { ...current.translations.en, ...(translations.en || {}) },
        ar: { ...current.translations.ar, ...(translations.ar || {}) },
      };
    }

    const updated = await StoreSetting.findOneAndUpdate({ key: 'main' }, nextPayload, {
      upsert: true,
      new: true,
    });

    res.json({
      message: 'Storefront content updated successfully!',
      site: mergePublicSiteConfig(updated),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/admin/site/reset (Reset storefront copy/settings to factory defaults without touching Telegram)
router.post('/site/reset', protect, adminOnly, async (req, res) => {
  try {
    const updated = await StoreSetting.findOneAndUpdate(
      { key: 'main' },
      {
        $unset: {
          siteInfo: '',
          homeMedia: '',
          homeCollections: '',
          shopFilters: '',
          careContent: '',
        },
        translations: { en: {}, ar: {} },
      },
      { upsert: true, new: true }
    );
    res.json({
      message: 'Storefront content reset to factory defaults!',
      site: mergePublicSiteConfig(updated),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
