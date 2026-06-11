/* =============================================
   NovaMart — Payment Routes (Stripe)
   
   POST /api/payment/create-intent  Create payment intent
   POST /api/payment/confirm        Confirm payment
   ============================================= */

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const protect = require('../middleware/auth');

// Initialize Stripe (gracefully handle missing key)
let stripe;
try {
  if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_demo') {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (error) {
  console.warn('⚠️  Stripe not configured');
}

// ---- POST /api/payment/create-intent ----
router.post('/create-intent', protect, async (req, res, next) => {
  try {
    const { amount, currency = 'inr', orderId } = req.body;

    if (!stripe) {
      // Demo mode — simulate payment intent
      return res.json({
        success: true,
        data: {
          clientSecret: `demo_secret_${Date.now()}`,
          paymentIntentId: `demo_pi_${Date.now()}`,
          isDemo: true,
        },
        message: 'Running in demo mode — Stripe not configured',
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects amount in smallest currency unit (paise)
      currency,
      metadata: {
        orderId: orderId || '',
        userId: req.user._id.toString(),
      },
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ---- POST /api/payment/confirm ----
router.post('/confirm', protect, async (req, res, next) => {
  try {
    const { orderId, paymentIntentId, status } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (status === 'succeeded' || paymentIntentId?.startsWith('demo_')) {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.status = 'confirmed';
      order.paymentResult = {
        id: paymentIntentId,
        status: 'completed',
        updateTime: new Date().toISOString(),
        emailAddress: req.user.email,
      };

      await order.save();
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
