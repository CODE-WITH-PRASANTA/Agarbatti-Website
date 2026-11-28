import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  FiHome,
  FiChevronRight,
  FiMinus,
  FiPlus,
  FiTrash2,
  FiArrowLeft,
  FiArrowRight,
  FiRefreshCw,
  FiShoppingCart,
  FiShoppingBag,
  FiLock,
  FiShield,
  FiTruck,
  FiHeadphones,
  FiThumbsUp,
  FiCheck,
  FiFeather,
  FiHeart,
} from 'react-icons/fi'
import './CartMain.css'

import product1 from '../../assets/bestsellers-1.jpeg'
import product2 from '../../assets/bestsellers-2.jpeg'
import product3 from '../../assets/bestsellers-3.jpeg'

/* ---------- Settings (edit these) ---------- */
const STORAGE_KEY = 'devguru_cart'
const MAX_QTY = 10
const FREE_SHIPPING_ABOVE = 499 // free shipping from this subtotal
const SHIPPING_FEE = 40 // charged below that. Set to 0 to always show "Free"

// Demo products. Replace with your real products or your cart context
const catalog = [
  { id: 1, name: 'Devguru Premium Agarbatti', fragrance: 'Sandalwood', tone: 'leaf', price: 120, image: product1 },
  { id: 2, name: 'Devguru Premium Agarbatti', fragrance: 'Rose', tone: 'rose', price: 100, image: product2 },
  { id: 3, name: 'Devguru Premium Dhoop', fragrance: 'Kasturi', tone: 'leaf', price: 150, image: product3 },
]

const defaultCart = [
  { id: 1, qty: 1 },
  { id: 2, qty: 1 },
]

const trust = [
  { icon: <FiShield />, title: 'Secure Payments', text: 'Your information is safe' },
  { icon: <FiTruck />, title: 'Free Shipping', text: `On orders above ₹${FREE_SHIPPING_ABOVE}` },
  { icon: <FiHeadphones />, title: '24/7 Support', text: 'We are here to help' },
  { icon: <FiThumbsUp />, title: 'Premium Quality', text: 'Pure & Long Lasting Fragrance' },
]

/* Price with a small gold rupee sign and clean even digits */
const Money = ({ value, className = '' }) => (
  <span className={`cartmain__money ${className}`}>
    <span className="cartmain__currency">₹</span>
    <span className="cartmain__amount">{value.toLocaleString('en-IN')}</span>
  </span>
)

const loadCart = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (e) {
    /* storage not available */
  }
  return defaultCart
}

const CartMain = () => {
  const [items, setItems] = useState(loadCart) // current (draft) cart
  const [saved, setSaved] = useState(loadCart) // last saved cart
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const showToast = (message) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2400)
  }

  /* ---------- Actions ---------- */
  const changeQty = (id, delta) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, qty: Math.min(MAX_QTY, Math.max(1, it.qty + delta)) } : it
      )
    )
  }

  const removeItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id))
    showToast('Item removed. Press Update Cart to save')
  }

  const updateCart = () => {
    setSaved(items)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (e) {
      /* storage not available */
    }
    showToast('Your cart has been updated')
  }

  /* ---------- Calculations ---------- */
  const lines = items
    .map((it) => {
      const product = catalog.find((p) => p.id === it.id)
      return product ? { ...product, qty: it.qty, total: product.price * it.qty } : null
    })
    .filter(Boolean)

  const subtotal = lines.reduce((sum, l) => sum + l.total, 0)
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE
  const total = subtotal + shipping
  const dirty = JSON.stringify(items) !== JSON.stringify(saved)
  const remaining = Math.max(0, FREE_SHIPPING_ABOVE - subtotal)
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_ABOVE) * 100))
  const itemCount = lines.reduce((sum, l) => sum + l.qty, 0)

  return (
    <section className="cartmain">
      <div className="cartmain__container">
        {/* Breadcrumb row */}
        <nav className="cartmain__crumbs" aria-label="Breadcrumb">
          <Link to="/" className="cartmain__crumb-link">
            <FiHome /> Home
          </Link>
          <FiChevronRight className="cartmain__crumb-sep" aria-hidden="true" />
          <span className="cartmain__crumb-current" aria-current="page">Cart</span>
        </nav>

        {lines.length > 0 ? (
          <div className="cartmain__layout">
            {/* ---------- Cart table ---------- */}
            <div className="cartmain__cart">
              <div className="cartmain__head" role="row">
                <span className="cartmain__head-cell cartmain__head-cell--product">Product</span>
                <span className="cartmain__head-cell">Price</span>
                <span className="cartmain__head-cell">Quantity</span>
                <span className="cartmain__head-cell">Total</span>
                <span className="cartmain__head-cell">Action</span>
              </div>

              <ul className="cartmain__list">
                {lines.map((line) => (
                  <li className="cartmain__row" key={line.id}>
                    <div className="cartmain__cell cartmain__cell--product">
                      <span className="cartmain__thumb">
                        <img src={line.image} alt={line.name} className="cartmain__img" />
                      </span>
                      <div className="cartmain__info">
                        <h3 className="cartmain__name">{line.name}</h3>
                        <span className={`cartmain__chip cartmain__chip--${line.tone}`}>
                          {line.tone === 'rose' ? <FiHeart /> : <FiFeather />}
                          Fragrance: {line.fragrance}
                        </span>
                      </div>
                    </div>

                    <div className="cartmain__cell cartmain__cell--price" data-label="Price">
                      <Money value={line.price} />
                    </div>

                    <div className="cartmain__cell cartmain__cell--qty" data-label="Quantity">
                      <div className="cartmain__stepper">
                        <button
                          type="button"
                          className="cartmain__step"
                          onClick={() => changeQty(line.id, -1)}
                          disabled={line.qty <= 1}
                          aria-label={`Decrease quantity of ${line.name}`}
                        >
                          <FiMinus />
                        </button>
                        <span className="cartmain__qty" aria-live="polite">{line.qty}</span>
                        <button
                          type="button"
                          className="cartmain__step"
                          onClick={() => changeQty(line.id, 1)}
                          disabled={line.qty >= MAX_QTY}
                          aria-label={`Increase quantity of ${line.name}`}
                        >
                          <FiPlus />
                        </button>
                      </div>
                    </div>

                    <div className="cartmain__cell cartmain__cell--total" data-label="Total">
                      <Money value={line.total} className="cartmain__money--strong" />
                    </div>

                    <div className="cartmain__cell cartmain__cell--action" data-label="Remove">
                      <button
                        type="button"
                        className="cartmain__remove"
                        onClick={() => removeItem(line.id)}
                        aria-label={`Remove ${line.name} from cart`}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="cartmain__actions">
                <Link to="/product" className="cartmain__btn cartmain__btn--outline">
                  <FiArrowLeft /> Continue Shopping
                </Link>

                <button
                  type="button"
                  className="cartmain__btn cartmain__btn--outline cartmain__btn--update"
                  onClick={updateCart}
                  disabled={!dirty}
                >
                  <FiRefreshCw /> Update Cart
                </button>
              </div>
            </div>

            {/* ---------- Order summary ---------- */}
            <aside className="cartmain__summary">
              <div className="cartmain__summary-head">
                <FiShoppingCart className="cartmain__summary-icon" />
                <h2 className="cartmain__summary-title">Order Summary</h2>
              </div>

              <div className="cartmain__summary-body">
                <div className="cartmain__line">
                  <span>
                    Subtotal <span className="cartmain__count">{itemCount} item{itemCount === 1 ? '' : 's'}</span>
                  </span>
                  <span className="cartmain__line-value">
                    <Money value={subtotal} />
                  </span>
                </div>

                <div className="cartmain__line">
                  <span>Shipping</span>
                  <span
                    className={`cartmain__line-value ${
                      shipping === 0 ? 'cartmain__line-value--free' : ''
                    }`}
                  >
                    {shipping === 0 ? 'Free' : <Money value={shipping} />}
                  </span>
                </div>

                {SHIPPING_FEE > 0 && shipping > 0 && (
                  <div className="cartmain__free">
                    <p className="cartmain__free-text">
                      Add <strong><Money value={remaining} /></strong> more for free shipping
                    </p>
                    <span className="cartmain__free-bar">
                      <span className="cartmain__free-fill" style={{ width: `${progress}%` }} />
                    </span>
                  </div>
                )}

                <div className="cartmain__total">
                  <span className="cartmain__total-label">Total</span>
                  <span className="cartmain__total-value">
                    <Money value={total} className="cartmain__money--big" />
                  </span>
                </div>

                <Link to="/checkout" className="cartmain__checkout">
                  <FiLock className="cartmain__checkout-lock" />
                  Proceed to Checkout
                  <FiArrowRight />
                </Link>

                <div className="cartmain__or">
                  <span>or</span>
                </div>

                <Link to="/product" className="cartmain__continue">
                  <FiShoppingBag /> Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        ) : (
          <div className="cartmain__empty">
            <span className="cartmain__empty-icon">
              <FiShoppingCart />
            </span>
            <h2 className="cartmain__empty-title">Your cart is empty</h2>
            <p className="cartmain__empty-text">
              Looks like you have not added any fragrance yet. Explore our collection and light a
              stick.
            </p>
            <div className="cartmain__empty-actions">
              <Link to="/product" className="cartmain__checkout cartmain__checkout--small">
                <FiShoppingBag /> Shop Now
              </Link>
              {dirty && (
                <button
                  type="button"
                  className="cartmain__btn cartmain__btn--outline"
                  onClick={updateCart}
                >
                  <FiRefreshCw /> Update Cart
                </button>
              )}
            </div>
          </div>
        )}

        {/* ---------- Trust strip ---------- */}
        <ul className="cartmain__trust">
          {trust.map((t) => (
            <li className="cartmain__trust-item" key={t.title}>
              <span className="cartmain__trust-icon">{t.icon}</span>
              <span className="cartmain__trust-text">
                <strong className="cartmain__trust-title">{t.title}</strong>
                <span className="cartmain__trust-desc">{t.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Message */}
      <div className={`cartmain__toast ${toast ? 'cartmain__toast--show' : ''}`} role="status" aria-live="polite">
        <FiCheck className="cartmain__toast-icon" />
        {toast}
      </div>
    </section>
  )
}

export default CartMain