const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  restaurantId: {
    type: String,
    required: true
  },
  items: [{
    itemId: String,
    name: String,
    price: Number,
    quantity: Number
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled', 'paid', 'failed'],
    default: 'pending'
  },
  paymentIntentId: {
    type: String,
    default: null
  },
  deliveryAddress: {
    name: String,
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    instructions: String
  },
  estimatedDeliveryTime: {
    type: Number,
    default: 30
  }
}, {
  timestamps: true
});

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ paymentIntentId: 1 });

module.exports = mongoose.model('Order', orderSchema);
