const express = require('express');
const multer = require('multer');
const Product = require('../models/Product');
const UploadedImage = require('../models/UploadedImage');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Store uploaded images in memory so we can persist them in MongoDB
// (works on ephemeral free servers like Render, Railway & Vercel without losing files!)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4 MB max per image
});

// @route   GET /api/products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({}).sort({ legacyId: 1, createdAt: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/products/image/:imgId (Serve MongoDB-persisted uploaded image publicly)
router.get('/image/:imgId', async (req, res) => {
  try {
    const img = await UploadedImage.findById(req.params.imgId);
    if (!img || img.filename.startsWith('receipt-')) {
      return res.status(404).send('Image not found');
    }
    res.set('Content-Type', img.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(img.data);
  } catch (error) {
    res.status(404).send('Image not found');
  }
});

// @route   GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    let product = null;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(req.params.id);
    } else if (!isNaN(req.params.id)) {
      product = await Product.findOne({ legacyId: Number(req.params.id) });
    }
    if (!product) {
      return res.status(404).json({ message: 'Fragrance not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/products/upload (Admin image upload -> saved permanently in MongoDB)
router.post('/upload', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    const savedImg = await UploadedImage.create({
      filename: req.file.originalname || `perfume-${Date.now()}.jpg`,
      contentType: req.file.mimetype || 'image/jpeg',
      data: req.file.buffer,
    });
    res.json({ imageUrl: `/api/products/image/${savedImg._id}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/products (Admin create)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, badge, category, family, price, oldPrice, stock, image, desc, notes, isFeatured, customFilters } =
      req.body;
    const product = await Product.create({
      name,
      badge: badge || 'Signature',
      category: Array.isArray(category) ? category : [category || 'womens'],
      family: family || 'floral',
      price: Number(price),
      oldPrice: Number(oldPrice) || Math.round(Number(price) * 1.2),
      stock: Number(stock) || 20,
      image: image || '/images/hero_perfume_burgundy.jpg',
      gallery: [image || '/images/hero_perfume_burgundy.jpg'],
      desc,
      notes: notes || {
        top: 'Italian Bergamot & Pink Peppercorn',
        heart: 'Turkish Damask Rose & Jasmine',
        base: 'Madagascar Bourbon Vanilla & Amber',
      },
      isFeatured: Boolean(isFeatured),
      customFilters: customFilters && typeof customFilters === 'object' ? customFilters : {},
      rating: 5.0,
      numReviews: 1,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   PUT /api/products/:id (Admin update)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const fields = [
      'name',
      'badge',
      'category',
      'family',
      'price',
      'oldPrice',
      'stock',
      'image',
      'desc',
      'notes',
      'isFeatured',
      'customFilters',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });
    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   DELETE /api/products/:id (Admin delete)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await product.deleteOne();
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/products/:id/reviews (User add review)
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    };
    product.reviews.push(review);
    const totalReviews = product.reviews.length;
    const avg = product.reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews;
    product.numReviews = Math.max(product.numReviews, totalReviews);
    product.rating = Number(avg.toFixed(1));

    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
