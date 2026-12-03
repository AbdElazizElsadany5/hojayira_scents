const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    legacyId: { type: Number },
    name: { type: String, required: true, trim: true },
    badge: { type: String, default: 'Signature' },
    category: { type: [String], default: ['womens'] }, // e.g., ['womens', 'sets', 'unisex']
    family: { type: String, default: 'floral' }, // 'floral' | 'sweet' | 'oriental'
    price: { type: Number, required: true },
    oldPrice: { type: Number, default: 0 },
    rating: { type: Number, default: 4.8 },
    numReviews: { type: Number, default: 0 },
    stock: { type: Number, default: 25 },
    image: { type: String, required: true },
    gallery: { type: [String], default: [] },
    desc: { type: String, required: true },
    notes: {
      top: { type: String, default: 'Italian Bergamot & Pink Peppercorn' },
      heart: { type: String, default: 'Turkish Damask Rose & Jasmine' },
      base: { type: String, default: 'Madagascar Bourbon Vanilla & Amber' },
    },
    isFeatured: { type: Boolean, default: false },
    customFilters: { type: mongoose.Schema.Types.Mixed, default: {} },
    reviews: [reviewSchema],
  },
  { timestamps: true, minimize: false }
);

module.exports = mongoose.model('Product', productSchema);
