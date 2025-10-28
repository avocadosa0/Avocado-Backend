const express = require('express');
const router = express.Router();

// Webhook básico de Stripe
router.post('/stripe', (req, res) => {
  console.log('Webhook de Stripe recibido');
  // Aquí procesarías el webhook
  res.status(200).json({ received: true });
});

// Webhook para otros servicios si es necesario
router.post('/paypal', (req, res) => {
  console.log('Webhook de PayPal recibido');
  res.status(200).json({ received: true });
});

module.exports = router;