/* =============================================
   NovaMart — Footer Component
   ============================================= */

'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__brand">
            <Link href="/" className="navbar__logo">
              <span className="navbar__logo-icon">🛒</span>
              <span className="navbar__logo-text">Nova<span className="accent">Mart</span></span>
            </Link>
            <p className="footer__brand-text">
              Your premium online shopping destination. Discover curated products
              across electronics, fashion, home, sports, and more — delivered
              right to your doorstep.
            </p>
            <div className="footer__social">
              <a href="#" className="footer__social-link" aria-label="Instagram">📷</a>
              <a href="#" className="footer__social-link" aria-label="Twitter">🐦</a>
              <a href="#" className="footer__social-link" aria-label="Facebook">📘</a>
              <a href="#" className="footer__social-link" aria-label="YouTube">🎬</a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer__links">
            <h4 className="footer__links-title">Quick Links</h4>
            <ul>
              <li><Link href="/shop">Shop All</Link></li>
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
              <li><Link href="/account/orders">Track Order</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="footer__links">
            <h4 className="footer__links-title">Categories</h4>
            <ul>
              <li><Link href="/shop?category=electronics">Electronics</Link></li>
              <li><Link href="/shop?category=fashion">Fashion</Link></li>
              <li><Link href="/shop?category=home">Home & Living</Link></li>
              <li><Link href="/shop?category=sports">Sports & Fitness</Link></li>
              <li><Link href="/shop?category=books">Books & Stationery</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="footer__links">
            <h4 className="footer__links-title">Support</h4>
            <ul>
              <li><Link href="/faq">Help Center</Link></li>
              <li><a href="#">Shipping Policy</a></li>
              <li><a href="#">Returns & Refunds</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="footer__newsletter">
          <h4>Subscribe to our Newsletter</h4>
          <p>Get exclusive deals, new arrivals, and 10% off your first order!</p>
          <form className="footer__newsletter-form" onSubmit={(e) => { e.preventDefault(); alert('Subscribed! 🎉'); }}>
            <input type="email" placeholder="Enter your email" required className="footer__newsletter-input" />
            <button type="submit" className="btn btn--primary">Subscribe</button>
          </form>
        </div>

        {/* Bottom */}
        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} NovaMart. All rights reserved. Built with 💜 for shoppers everywhere.</p>
          <div className="footer__payment-icons">
            <span>💳 Visa</span>
            <span>💳 Mastercard</span>
            <span>💳 UPI</span>
            <span>💳 Stripe</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
