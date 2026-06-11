/* =============================================
   NovaMart — Seed Data Script
   
   Populates the database with:
   - 1 Admin user + 1 Demo user
   - 5 Categories
   - 20 Products
   - 3 Coupons
   - Sample reviews
   
   Run: npm run seed
   ============================================= */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');

const seedData = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting seed...\n');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ---- Create Users ----
    const adminUser = await User.create({
      name: 'Admin',
      email: 'admin@novamart.com',
      password: 'admin123',
      role: 'admin',
    });

    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@novamart.com',
      password: 'demo123',
    });

    console.log('👤 Users created (admin@novamart.com / admin123)');
    console.log('👤 Demo user created (demo@novamart.com / demo123)');

    // ---- Create Categories ----
    const categories = await Category.insertMany([
      { name: 'Electronics', icon: '💻', description: 'Latest gadgets and electronics', order: 1 },
      { name: 'Fashion', icon: '👕', description: 'Trendy clothing and accessories', order: 2 },
      { name: 'Home & Living', icon: '🏠', description: 'Furniture, decor, and home essentials', order: 3 },
      { name: 'Sports & Fitness', icon: '⚽', description: 'Sporting goods and fitness equipment', order: 4 },
      { name: 'Books & Stationery', icon: '📚', description: 'Books, notebooks, and office supplies', order: 5 },
    ]);

    const [electronics, fashion, home, sports, books] = categories;
    console.log('📁 Categories created');

    // ---- Create Products ----
    const productsData = [
      // Electronics
      {
        name: 'Wireless Noise-Cancelling Headphones',
        description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and crystal-clear audio. Features Bluetooth 5.3 and multi-device connectivity.',
        images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', alt: 'Headphones' }],
        brand: 'SonicWave',
        price: 2999,
        compareAtPrice: 4999,
        category: electronics._id,
        stock: 45,
        tags: ['headphones', 'wireless', 'noise-cancelling'],
        isFeatured: true,
      },
      {
        name: 'Ultra-Slim Laptop 14" Pro',
        description: 'Powerful ultrabook with 14" 2K display, Intel i7, 16GB RAM, 512GB SSD. Perfect for professionals and creators.',
        images: [{ url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600', alt: 'Laptop' }],
        brand: 'TechPro',
        price: 64999,
        compareAtPrice: 79999,
        category: electronics._id,
        stock: 20,
        tags: ['laptop', 'ultrabook', 'professional'],
        isFeatured: true,
      },
      {
        name: 'Smart Watch Series X',
        description: 'Advanced smartwatch with health monitoring, GPS tracking, AMOLED display, and 7-day battery life. Water resistant to 50m.',
        images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', alt: 'Smartwatch' }],
        brand: 'ChronoTech',
        price: 8999,
        compareAtPrice: 12999,
        category: electronics._id,
        stock: 60,
        tags: ['smartwatch', 'wearable', 'fitness'],
        isFeatured: true,
      },
      {
        name: 'Portable Bluetooth Speaker',
        description: 'Waterproof portable speaker with 360° surround sound, 20-hour battery, and deep bass. Perfect for outdoor adventures.',
        images: [{ url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600', alt: 'Speaker' }],
        brand: 'SonicWave',
        price: 1999,
        compareAtPrice: 2999,
        category: electronics._id,
        stock: 80,
        tags: ['speaker', 'bluetooth', 'portable'],
        isFeatured: false,
      },

      // Fashion
      {
        name: 'Classic Leather Jacket',
        description: 'Premium genuine leather jacket with quilted lining. Timeless design that pairs with anything. Available in black and brown.',
        images: [{ url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600', alt: 'Leather jacket' }],
        brand: 'UrbanEdge',
        price: 5499,
        compareAtPrice: 7999,
        category: fashion._id,
        stock: 30,
        tags: ['jacket', 'leather', 'men', 'outerwear'],
        isFeatured: true,
      },
      {
        name: 'Designer Sunglasses UV400',
        description: 'Stylish polarized sunglasses with UV400 protection. Lightweight titanium frame with scratch-resistant lenses.',
        images: [{ url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600', alt: 'Sunglasses' }],
        brand: 'VisionStyle',
        price: 1299,
        compareAtPrice: 1999,
        category: fashion._id,
        stock: 100,
        tags: ['sunglasses', 'accessories', 'unisex'],
        isFeatured: false,
      },
      {
        name: 'Premium Cotton T-Shirt Pack',
        description: 'Set of 3 premium 100% organic cotton t-shirts. Soft, breathable, and perfect for everyday wear. Round neck fit.',
        images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', alt: 'T-shirts' }],
        brand: 'BasicCo',
        price: 999,
        compareAtPrice: 1499,
        category: fashion._id,
        stock: 150,
        tags: ['t-shirt', 'cotton', 'basics', 'men'],
        isFeatured: false,
      },
      {
        name: 'Running Shoes UltraBoost',
        description: 'High-performance running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole.',
        images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', alt: 'Running shoes' }],
        brand: 'StridePro',
        price: 3999,
        compareAtPrice: 5999,
        category: fashion._id,
        stock: 70,
        tags: ['shoes', 'running', 'sports', 'unisex'],
        isFeatured: true,
      },

      // Home & Living
      {
        name: 'Minimalist Desk Lamp',
        description: 'Modern LED desk lamp with adjustable brightness, color temperature control, and wireless charging base. USB-C powered.',
        images: [{ url: 'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=600', alt: 'Desk lamp' }],
        brand: 'LumiHome',
        price: 1799,
        compareAtPrice: 2499,
        category: home._id,
        stock: 55,
        tags: ['lamp', 'desk', 'LED', 'minimalist'],
        isFeatured: true,
      },
      {
        name: 'Aromatherapy Candle Set',
        description: 'Set of 4 premium soy wax candles with essential oils. Scents: Lavender, Vanilla, Eucalyptus, and Sandalwood.',
        images: [{ url: 'https://images.unsplash.com/photo-1602607388325-66734e19cf0f?w=600', alt: 'Candles' }],
        brand: 'AromaBliss',
        price: 899,
        compareAtPrice: 1299,
        category: home._id,
        stock: 90,
        tags: ['candles', 'aromatherapy', 'home', 'decor'],
        isFeatured: false,
      },
      {
        name: 'Ergonomic Office Chair',
        description: 'Professional ergonomic chair with lumbar support, adjustable armrests, breathable mesh back, and 360° swivel.',
        images: [{ url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600', alt: 'Office chair' }],
        brand: 'ComfortMax',
        price: 12999,
        compareAtPrice: 18999,
        category: home._id,
        stock: 15,
        tags: ['chair', 'ergonomic', 'office', 'furniture'],
        isFeatured: true,
      },
      {
        name: 'Ceramic Plant Pot Set',
        description: 'Set of 3 handcrafted ceramic plant pots in matte finish. Modern geometric design with drainage holes.',
        images: [{ url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600', alt: 'Plant pots' }],
        brand: 'GreenNest',
        price: 699,
        compareAtPrice: 999,
        category: home._id,
        stock: 120,
        tags: ['pots', 'plants', 'ceramic', 'decor'],
        isFeatured: false,
      },

      // Sports & Fitness
      {
        name: 'Premium Yoga Mat',
        description: 'Extra thick 6mm non-slip yoga mat with alignment lines. Eco-friendly TPE material. Includes carry strap.',
        images: [{ url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600', alt: 'Yoga mat' }],
        brand: 'ZenFit',
        price: 1499,
        compareAtPrice: 1999,
        category: sports._id,
        stock: 80,
        tags: ['yoga', 'mat', 'fitness', 'exercise'],
        isFeatured: false,
      },
      {
        name: 'Adjustable Dumbbell Set',
        description: '2-in-1 adjustable dumbbells, 2.5kg to 25kg per arm. Space-saving design replaces 15 pairs of dumbbells.',
        images: [{ url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600', alt: 'Dumbbells' }],
        brand: 'IronForge',
        price: 6999,
        compareAtPrice: 9999,
        category: sports._id,
        stock: 25,
        tags: ['dumbbells', 'weights', 'strength', 'gym'],
        isFeatured: true,
      },
      {
        name: 'Insulated Water Bottle 1L',
        description: 'Double-walled stainless steel bottle. Keeps drinks cold 24h or hot 12h. BPA-free, leak-proof design.',
        images: [{ url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600', alt: 'Water bottle' }],
        brand: 'HydroFlow',
        price: 599,
        compareAtPrice: 899,
        category: sports._id,
        stock: 200,
        tags: ['bottle', 'water', 'hydration', 'gym'],
        isFeatured: false,
      },
      {
        name: 'Resistance Bands Set',
        description: 'Set of 5 resistance bands with varying tension levels. Includes door anchor, handles, and carry bag.',
        images: [{ url: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600', alt: 'Resistance bands' }],
        brand: 'FlexBand',
        price: 799,
        compareAtPrice: 1299,
        category: sports._id,
        stock: 100,
        tags: ['bands', 'resistance', 'home-gym', 'exercise'],
        isFeatured: false,
      },

      // Books & Stationery
      {
        name: 'Productivity Planner 2026',
        description: 'Premium undated daily planner with goal tracking, habit tracker, and weekly reviews. Vegan leather cover.',
        images: [{ url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600', alt: 'Planner' }],
        brand: 'MindMap',
        price: 499,
        compareAtPrice: 799,
        category: books._id,
        stock: 150,
        tags: ['planner', 'productivity', 'journal'],
        isFeatured: false,
      },
      {
        name: 'Premium Fountain Pen',
        description: 'Elegant fountain pen with gold-plated nib. Smooth writing experience with ink converter included.',
        images: [{ url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600', alt: 'Fountain pen' }],
        brand: 'InkCraft',
        price: 1299,
        compareAtPrice: 1999,
        category: books._id,
        stock: 40,
        tags: ['pen', 'fountain', 'writing', 'premium'],
        isFeatured: true,
      },
      {
        name: 'Atomic Habits by James Clear',
        description: 'The #1 bestseller on building good habits and breaking bad ones. Practical strategies backed by science.',
        images: [{ url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600', alt: 'Book' }],
        brand: 'Penguin',
        price: 349,
        compareAtPrice: 499,
        category: books._id,
        stock: 200,
        tags: ['book', 'self-help', 'habits', 'bestseller'],
        isFeatured: false,
      },
      {
        name: 'Wireless Keyboard & Mouse Combo',
        description: 'Slim wireless keyboard and ergonomic mouse combo. Silent keys, long battery life. Compatible with all devices.',
        images: [{ url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600', alt: 'Keyboard' }],
        brand: 'TechPro',
        price: 1799,
        compareAtPrice: 2499,
        category: electronics._id,
        stock: 50,
        tags: ['keyboard', 'mouse', 'wireless', 'accessories'],
        isFeatured: false,
      },
    ];

    const products = await Product.insertMany(productsData);
    console.log(`📦 ${products.length} Products created`);

    // ---- Create Sample Reviews ----
    const reviewsData = [];
    for (let i = 0; i < Math.min(10, products.length); i++) {
      reviewsData.push({
        user: demoUser._id,
        product: products[i]._id,
        rating: Math.floor(Math.random() * 2) + 4, // 4 or 5
        title: ['Great product!', 'Love it!', 'Highly recommend', 'Amazing quality', 'Worth every penny'][Math.floor(Math.random() * 5)],
        comment: [
          'This product exceeded my expectations. The quality is outstanding and it works perfectly.',
          'I\'ve been using this for a month now and I\'m very impressed. Great value for money.',
          'Excellent build quality and fast delivery. Would definitely buy again.',
          'Perfect for my needs. The design is sleek and modern. Very happy with my purchase.',
          'Top-notch quality! The attention to detail is impressive. Strongly recommend.',
        ][Math.floor(Math.random() * 5)],
        isVerifiedPurchase: true,
      });
    }

    await Review.insertMany(reviewsData);

    // Update product ratings
    for (const product of products.slice(0, 10)) {
      await Review.calculateAverageRating(product._id);
    }
    console.log('⭐ Sample reviews created');

    // ---- Create Coupons ----
    await Coupon.insertMany([
      {
        code: 'WELCOME10',
        type: 'percentage',
        value: 10,
        minOrderAmount: 500,
        maxDiscount: 200,
        maxUses: 0,
        expiryDate: new Date('2027-12-31'),
        description: '10% off on your first order',
      },
      {
        code: 'FLAT500',
        type: 'fixed',
        value: 500,
        minOrderAmount: 3000,
        maxUses: 100,
        expiryDate: new Date('2027-06-30'),
        description: '₹500 off on orders above ₹3000',
      },
      {
        code: 'SUMMER25',
        type: 'percentage',
        value: 25,
        minOrderAmount: 1000,
        maxDiscount: 1000,
        maxUses: 50,
        expiryDate: new Date('2027-08-31'),
        description: '25% off summer sale (max ₹1000)',
      },
    ]);
    console.log('🎟️  Coupons created');

    console.log('\n✅ Seed completed successfully!');
    console.log('────────────────────────────');
    console.log('Admin: admin@novamart.com / admin123');
    console.log('User:  demo@novamart.com / demo123');
    console.log('────────────────────────────\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedData();
