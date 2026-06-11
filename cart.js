/* =============================================
   NovaMart — Cart Context Provider
   
   Manages shopping cart state with:
   - LocalStorage persistence
   - Add/remove/update cart items
   - Coupon application
   - Price calculations
   ============================================= */

'use client';

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const CartContext = createContext(null);

const CART_KEY = 'novamart_cart';
const COUPON_KEY = 'novamart_coupon';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // ---- Load cart from localStorage ----
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_KEY);
    const savedCoupon = localStorage.getItem(COUPON_KEY);
    if (savedCart) {
      try { setItems(JSON.parse(savedCart)); } catch { }
    }
    if (savedCoupon) {
      try { setCoupon(JSON.parse(savedCoupon)); } catch { }
    }
    setIsLoaded(true);
  }, []);

  // ---- Persist cart to localStorage ----
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      if (coupon) {
        localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
      } else {
        localStorage.removeItem(COUPON_KEY);
      }
    }
  }, [coupon, isLoaded]);

  // ---- Add to Cart ----
  const addToCart = useCallback((product, quantity = 1) => {
    setItems(prev => {
      const existingIndex = prev.findIndex(item => item._id === product._id);

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }

      return [...prev, {
        _id: product._id,
        name: product.name,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        image: product.images?.[0]?.url || '',
        stock: product.stock,
        quantity,
      }];
    });
  }, []);

  // ---- Remove from Cart ----
  const removeFromCart = useCallback((productId) => {
    setItems(prev => prev.filter(item => item._id !== productId));
  }, []);

  // ---- Update Quantity ----
  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return;
    setItems(prev =>
      prev.map(item =>
        item._id === productId ? { ...item, quantity: Math.min(quantity, item.stock) } : item
      )
    );
  }, []);

  // ---- Clear Cart ----
  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
  }, []);

  // ---- Apply Coupon ----
  const applyCoupon = useCallback((couponData) => {
    setCoupon(couponData);
  }, []);

  // ---- Remove Coupon ----
  const removeCoupon = useCallback(() => {
    setCoupon(null);
  }, []);

  // ---- Check if item is in cart ----
  const isInCart = useCallback((productId) => {
    return items.some(item => item._id === productId);
  }, [items]);

  // ---- Computed values ----
  const calculations = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const shipping = subtotal > 999 ? 0 : 99; // Free shipping over ₹999
    const tax = Math.round(subtotal * 0.18); // 18% GST
    const discount = coupon?.discount || 0;
    const total = Math.max(0, subtotal + shipping + tax - discount);

    return { subtotal, itemCount, shipping, tax, discount, total };
  }, [items, coupon]);

  const value = {
    items,
    coupon,
    isLoaded,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
    isInCart,
    ...calculations,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;
