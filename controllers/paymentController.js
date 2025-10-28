require('dotenv').config();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const PaymentMethod = require('../models/PaymentMethod');
const PaymentHistory = require('../models/PaymentHistory');

// Obtener métodos de pago de un usuario
exports.getUserPaymentMethods = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const paymentMethods = await PaymentMethod.find({ 
      userId, 
      isActive: true 
    }).sort({ isDefault: -1, createdAt: -1 });

    res.json({
      success: true,
      data: paymentMethods
    });
  } catch (error) {
    console.error('Error obteniendo métodos de pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error obteniendo métodos de pago'
    });
  }
};

// Agregar nuevo método de pago - CORREGIDO
exports.addPaymentMethod = async (req, res) => {
  try {
    console.log('📦 Datos recibidos del frontend:', JSON.stringify(req.body, null, 2));
    
    const { userId } = req.params;
    const { type, card, billing_details, isDefault } = req.body;

    // Validar datos requeridos
    if (!type) {
      return res.status(400).json({
        success: false,
        error: 'Tipo de método de pago requerido'
      });
    }

    let stripePaymentMethod;

    if (type === 'card') {
      // Validar datos de tarjeta
      if (!card || !card.number || !card.exp_month || !card.exp_year || !card.cvc) {
        console.error('❌ Datos de tarjeta incompletos:', card);
        return res.status(400).json({
          success: false,
          error: 'Datos de tarjeta incompletos. Se requieren number, exp_month, exp_year y cvc'
        });
      }

      // Crear payment method en Stripe
      stripePaymentMethod = await stripe.paymentMethods.create({
        type: 'card',
        card: {
          number: card.number.replace(/\s/g, ''), // Eliminar espacios
          exp_month: parseInt(card.exp_month),
          exp_year: parseInt(card.exp_year),
          cvc: card.cvc
        },
        billing_details: billing_details || {
          name: 'Cliente'
        }
      });

      console.log('✅ Payment Method creado en Stripe:', stripePaymentMethod.id);

    } else {
      return res.status(400).json({
        success: false,
        error: 'Solo se soportan métodos de pago tipo card por ahora'
      });
    }

    // Si es el primer método, marcarlo como predeterminado
    const existingMethods = await PaymentMethod.countDocuments({ userId, isActive: true });
    const shouldBeDefault = isDefault || existingMethods === 0;

    // Si se marca como predeterminado, desmarcar los otros
    if (shouldBeDefault) {
      await PaymentMethod.updateMany(
        { userId, isActive: true },
        { isDefault: false }
      );
    }

    // Guardar en base de datos
    const paymentMethod = new PaymentMethod({
      userId,
      type: stripePaymentMethod.type,
      cardNumber: stripePaymentMethod.card ? `****${stripePaymentMethod.card.last4}` : null,
      cardHolderName: stripePaymentMethod.billing_details?.name || null,
      expiryMonth: stripePaymentMethod.card?.exp_month || null,
      expiryYear: stripePaymentMethod.card?.exp_year || null,
      isDefault: shouldBeDefault,
      stripePaymentMethodId: stripePaymentMethod.id
    });

    await paymentMethod.save();

    console.log('✅ Método de pago guardado en BD:', paymentMethod._id);

    res.status(201).json({
      success: true,
      data: paymentMethod,
      message: 'Método de pago agregado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error agregando método de pago:', error.message);
    console.error('Error details:', error);
    
    res.status(500).json({
      success: false,
      error: error.message || 'Error agregando método de pago'
    });
  }
};

// Actualizar método de pago
exports.updatePaymentMethod = async (req, res) => {
  try {
    const { userId, paymentMethodId } = req.params;
    const updateData = req.body;

    const paymentMethod = await PaymentMethod.findOneAndUpdate(
      { _id: paymentMethodId, userId, isActive: true },
      updateData,
      { new: true, runValidators: true }
    );

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        error: 'Método de pago no encontrado'
      });
    }

    res.json({
      success: true,
      data: paymentMethod,
      message: 'Método de pago actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error actualizando método de pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error actualizando método de pago'
    });
  }
};

// Eliminar método de pago
exports.deletePaymentMethod = async (req, res) => {
  try {
    const { userId, paymentMethodId } = req.params;

    const paymentMethod = await PaymentMethod.findOneAndUpdate(
      { _id: paymentMethodId, userId, isActive: true },
      { isActive: false },
      { new: true }
    );

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        error: 'Método de pago no encontrado'
      });
    }

    // Si era el predeterminado, marcar otro como predeterminado
    if (paymentMethod.isDefault) {
      const nextMethod = await PaymentMethod.findOne({ 
        userId, 
        isActive: true,
        _id: { $ne: paymentMethodId }
      });
      
      if (nextMethod) {
        nextMethod.isDefault = true;
        await nextMethod.save();
      }
    }

    res.json({
      success: true,
      message: 'Método de pago eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando método de pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error eliminando método de pago'
    });
  }
};

// Establecer método de pago predeterminado
exports.setDefaultPaymentMethod = async (req, res) => {
  try {
    const { userId, paymentMethodId } = req.params;

    // Desmarcar todos los métodos como predeterminados
    await PaymentMethod.updateMany(
      { userId, isActive: true },
      { isDefault: false }
    );

    // Marcar el seleccionado como predeterminado
    const paymentMethod = await PaymentMethod.findOneAndUpdate(
      { _id: paymentMethodId, userId, isActive: true },
      { isDefault: true },
      { new: true }
    );

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        error: 'Método de pago no encontrado'
      });
    }

    res.json({
      success: true,
      data: paymentMethod,
      message: 'Método de pago predeterminado actualizado'
    });
  } catch (error) {
    console.error('Error estableciendo método predeterminado:', error);
    res.status(500).json({
      success: false,
      error: 'Error estableciendo método predeterminado'
    });
  }
};

// Crear intención de pago
exports.createPaymentIntent = async (req, res) => {
  try {
    const { amount, userId, description = 'Pago de aguacate' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Monto inválido'
      });
    }

    // Obtener método de pago predeterminado del usuario
    const defaultPaymentMethod = await PaymentMethod.findOne({
      userId,
      isDefault: true,
      isActive: true
    });

    const paymentIntentData = {
      amount: Math.round(amount * 100), // Convertir a centavos
      currency: 'mxn',
      payment_method_types: ['card'],
      description
    };

    // Si hay un método predeterminado, usarlo
    if (defaultPaymentMethod) {
      paymentIntentData.payment_method = defaultPaymentMethod.stripePaymentMethodId;
      paymentIntentData.confirmation_method = 'automatic';
    }

    const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

    // Crear registro en el historial
    const paymentHistory = new PaymentHistory({
      userId,
      paymentMethodId: defaultPaymentMethod?._id,
      amount,
      paymentIntentId: paymentIntent.id,
      description
    });

    await paymentHistory.save();

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      }
    });
  } catch (error) {
    console.error('Error creando intención de pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error creando intención de pago'
    });
  }
};

// Confirmar pago
exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.params;
    const { paymentMethodId } = req.body;

    const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId, {
      payment_method: paymentMethodId
    });

    // Actualizar historial de pago
    await PaymentHistory.findOneAndUpdate(
      { paymentIntentId },
      { status: paymentIntent.status === 'succeeded' ? 'completed' : 'failed' }
    );

    // Actualizar orden si existe
    await Order.findOneAndUpdate(
      { paymentIntentId },
      { status: paymentIntent.status === 'succeeded' ? 'paid' : 'failed' }
    );

    res.json({
      success: true,
      data: {
        status: paymentIntent.status,
        paymentIntentId: paymentIntent.id
      }
    });
  } catch (error) {
    console.error('Error confirmando pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error confirmando pago'
    });
  }
};

// Obtener historial de pagos
exports.getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const payments = await PaymentHistory.find({ userId })
      .populate('paymentMethodId', 'type cardNumber digitalType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await PaymentHistory.countDocuments({ userId });

    res.json({
      success: true,
      data: {
        payments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error obteniendo historial de pagos:', error);
    res.status(500).json({
      success: false,
      error: 'Error obteniendo historial de pagos'
    });
  }
};

// Crear Payment Intent para Stripe Elements
exports.createPaymentIntentElements = async (req, res) => {
  try {
    const { amount, userId, description = 'Pago de aguacate' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Monto inválido'
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convertir a centavos
      currency: 'mxn',
      payment_method_types: ['card'],
      description,
      metadata: {
        userId: userId || 'anonymous'
      }
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      }
    });
  } catch (error) {
    console.error('Error creando Payment Intent para Elements:', error);
    res.status(500).json({
      success: false,
      error: 'Error creando Payment Intent'
    });
  }
};

// Confirmar pago con Stripe Elements
exports.confirmPaymentElements = async (req, res) => {
  try {
    const { paymentIntentId } = req.params;
    const { userId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      // Crear registro en el historial
      const paymentHistory = new PaymentHistory({
        userId: userId || 'anonymous',
        amount: paymentIntent.amount / 100, // Convertir de centavos
        paymentIntentId: paymentIntent.id,
        description: paymentIntent.description,
        status: 'completed'
      });

      await paymentHistory.save();

      // Actualizar orden si existe
      await Order.findOneAndUpdate(
        { paymentIntentId },
        { status: 'paid' }
      );

      res.json({
        success: true,
        data: {
          status: paymentIntent.status,
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount / 100
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'El pago no fue exitoso',
        status: paymentIntent.status
      });
    }
  } catch (error) {
    console.error('Error confirmando pago con Elements:', error);
    res.status(500).json({
      success: false,
      error: 'Error confirmando pago'
    });
  }
};

// Crear Setup Intent para agregar método de pago
exports.createSetupIntent = async (req, res) => {
  console.log("=== createSetupIntent llamado ===");
  console.log("STRIPE_SECRET_KEY configurada:", process.env.STRIPE_SECRET_KEY ? 'Sí' : 'No');
  
  try {
    const { userId } = req.params;
    console.log("UserId recibido:", userId);

    // Crear Setup Intent en Stripe
    console.log("Creando Setup Intent...");
    const setupIntent = await stripe.setupIntents.create({
      payment_method_types: ['card'],
      usage: 'off_session', // Para guardar el método de pago
    });
    console.log("✅ Setup Intent creado exitosamente:", setupIntent.id);

    res.json({
      success: true,
      data: {
        clientSecret: setupIntent.client_secret,
        setupIntentId: setupIntent.id
      }
    });
  } catch (error) {
    console.error('❌ Error creando Setup Intent:', error);
    console.error('Error message:', error.message);
    res.status(500).json({
      success: false,
      error: 'Error creando Setup Intent: ' + error.message
    });
  }
};

// Confirmar Setup Intent y guardar método de pago
exports.confirmSetupIntent = async (req, res) => {
  try {
    const { userId } = req.params;
    const { setupIntentId } = req.body;

    // Confirmar el Setup Intent
    const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);
    
    if (setupIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        error: 'Setup Intent no completado'
      });
    }

    // Obtener el Payment Method
    const paymentMethod = await stripe.paymentMethods.retrieve(setupIntent.payment_method);

    // Si es el primer método, marcarlo como predeterminado
    const existingMethods = await PaymentMethod.countDocuments({ userId, isActive: true });
    const isDefault = existingMethods === 0;

    if (isDefault) {
      await PaymentMethod.updateMany(
        { userId, isActive: true },
        { isDefault: false }
      );
    }

    // Guardar en la base de datos
    const newPaymentMethod = new PaymentMethod({
      userId,
      type: 'card',
      cardNumber: paymentMethod.card ? `****${paymentMethod.card.last4}` : null,
      cardHolderName: paymentMethod.billing_details?.name || null,
      expiryMonth: paymentMethod.card?.exp_month || null,
      expiryYear: paymentMethod.card?.exp_year || null,
      isDefault,
      stripePaymentMethodId: paymentMethod.id
    });

    await newPaymentMethod.save();

    res.json({
      success: true,
      data: newPaymentMethod,
      message: 'Método de pago agregado exitosamente'
    });
  } catch (error) {
    console.error('Error confirmando Setup Intent:', error);
    res.status(500).json({
      success: false,
      error: 'Error confirmando Setup Intent'
    });
  }
};

// Endpoint simplificado para testing
exports.createSimpleSetupIntent = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Crear Setup Intent simple
    const setupIntent = await stripe.setupIntents.create({
      payment_method_types: ['card'],
      usage: 'off_session'
    });

    res.json({
      success: true,
      data: {
        clientSecret: setupIntent.client_secret,
        setupIntentId: setupIntent.id
      }
    });
  } catch (error) {
    console.error('Error en createSimpleSetupIntent:', error);
    res.status(500).json({
      success: false,
      error: 'Error creando Setup Intent: ' + error.message
    });
  }
};

// Test endpoint
exports.testEndpoint = async (req, res) => {
  console.log("=== TEST ENDPOINT LLAMADO ===");
  console.log("STRIPE_SECRET_KEY:", process.env.STRIPE_SECRET_KEY ? "Configurada" : "No configurada");
  res.json({ success: true, message: "Test endpoint funcionando" });
};