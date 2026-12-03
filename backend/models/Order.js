const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      email: { type: String, default: '' },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      notes: { type: String, default: '' },
    },
    paymentMethod: {
      type: String,
      enum: ['Cash on Delivery', 'Instapay', 'Vodafone Cash'],
      default: 'Cash on Delivery',
    },
    paymentSenderPhone: { type: String, default: '' },
    subtotal: { type: Number, required: true },
    shippingCost: { type: Number, required: true, default: 0 },
    totalAmount: { type: Number, required: true },
    receiptUrl: { type: String, default: '' },
    paymentStatus: {
      type: String,
      enum: ['Not Required', 'Awaiting Payment', 'Submitted', 'Paid', 'Rejected'],
      default: 'Not Required',
    },
    status: {
      type: String,
      enum: ['Pending Payment', 'Pending', 'Confirmed', 'Handcrafted', 'In Transit', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
