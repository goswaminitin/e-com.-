/* =============================================
   NovaMart — Upload Routes
   
   POST /api/upload       Upload single image
   POST /api/upload/multi  Upload multiple images
   ============================================= */

const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

// Try to load Cloudinary config, fallback gracefully
let upload;
try {
  const cloudinaryConfig = require('../config/cloudinary');
  upload = cloudinaryConfig.upload;
} catch (error) {
  console.warn('⚠️  Cloudinary not configured — upload routes will use local fallback');
}

// ---- POST /api/upload ----
router.post('/', protect, admin, (req, res, next) => {
  if (!upload) {
    return res.status(503).json({
      success: false,
      message: 'Image upload service not configured. Set Cloudinary credentials in .env',
    });
  }

  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Upload failed',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file provided',
      });
    }

    res.json({
      success: true,
      data: {
        url: req.file.path,
        publicId: req.file.filename,
      },
    });
  });
});

// ---- POST /api/upload/multi ----
router.post('/multi', protect, admin, (req, res, next) => {
  if (!upload) {
    return res.status(503).json({
      success: false,
      message: 'Image upload service not configured',
    });
  }

  upload.array('images', 5)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Upload failed',
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files provided',
      });
    }

    const images = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));

    res.json({
      success: true,
      data: images,
    });
  });
});

module.exports = router;
