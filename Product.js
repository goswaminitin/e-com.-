/* =============================================
   NovaMart — Product Model
   
   Fields: name, slug, description, images, brand,
   price, category, stock, ratings, tags, featured
   
   Features:
   - Auto-generated slug from name
   - Virtual population for reviews
   - Compound indexes for search & filter
   ============================================= */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters'],
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  richDescription: {
    type: String,
    default: '',
  },
  images: [{
    url: { type: String, required: true },
    publicId: { type: String }, // Cloudinary public_id for deletion
    alt: { type: String, default: '' },
  }],
  brand: {
    type: String,
    trim: true,
    default: '',
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  compareAtPrice: {
    type: Number,
    default: 0,
    min: [0, 'Compare price cannot be negative'],
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
  },
  stock: {
    type: Number,
    required: [true, 'Stock is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  avgRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  sku: {
    type: String,
    trim: true,
    default: '',
  },
  weight: {
    type: Number, // in grams
    default: 0,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ---- Indexes for performant queries ----
productSchema.index({ slug: 1 });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' }); // Text search
productSchema.index({ avgRating: -1 }); // Sort by rating
productSchema.index({ createdAt: -1 }); // Sort by newest

// ---- Virtual: Populate reviews ----
productSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'product',
  justOne: false,
});

// ---- Pre-save: Generate slug from name ----
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36);
  }
  next();
});

// ---- Virtual: Check if on sale ----
productSchema.virtual('isOnSale').get(function () {
  return this.compareAtPrice > 0 && this.compareAtPrice > this.price;
});

// ---- Virtual: Discount percentage ----
productSchema.virtual('discountPercent').get(function () {
  if (!this.isOnSale) return 0;
  return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
});

// ---- Virtual: In stock check ----
productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

module.exports = mongoose.model('Product', productSchema);
