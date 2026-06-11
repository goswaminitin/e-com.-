/* =============================================
   NovaMart — Coupon Routes
   
   GET    /api/coupons            List coupons (admin)
   POST   /api/coupons            Create coupon (admin)
   PUT    /api/coupons/:id        Update coupon (admin)
   DELETE /api/coupons/:id        Delete coupon (admin)
   POST   /api/coupons/validate   Validate & apply coupon
   ============================================= */

const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

// ---- POST /api/coupons/validate ----
router.post('/validate', protect, async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Coupon code is required' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    }

    if (!coupon.isValid) {
      return res.status(400).json({ success: false, message: 'This coupon has expired or reached its usage limit' });
    }

    if (orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`,
      });
    }

    const discount = coupon.calculateDiscount(orderAmount || 0);

    res.json({
      success: true,
      data: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        discount,
        description: coupon.description,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ---- GET /api/coupons (Admin) ----
router.get('/', protect, admin, async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
});

// ---- POST /api/coupons (Admin) ----
router.post('/', protect, admin, async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
});

// ---- PUT /api/coupons/:id (Admin) ----
router.put('/:id', protect, admin, async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }
    res.json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
});

// ---- DELETE /api/coupons/:id (Admin) ----
router.delete('/:id', protect, admin, async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
