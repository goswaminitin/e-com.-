/* =============================================
   NovaMart — Category Routes
   
   GET    /api/categories          List all categories
   GET    /api/categories/:id      Get single category
   POST   /api/categories          Create category (admin)
   PUT    /api/categories/:id      Update category (admin)
   DELETE /api/categories/:id      Delete category (admin)
   ============================================= */

const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

// ---- GET /api/categories ----
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('productCount')
      .sort({ order: 1, name: 1 })
      .lean();

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
});

// ---- GET /api/categories/:id ----
router.get('/:id', async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('subcategories')
      .populate('productCount');

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
});

// ---- POST /api/categories (Admin) ----
router.post('/', protect, admin, async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
});

// ---- PUT /api/categories/:id (Admin) ----
router.put('/:id', protect, admin, async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
});

// ---- DELETE /api/categories/:id (Admin) ----
router.delete('/:id', protect, admin, async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
