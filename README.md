# 🥑 Backend de Aguacate Delivery

Backend completo para la aplicación de delivery de aguacate con integración de pagos usando Stripe.

## 🚀 Características

- ✅ Gestión completa de métodos de pago
- ✅ Procesamiento de pagos con Stripe
- ✅ Historial de transacciones
- ✅ Webhooks para confirmación de pagos
- ✅ API RESTful completa
- ✅ Integración con React Native

## 📋 Requisitos

- Node.js 16+
- MongoDB
- Cuenta de Stripe (para pagos)

## 🛠️ Instalación

1. **Clonar e instalar dependencias:**
```bash
npm install
```

2. **Configurar variables de entorno:**
```bash
cp .env.example .env
```

3. **Editar archivo .env:**
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/avocado-delivery
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

4. **Iniciar servidor:**
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## 📡 Endpoints de la API

### Métodos de Pago

- `GET /api/payments/user/:userId` - Obtener métodos de pago
- `POST /api/payments/user/:userId` - Agregar método de pago
- `PUT /api/payments/user/:userId/:paymentMethodId` - Actualizar método
- `DELETE /api/payments/user/:userId/:paymentMethodId` - Eliminar método
- `PATCH /api/payments/user/:userId/:paymentMethodId/default` - Establecer predeterminado

### Procesamiento de Pagos

- `POST /api/payments/create-payment-intent` - Crear intención de pago
- `POST /api/payments/confirm-payment/:paymentIntentId` - Confirmar pago
- `GET /api/payments/user/:userId/history` - Historial de pagos

### Otros

- `GET /health` - Estado del servidor
- `POST /webhook` - Webhook de Stripe

## 🔧 Estructura del Proyecto

```
backend/
├── controllers/
│   └── paymentController.js    # Lógica de negocio de pagos
├── models/
│   ├── Order.js               # Modelo de órdenes
│   ├── PaymentMethod.js       # Modelo de métodos de pago
│   └── PaymentHistory.js      # Modelo de historial
├── routes/
│   └── payments.js            # Rutas de la API
├── server.js                  # Servidor principal
├── webhook.js                 # Manejo de webhooks
└── package.json
```

## 💳 Integración con Stripe

El backend está configurado para trabajar con Stripe en modo de prueba. Para producción:

1. Cambiar `STRIPE_SECRET_KEY` por la clave de producción
2. Configurar webhook en el dashboard de Stripe
3. Actualizar `STRIPE_WEBHOOK_SECRET`

## 🔗 Integración con React Native

El backend está diseñado para trabajar perfectamente con el frontend de React Native. Los endpoints coinciden exactamente con lo que espera el frontend.

## 🐛 Debugging

Para ver logs detallados:
```bash
NODE_ENV=development npm run dev
```

## 📱 Pruebas

Puedes probar la API usando:

```bash
# Verificar estado del servidor
curl http://localhost:3000/health

# Obtener métodos de pago de un usuario
curl http://localhost:3000/api/payments/user/test-user-123
```

## 🚀 Despliegue

Para desplegar en producción:

1. Configurar variables de entorno de producción
2. Usar `npm start` en lugar de `npm run dev`
3. Configurar MongoDB Atlas o instancia de producción
4. Configurar Stripe en modo producción

## 📞 Soporte

Si tienes problemas, revisa los logs del servidor y asegúrate de que todas las variables de entorno estén configuradas correctamente.
