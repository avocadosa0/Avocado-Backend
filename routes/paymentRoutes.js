const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// ✅ Métodos de pago del usuario
router.get('/:userId/methods', paymentController.getUserPaymentMethods);
router.post('/:userId/methods', paymentController.addPaymentMethod);
router.put('/:userId/methods/:paymentMethodId', paymentController.updatePaymentMethod);
router.delete('/:userId/methods/:paymentMethodId', paymentController.deletePaymentMethod);
router.put('/:userId/methods/:paymentMethodId/default', paymentController.setDefaultPaymentMethod);

// ✅ Intenciones de pago (Stripe)
router.post('/create-payment-intent', paymentController.createPaymentIntent);
router.post('/confirm-payment/:paymentIntentId', paymentController.confirmPayment);

// ✅ Historial de pagos
router.get('/:userId/history', paymentController.getPaymentHistory);

// ✅ Setup intents (guardar métodos de pago sin cobrar)
router.post('/:userId/create-setup-intent', paymentController.createSetupIntent);
router.post('/:userId/confirm-setup-intent', paymentController.confirmSetupIntent);

module.exports = router;
