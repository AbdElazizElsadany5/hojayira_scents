const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, default: 'Fragrance Concierge Inquiry' },
    message: { type: String, required: true },
    status: { type: String, enum: ['New', 'Reviewed'], default: 'New' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
