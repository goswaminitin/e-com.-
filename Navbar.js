/* =============================================
   NovaMart — Navbar Component
   
   Responsive navigation with:
   - Logo
   - Navigation links
   - Search bar
   - Cart icon with badge
   - User dropdown
   - Mobile hamburger menu
   ============================================= */

'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/shop', label: 'Shop' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
    { href: '/faq', label: 'FAQ' },
  ];

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        {/* Logo */}
        <Link href="/" className="navbar__logo" aria-label="NovaMart Home">
          <span className="navbar__logo-icon">🛒</span>
          <span className="navbar__logo-text">Nova<span className="accent">Mart</span></span>
        </Link>

        {/* Desktop Nav */}
        <nav className={`navbar__menu ${mobileOpen ? 'navbar__menu--open' : ''}`}>
          <ul className="navbar__list">
            {navLinks.map(link => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`navbar__link ${pathname === link.href ? 'navbar__link--active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Mobile Search */}
          <form className="navbar__search navbar__search--mobile" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="navbar__search-input"
            />
          </form>

          {/* Mobile Auth */}
          <div className="navbar__mobile-actions">
            {isAuthenticated ? (
              <>
                <Link href="/account" className="btn btn--outline btn--sm">My Account</Link>
                {isAdmin && <Link href="/admin" className="btn btn--outline btn--sm">Admin</Link>}
                <button onClick={logout} className="btn btn--ghost btn--sm">Logout</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn btn--outline btn--sm">Log In</Link>
                <Link href="/auth/signup" className="btn btn--primary btn--sm">Sign Up</Link>
              </>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="navbar__actions">
          {/* Desktop Search */}
          <form className="navbar__search navbar__search--desktop" onSubmit={handleSearch}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="navbar__search-input"
            />
          </form>

          {/* Cart */}
          <Link href="/cart" className="navbar__cart" aria-label="Shopping Cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
            </svg>
            {itemCount > 0 && (
              <span className="navbar__cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>
            )}
          </Link>

          {/* User Dropdown */}
          {isAuthenticated ? (
            <div className="navbar__user" ref={dropdownRef}>
              <button
                className="navbar__user-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-label="User menu"
              >
                <span className="navbar__user-avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </button>

              {dropdownOpen && (
                <div className="navbar__dropdown">
                  <div className="navbar__dropdown-header">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <div className="navbar__dropdown-divider" />
                  <Link href="/account" className="navbar__dropdown-item" onClick={() => setDropdownOpen(false)}>
                    👤 My Account
                  </Link>
                  <Link href="/account/orders" className="navbar__dropdown-item" onClick={() => setDropdownOpen(false)}>
                    📦 My Orders
                  </Link>
                  <Link href="/account/wishlist" className="navbar__dropdown-item" onClick={() => setDropdownOpen(false)}>
                    ❤️ Wishlist
                  </Link>
                  {isAdmin && (
                    <>
                      <div className="navbar__dropdown-divider" />
                      <Link href="/admin" className="navbar__dropdown-item" onClick={() => setDropdownOpen(false)}>
                        ⚙️ Admin Dashboard
                      </Link>
                    </>
                  )}
                  <div className="navbar__dropdown-divider" />
                  <button
                    className="navbar__dropdown-item navbar__dropdown-item--danger"
                    onClick={() => { logout(); setDropdownOpen(false); }}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/auth/login" className="btn btn--primary btn--sm navbar__auth-btn">
              Log In
            </Link>
          )}

          {/* Mobile Toggle */}
          <button
            className={`navbar__toggle ${mobileOpen ? 'navbar__toggle--active' : ''}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
