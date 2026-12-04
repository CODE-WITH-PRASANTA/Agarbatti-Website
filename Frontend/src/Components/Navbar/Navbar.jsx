import React, { useState, useEffect } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { FiUser, FiShoppingCart, FiMenu, FiX } from 'react-icons/fi'
import './Navbar.css'
import logo from '../../assets/Devguru.png'

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const cartCount = 0

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const closeMenu = () => setOpen(false)

  const linkClass = ({ isActive }) =>
    isActive ? 'navbar__link navbar__link--active' : 'navbar__link'

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__container">
        {/* Mobile hamburger */}
        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <FiMenu />
        </button>

        {/* Left links */}
        <nav className="navbar__menu navbar__menu--left" aria-label="Primary">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/about" className={linkClass}>About</NavLink>
          <NavLink to="/product" className={linkClass}>Product</NavLink>
        </nav>

        {/* Center logo */}
        <Link to="/" className="navbar__logo" aria-label="Devguru Agarbatti home">
          <img src={logo} alt="Devguru Agarbatti" className="navbar__logo-img" />
        </Link>

        {/* Right links + buttons */}
        <div className="navbar__right">
          <nav className="navbar__menu navbar__menu--right" aria-label="Secondary">
            <NavLink to="/blog" className={linkClass}>Blog</NavLink>
            <NavLink to="/faq" className={linkClass}>FAQ</NavLink>
            <NavLink to="/contact" className={linkClass}>Contact</NavLink>
          </nav>

          <div className="navbar__actions">
            <Link to="/account" className="navbar__btn navbar__btn--account" aria-label="Account">
              <FiUser className="navbar__btn-icon" />
              <span className="navbar__btn-text">Account</span>
            </Link>

            <Link to="/cart" className="navbar__btn navbar__btn--cart" aria-label="Cart">
              <FiShoppingCart className="navbar__btn-icon" />
              <span className="navbar__btn-text">Add to Cart</span>
              <span className="navbar__badge">{cartCount}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`navbar__overlay ${open ? 'navbar__overlay--show' : ''}`}
        onClick={closeMenu}
      />

      <aside className={`navbar__drawer ${open ? 'navbar__drawer--open' : ''}`}>
        <div className="navbar__drawer-head">
          <img src={logo} alt="Devguru Agarbatti" className="navbar__drawer-logo" />
          <button
            type="button"
            className="navbar__drawer-close"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            <FiX />
          </button>
        </div>

        <nav className="navbar__drawer-links">
          <NavLink to="/" end className={linkClass} onClick={closeMenu}>Home</NavLink>
          <NavLink to="/about" className={linkClass} onClick={closeMenu}>About</NavLink>
          <NavLink to="/product" className={linkClass} onClick={closeMenu}>Product</NavLink>
          <NavLink to="/blog" className={linkClass} onClick={closeMenu}>Blog</NavLink>
          <NavLink to="/faq" className={linkClass} onClick={closeMenu}>FAQ</NavLink>
          <NavLink to="/contact" className={linkClass} onClick={closeMenu}>Contact</NavLink>
        </nav>

        <div className="navbar__drawer-actions">
          <Link to="/account" className="navbar__btn navbar__btn--account" onClick={closeMenu}>
            <FiUser className="navbar__btn-icon" />
            <span className="navbar__btn-text">Account</span>
          </Link>
          <Link to="/cart" className="navbar__btn navbar__btn--cart" onClick={closeMenu}>
            <FiShoppingCart className="navbar__btn-icon" />
            <span className="navbar__btn-text">Add to Cart</span>
            <span className="navbar__badge">{cartCount}</span>
          </Link>
        </div>
      </aside>
    </header>
  )
}

export default Navbar