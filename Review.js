/* =============================================
   NovaMart — Review Model
   
   Supports product reviews with ratings,
   verified purchase badges, and automatic
   average rating calculation.
   ============================================= */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
    default: '',
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    maxlength: [1000, 'Comment cannot exceed 1000 characters'],
  },
  isVerifiedPurchase: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// ---- Compound index: One review per user per product ----
reviewSchema.index({ user: 1, product: 1 }, { unique: true });
reviewSchema.index({ product: 1, createdAt: -1 });

// ---- Static: Calculate and update average rating on Product ----
reviewSchema.statics.calculateAverageRating = async function (productId) {
  const Product = mongoose.model('Product');

  const result = await this.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      avgRating: Math.round(result[0].avgRating * 10) / 10,
      numReviews: result[0].numReviews,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      avgRating: 0,
      numReviews: 0,
    });
  }
};

// ---- Post-save: Recalculate average ----
reviewSchema.post('save', function () {
  this.constructor.calculateAverageRating(this.product);
});

// ---- Post-remove: Recalculate average ----
reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc) {
    doc.constructor.calculateAverageRating(doc.product);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
