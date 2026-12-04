
import { useState, useEffect, useSyncExternalStore } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
} from "react-icons/fi";

import "./Navbar.css";
import logo from "../../assets/Devguru.png";

const CART_KEY = "devguru_cart";
const WISHLIST_KEY = "devguru_wishlist";
const ACCOUNT_KEY = "devguruAccountUser";

const subscribeStore = (callback) => {
  window.addEventListener("devguru-store-updated", callback);
  window.addEventListener("storage", callback);
  window.addEventListener("focus", callback);

  return () => {
    window.removeEventListener("devguru-store-updated", callback);
    window.removeEventListener("storage", callback);
    window.removeEventListener("focus", callback);
  };
};

const getStoreSnapshot = () => {
  const rawCart = localStorage.getItem(CART_KEY) || "[]";
  const rawWish = localStorage.getItem(WISHLIST_KEY) || "[]";
  const rawUser = localStorage.getItem(ACCOUNT_KEY) || "";

  return `${rawCart}|${rawWish}|${rawUser}`;
};

const parseSnapshot = (snapshot) => {
  let cartCount = 0;
  let wishlistCount = 0;
  let user = null;

  const parts = snapshot.split("|");

  try {
    const parsedCart = JSON.parse(parts[0] || "[]");

    if (Array.isArray(parsedCart)) {
      cartCount = parsedCart.reduce(
        (sum, item) => sum + (Number(item.qty) || 1),
        0
      );
    }
  } catch {
    // Ignore invalid cart data
  }

  try {
    const parsedWish = JSON.parse(parts[1] || "[]");

    if (Array.isArray(parsedWish)) {
      wishlistCount = parsedWish.length;
    }
  } catch {
    // Ignore invalid wishlist data
  }

  try {
    const rawUser = parts.slice(2).join("|");

    if (rawUser) {
      user = JSON.parse(rawUser);
    }
  } catch {
    // Ignore invalid account data
  }

  return { cartCount, wishlistCount, user };
};

const Navbar = () => {
  const { pathname } = useLocation();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const snapshot = useSyncExternalStore(
    subscribeStore,
    getStoreSnapshot,
    () => "[]|[]|"
  );

  const store = parseSnapshot(snapshot);

  useEffect(() => {
    window.dispatchEvent(new Event("devguru-store-updated"));
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);

    onScroll();

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  const linkClass = ({ isActive }) =>
    isActive
      ? "navbar__link navbar__link--active"
      : "navbar__link";

  const loginLabel = store.user?.name
    ? store.user.name.trim().split(/\s+/)[0]
    : "Login";

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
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

        {/* Left navigation */}
        <nav
          className="navbar__menu navbar__menu--left"
          aria-label="Primary"
        >
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>

          <NavLink to="/product" className={linkClass}>
            Product
          </NavLink>
        </nav>

        {/* Center logo */}
        <Link
          to="/"
          className="navbar__logo"
          aria-label="Devguru Agarbatti home"
        >
          <img
            src={logo}
            alt="Devguru Agarbatti"
            className="navbar__logo-img"
          />
        </Link>

        {/* Right navigation */}
        <div className="navbar__right">
          <nav
            className="navbar__menu navbar__menu--right"
            aria-label="Secondary"
          >
            <NavLink to="/blog" className={linkClass}>
              Blog
            </NavLink>

            <NavLink to="/faq" className={linkClass}>
              FAQ
            </NavLink>

            <NavLink to="/contact" className={linkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Navbar actions */}
          <div className="navbar__actions">

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="navbar__btn navbar__btn--icon navbar__btn--wishlist"
              aria-label={`Wishlist (${store.wishlistCount})`}
              title="Wishlist"
            >
              <FiHeart className="navbar__btn-icon" />

              <span className="navbar__badge navbar__badge--corner">
                {store.wishlistCount}
              </span>
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="navbar__btn navbar__btn--icon navbar__btn--cart"
              aria-label={`Cart (${store.cartCount})`}
              title="Cart"
            >
              <FiShoppingCart className="navbar__btn-icon" />

              <span className="navbar__badge navbar__badge--corner">
                {store.cartCount}
              </span>
            </Link>

            {/* Account / Login */}
            <Link
              to={store.user ? "/profile" : "/login"}
              className="navbar__btn navbar__btn--account"
              aria-label={
                store.user
                  ? `Account (${loginLabel})`
                  : "Login"
              }
              title={store.user ? `Account (${loginLabel})` : "Login"}
            >
              <FiUser className="navbar__btn-icon" />

              <span className="navbar__btn-text">
                {loginLabel}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile overlay */}
      <div
        className={`navbar__overlay ${
          open ? "navbar__overlay--show" : ""
        }`}
        onClick={closeMenu}
      />

      {/* Mobile drawer */}
      <aside
        className={`navbar__drawer ${
          open ? "navbar__drawer--open" : ""
        }`}
      >
        <div className="navbar__drawer-head">
          <img
            src={logo}
            alt="Devguru Agarbatti"
            className="navbar__drawer-logo"
          />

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
          <NavLink to="/" end className={linkClass} onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/about" className={linkClass} onClick={closeMenu}>
            About
          </NavLink>

          <NavLink to="/product" className={linkClass} onClick={closeMenu}>
            Product
          </NavLink>

          <NavLink to="/blog" className={linkClass} onClick={closeMenu}>
            Blog
          </NavLink>

          <NavLink to="/faq" className={linkClass} onClick={closeMenu}>
            FAQ
          </NavLink>

          <NavLink to="/contact" className={linkClass} onClick={closeMenu}>
            Contact
          </NavLink>
        </nav>

        {/* Mobile actions */}
        <div className="navbar__drawer-actions">

          <Link
            to="/wishlist"
            className="navbar__btn navbar__btn--account"
            onClick={closeMenu}
          >
            <FiHeart className="navbar__btn-icon" />
            <span className="navbar__btn-text">Wishlist</span>
            <span className="navbar__badge">
              {store.wishlistCount}
            </span>
          </Link>

          <Link
            to="/cart"
            className="navbar__btn navbar__btn--cart"
            onClick={closeMenu}
          >
            <FiShoppingCart className="navbar__btn-icon" />
            <span className="navbar__btn-text">Cart</span>
            <span className="navbar__badge">
              {store.cartCount}
            </span>
          </Link>

          <Link
            to={store.user ? "/profile" : "/login"}
            className="navbar__btn navbar__btn--account"
            onClick={closeMenu}
          >
            <FiUser className="navbar__btn-icon" />

            <span className="navbar__btn-text">
              {loginLabel}
            </span>
          </Link>
        </div>
      </aside>
    </header>
  );
};

export default Navbar;
