/* =============================================
   NovaMart — Coupon Model
   
   Supports percentage and fixed-amount discounts
   with usage limits, minimum order amounts,
   and expiry dates.
   ============================================= */

const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: [20, 'Code cannot exceed 20 characters'],
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: [true, 'Coupon type is required'],
  },
  value: {
    type: Number,
    required: [true, 'Coupon value is required'],
    min: [0, 'Value cannot be negative'],
  },
  minOrderAmount: {
    type: Number,
    default: 0,
    min: [0, 'Min order amount cannot be negative'],
  },
  maxDiscount: {
    type: Number,
    default: 0, // 0 means no cap
  },
  maxUses: {
    type: Number,
    default: 0, // 0 means unlimited
  },
  usedCount: {
    type: Number,
    default: 0,
  },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  description: {
    type: String,
    default: '',
    maxlength: [200, 'Description cannot exceed 200 characters'],
  },
}, {
  timestamps: true,
});

// ---- Index ----
couponSchema.index({ code: 1 });
couponSchema.index({ expiryDate: 1 });

// ---- Virtual: Check if coupon is valid ----
couponSchema.virtual('isValid').get(function () {
  const notExpired = new Date() < this.expiryDate;
  const notMaxedOut = this.maxUses === 0 || this.usedCount < this.maxUses;
  return this.isActive && notExpired && notMaxedOut;
});

// ---- Method: Calculate discount for an order ----
couponSchema.methods.calculateDiscount = function (orderAmount) {
  if (!this.isValid) return 0;
  if (orderAmount < this.minOrderAmount) return 0;

  let discount;
  if (this.type === 'percentage') {
    discount = (orderAmount * this.value) / 100;
    // Apply max discount cap if set
    if (this.maxDiscount > 0) {
      discount = Math.min(discount, this.maxDiscount);
    }
  } else {
    discount = this.value;
  }

  // Discount cannot exceed order amount
  return Math.min(discount, orderAmount);
};

module.exports = mongoose.model('Coupon', couponSchema);
