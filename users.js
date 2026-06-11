/* =============================================
   NovaMart — User Routes (Admin)
   
   GET    /api/users              List all users (admin)
   GET    /api/users/:id          Get user by ID (admin)
   PUT    /api/users/:id          Update user (admin)
   PUT    /api/users/wishlist/:productId  Toggle wishlist
   GET    /api/users/wishlist     Get wishlist
   ============================================= */

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

// ---- GET /api/users/wishlist ----
router.get('/wishlist', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('wishlist');

    res.json({
      success: true,
      data: user.wishlist,
    });
  } catch (error) {
    next(error);
  }
});

// ---- PUT /api/users/wishlist/:productId ----
router.put('/wishlist/:productId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const productId = req.params.productId;

    const index = user.wishlist.indexOf(productId);
    if (index > -1) {
      // Remove from wishlist
      user.wishlist.splice(index, 1);
    } else {
      // Add to wishlist
      user.wishlist.push(productId);
    }

    await user.save();

    res.json({
      success: true,
      data: user.wishlist,
      message: index > -1 ? 'Removed from wishlist' : 'Added to wishlist',
    });
  } catch (error) {
    next(error);
  }
});

// ---- GET /api/users (Admin) ----
router.get('/', protect, admin, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, parseInt(limit, 10));

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
});

// ---- GET /api/users/:id (Admin) ----
router.get('/:id', protect, admin, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// ---- PUT /api/users/:id (Admin) ----
router.put('/:id', protect, admin, async (req, res, next) => {
  try {
    const { name, email, role, isActive } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (role) updates.role = role;
    if (isActive !== undefined) updates.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
