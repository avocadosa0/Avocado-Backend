const mongoose = require('mongoose');

const paymentHistorySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  paymentMethodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentMethod',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'MXN'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentIntentId: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: 'Pago de aguacate'
  },
  orderId: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Índices
paymentHistorySchema.index({ userId: 1, createdAt: -1 });
paymentHistorySchema.index({ paymentIntentId: 1 });

module.exports = mongoose.model('PaymentHistory', paymentHistorySchema);
