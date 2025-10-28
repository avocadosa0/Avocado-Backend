const mongoose = require('mongoose');

const paymentMethodSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['card', 'cash', 'digital'],
    required: true
  },
  cardDetails: {
    lastFour: { type: String, default: null },
    brand: { type: String, default: null },
    expiryMonth: { type: Number, default: null },
    expiryYear: { type: Number, default: null }
  },
  // Campos legacy para compatibilidad con datos existentes
  cardNumber: { type: String, default: null },
  cardHolderName: { type: String, default: null },
  expiryMonth: { type: Number, default: null },
  expiryYear: { type: Number, default: null },
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  stripePaymentMethodId: {
    type: String,
    default: null
  },
  digitalType: {
    type: String,
    default: null
  },
  digitalAccount: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Normalizar salida JSON (id en lugar de _id)
paymentMethodSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    // Asegurar estructura cardDetails consistente y compatibilidad con campos legacy
    if (!ret.cardDetails || (!ret.cardDetails.lastFour && (ret.cardNumber || ret.expiryMonth || ret.expiryYear))) {
      let lastFour = null;
      if (ret.cardNumber && typeof ret.cardNumber === 'string') {
        const match = ret.cardNumber.match(/(\d{4})$/);
        lastFour = match ? match[1] : null;
      }
      ret.cardDetails = {
        lastFour: ret.cardDetails?.lastFour || lastFour,
        brand: ret.cardDetails?.brand || null,
        expiryMonth: ret.cardDetails?.expiryMonth || ret.expiryMonth || null,
        expiryYear: ret.cardDetails?.expiryYear || ret.expiryYear || null
      };
    }
    // Ocultar campos legacy en respuesta
    delete ret.cardNumber;
    delete ret.cardHolderName;
    delete ret.expiryMonth;
    delete ret.expiryYear;
    return ret;
  }
});

// Índices
paymentMethodSchema.index({ userId: 1, isActive: 1 });
paymentMethodSchema.index({ userId: 1, isDefault: 1 });

module.exports = mongoose.model('PaymentMethod', paymentMethodSchema);
