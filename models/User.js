const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // Identificador de usuario de tu app (puede venir de Auth provider)
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    default: null
  },
  email: {
    type: String,
    default: null,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    default: null
  },
  stripeCustomerId: {
    type: String,
    default: null
  }
}, { timestamps: true });

// Normalizar salida JSON
userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  }
});

module.exports = mongoose.model('User', userSchema);
