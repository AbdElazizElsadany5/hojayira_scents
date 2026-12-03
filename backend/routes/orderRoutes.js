const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const StoreSetting = require('../models/StoreSetting');
const UploadedImage = require('../models/UploadedImage');
const multer = require('multer');
const { protect, adminOnly } = require('../middleware/auth');
const { notifyNewOrder, notifyOrderStatusChange } = require('../services/telegramService');
const { mergePublicSiteConfig } = require('../config/defaultSiteConfig');

const router = express.Router();
const receiptUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)) });

router.post('/receipt-upload', protect, receiptUpload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Upload a JPG, PNG, or WebP receipt image (max 4 MB).' });
    const saved = await UploadedImage.create({ filename: `receipt-${Date.now()}`, contentType: req.file.mimetype, data: req.file.buffer });
    res.json({ receiptUrl: `/api/orders/receipt/${saved._id}` });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/receipt/:imageId', protect, adminOnly, async (req, res) => {
  try {
    const img = await UploadedImage.findById(req.params.imageId);
    if (!img || !img.filename.startsWith('receipt-')) return res.status(404).send('Receipt not found');
    res.set('Content-Type', img.contentType);
    res.set('Cache-Control', 'private, no-store');
    res.send(img.data);
  } catch { res.status(404).send('Receipt not found'); }
});

// @route   POST /api/orders (Authenticated users only)
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, paymentSenderPhone, receiptUrl } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street || !shippingAddress.city) {
      return res.status(400).json({ message: 'Please complete all required shipping details' });
    }
    const method = paymentMethod || 'Cash on Delivery';
    if (!['Cash on Delivery', 'Instapay', 'Vodafone Cash'].includes(method)) return res.status(400).json({ message: 'Choose a supported payment method.' });
    if (method !== 'Cash on Delivery') {
      const senderPhone = String(paymentSenderPhone || '').trim();
      const digitCount = senderPhone.replace(/[^\d]/g, '').length;
      if (!/^[+\d\s()-]+$/.test(senderPhone) || digitCount < 8 || digitCount > 15) {
        return res.status(400).json({ message: 'Enter a valid phone number for the account you transferred from.' });
      }
      const receiptId = /^\/api\/orders\/receipt\/([a-f0-9]{24})$/i.exec(receiptUrl || '')?.[1];
      const receipt = receiptId ? await UploadedImage.findOne({ _id: receiptId, filename: /^receipt-/ }) : null;
      if (!receipt) return res.status(400).json({ message: 'Upload your transfer receipt before placing the order.' });
    }

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const dbProd = await Product.findById(item.product || item._id);
      if (!dbProd) {
        return res.status(404).json({ message: `Product not found: ${item.name}` });
      }
      const qty = Math.max(1, Number(item.qty) || 1);
      if (dbProd.stock < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${dbProd.name} (Available: ${dbProd.stock})` });
      }
      dbProd.stock -= qty;
      await dbProd.save();

      verifiedItems.push({
        product: dbProd._id,
        name: dbProd.name,
        image: dbProd.image,
        price: dbProd.price,
        qty,
      });
      subtotal += dbProd.price * qty;
    }

    const settingDoc = await StoreSetting.findOne({ key: 'main' });
    const { siteInfo } = mergePublicSiteConfig(settingDoc);
    const freeThreshold = Number(siteInfo.freeShippingThreshold ?? 2000);
    const standardShippingFee = Number(siteInfo.shippingFee ?? 90);
    const shippingCost = subtotal >= freeThreshold ? 0 : standardShippingFee;
    const totalAmount = subtotal + shippingCost;
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `HOJ-${randomCode}`;

    const order = await Order.create({
      orderNumber,
      user: req.user ? req.user._id : undefined,
      items: verifiedItems,
      shippingAddress,
      paymentMethod: method,
      paymentSenderPhone: method === 'Cash on Delivery' ? '' : String(paymentSenderPhone).trim(),
      receiptUrl: method === 'Cash on Delivery' ? '' : receiptUrl,
      paymentStatus: method === 'Cash on Delivery' ? 'Not Required' : 'Submitted',
      subtotal,
      shippingCost,
      totalAmount,
      status: method === 'Cash on Delivery' ? 'Confirmed' : 'Pending Payment',
    });

    // Send Telegram notification asynchronously (non-blocking)
    notifyNewOrder(order).catch((e) => console.error('Telegram order alert failed:', e.message));

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders/myorders
router.get('/myorders', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders/track/:orderNumber
router.get('/track/:orderNumber', async (req, res) => {
  try {
    const query = req.params.orderNumber.trim().toUpperCase();
    const order = await Order.findOne({
      $or: [
        { orderNumber: query },
        { orderNumber: `HOJ-${query}` },
        { 'shippingAddress.phone': req.params.orderNumber.trim() },
      ],
    }).sort({ createdAt: -1 });

    if (!order) {
      return res.status(404).json({ message: 'No order found matching that Order ID or Phone number' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/orders (Admin all orders)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id/payment-status', protect, adminOnly, async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    if (!['Submitted', 'Paid', 'Rejected'].includes(paymentStatus)) return res.status(400).json({ message: 'Invalid payment status.' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const previousStatus = order.status;
    order.paymentStatus = paymentStatus;
    if (paymentStatus === 'Paid' && order.status === 'Pending Payment') order.status = 'Confirmed';
    if (paymentStatus === 'Rejected') order.status = 'Pending Payment';
    const updated = await order.save();
    if (previousStatus !== updated.status) notifyOrderStatusChange(updated, previousStatus).catch((e) => console.error('Telegram status alert failed:', e.message));
    res.json(updated);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

// @route   PUT /api/orders/:id/status (Admin update status)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const prevStatus = order.status;
    order.status = req.body.status || order.status;
    const updated = await order.save();

    if (prevStatus !== updated.status) {
      notifyOrderStatusChange(updated, prevStatus).catch((e) =>
        console.error('Telegram status alert failed:', e.message)
      );
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
