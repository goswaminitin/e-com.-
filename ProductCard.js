/* =============================================
   NovaMart — Product Card Component
   
   Reusable product card with:
   - Image with hover overlay
   - Sale badge
   - Title, price, ratings
   - Add to cart button
   - Wishlist heart
   ============================================= */

'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const { addToCart, isInCart } = useCart();
  const [added, setAdded] = useState(false);

  const {
    _id,
    name,
    price,
    compareAtPrice,
    images,
    avgRating,
    numReviews,
    stock,
    isFeatured,
  } = product;

  const imageUrl = images?.[0]?.url || 'https://via.placeholder.com/400x400?text=No+Image';
  const isOnSale = compareAtPrice > 0 && compareAtPrice > price;
  const discountPercent = isOnSale ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) : 0;
  const inStock = stock > 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  // Render star rating
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={`star ${i <= Math.round(rating) ? 'star--filled' : ''}`}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="product-card">
      <Link href={`/product/${_id}`} className="product-card__link">
        {/* Image */}
        <div className="product-card__image-wrapper">
          <img
            src={imageUrl}
            alt={name}
            className="product-card__image"
            loading="lazy"
          />

          {/* Badges */}
          <div className="product-card__badges">
            {isOnSale && <span className="badge badge--sale">-{discountPercent}%</span>}
            {isFeatured && <span className="badge badge--featured">Featured</span>}
            {!inStock && <span className="badge badge--oos">Out of Stock</span>}
          </div>

          {/* Hover Overlay */}
          <div className="product-card__overlay">
            <button
              className={`product-card__cart-btn ${added ? 'product-card__cart-btn--added' : ''}`}
              onClick={handleAddToCart}
              disabled={!inStock}
            >
              {added ? '✓ Added!' : isInCart(_id) ? '🛒 In Cart' : '+ Add to Cart'}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="product-card__info">
          <h3 className="product-card__name">{name}</h3>

          <div className="product-card__rating">
            <div className="product-card__stars">{renderStars(avgRating || 0)}</div>
            <span className="product-card__reviews">({numReviews || 0})</span>
          </div>

          <div className="product-card__price">
            <span className="product-card__current-price">₹{price?.toLocaleString()}</span>
            {isOnSale && (
              <span className="product-card__original-price">₹{compareAtPrice?.toLocaleString()}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
