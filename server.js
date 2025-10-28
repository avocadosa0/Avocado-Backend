require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const paymentRoutes = require('./routes/paymentRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ CONFIGURACIÓN CORS CORREGIDA
const corsOptions = {
  origin: function (origin, callback) {
    // Lista de orígenes permitidos
    const allowedOrigins = [
      'http://localhost:8081',
      'http://localhost:3000',
      'exp://localhost:8081'
    ];
    
    // En desarrollo, permitir cualquier origen de Expo
    const isExpoDev = origin && origin.startsWith('exp://');
    const isLocalhost = origin && origin.includes('localhost');
    
    if (!origin || allowedOrigins.includes(origin) || isExpoDev || isLocalhost) {
      callback(null, true);
    } else {
      console.log('🚫 CORS bloqueado para origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
};

app.use(cors(corsOptions));

// Middleware para parsing JSON
app.use(express.json());

// Routes
app.use('/api/payments', paymentRoutes);
app.use('/api/webhook', webhookRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    cors: 'Configurado para desarrollo'
  });
});

// Middleware de debug para ver las requests
app.use((req, res, next) => {
  console.log('🌐 Request:', req.method, req.url);
  console.log('   Origin:', req.headers.origin);
  next();
});

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/avocado')
  .then(() => {
    console.log('✅ Conectado a MongoDB');
    app.listen(PORT, '0.0.0.0', () => { // 👈 Escuchar en todas las interfaces
      console.log(`🚀 Servidor corriendo en http://0.0.0.0:${PORT}`);
      console.log(`🌐 Accesible desde: http://localhost:${PORT}`);
      console.log(`✅ CORS configurado para desarrollo`);
    });
  })
  .catch((error) => {
    console.error('❌ Error conectando a MongoDB:', error);
  });

module.exports = app;