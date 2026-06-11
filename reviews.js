/* =============================================
   NovaMart — Review Routes
   
   POST   /api/reviews/:productId  Add review
   GET    /api/reviews/:productId  Get product reviews
   DELETE /api/reviews/:id         Delete review
   ============================================= */

const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Order = require('../models/Order');
const protect = require('../middleware/auth');

// ---- POST /api/reviews/:productId ----
router.post('/:productId', protect, async (req, res, next) => {
  try {
    const { rating, title, comment } = req.body;

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({
      user: req.user._id,
      product: req.params.productId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product',
      });
    }

    // Check if user has purchased this product (verified purchase)
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      'orderItems.product': req.params.productId,
      status: 'delivered',
    });

    const review = await Review.create({
      user: req.user._id,
      product: req.params.productId,
      rating,
      title: title || '',
      comment,
      isVerifiedPurchase: !!hasPurchased,
    });

    await review.populate('user', 'name avatar');

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
});

// ---- GET /api/reviews/:productId ----
router.get('/:productId', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort = 'newest' } = req.query;

    let sortObj = {};
    switch (sort) {
      case 'highest': sortObj = { rating: -1 }; break;
      case 'lowest': sortObj = { rating: 1 }; break;
      default: sortObj = { createdAt: -1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, parseInt(limit, 10));

    const [reviews, total] = await Promise.all([
      Review.find({ product: req.params.productId })
        .populate('user', 'name avatar')
        .sort(sortObj)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Review.countDocuments({ product: req.params.productId }),
    ]);

    // Rating distribution
    const distribution = await Review.aggregate([
      { $match: { product: require('mongoose').Types.ObjectId.createFromHexString(req.params.productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    res.json({
      success: true,
      data: reviews,
      distribution: distribution.reduce((acc, d) => { acc[d._id] = d.count; return acc; }, {}),
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
});

// ---- DELETE /api/reviews/:id ----
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    // Only author or admin can delete
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review',
      });
    }

    await Review.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Review deleted',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
