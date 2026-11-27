import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiClock, FiDroplet, FiFeather, FiPackage, FiShoppingCart, FiCheck } from 'react-icons/fi'
import './HomeBestsellers.css'

import b1 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.01.jpeg'
import b2 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.02.jpeg'
import b3 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.04.jpeg'
import b4 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.06.jpeg'
import b5 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.07.jpeg'
import b6 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.09.jpeg'
import b7 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.11.jpeg'
import b8 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.15.jpeg'

const images = [b1, b2, b3, b4, b5, b6, b7, b8]

// Edit names, prices and details here
const products = [
  { id: 1, category: 'Gift Set', name: 'Devguru Pooja Gift Set', sub: 'Agarbatti', sticks: '90 Sticks', time: '2 hours+', type: 'Nostalgia', scent: 'Home fragrance', price: 475, mrp: 600, badge: 'Flash Sale Price', flash: true },
  { id: 2, category: 'Dhoop Sticks', name: 'Bulgarian Rose', sub: 'Premium Long Dhoop', sticks: '20 Sticks', time: '90 minutes', type: 'Bamboo less', scent: 'Rose', price: 165.75, mrp: 195, badge: '15% off • Black Friday' },
  { id: 3, category: 'Gift Set', name: 'Festive Mini Gift Box', sub: 'Festival Gifting', sticks: '7 Gift Sticks', time: '2 hours+', type: 'Festival', scent: 'Multiple', price: 1199, mrp: 2499, badge: 'Limited Time Offer' },
  { id: 4, category: 'Gift Set', name: 'Divine Dhoop & Cones Set', sub: 'Dhoop Sticks', sticks: '120 Sticks', time: '2 hours+', type: 'Festival', scent: 'Multiple', price: 1399, mrp: 1899, badge: 'Limited Time Offer' },
  { id: 5, category: 'Dhoop Sticks', name: 'Intense Musk', sub: 'Premium Long Dhoop', sticks: '20 Sticks', time: '90 minutes', type: 'Bamboo less', scent: 'Musk', price: 165.75, mrp: 195, badge: '15% off • Black Friday' },
  { id: 6, category: 'Dhoop Sticks', name: 'Golden Nectar', sub: 'Premium Long Dhoop', sticks: '20 Sticks', time: '90 minutes', type: 'Bamboo less', scent: 'Oudh & Vanilla', price: 165.75, mrp: 195, badge: '15% off • Black Friday' },
  { id: 7, category: 'Dhoop Sticks', name: 'Tree of Life', sub: 'Premium Long Dhoop', sticks: '20 Sticks', time: '90 minutes', type: 'Bamboo less', scent: 'Sandalwood', price: 165.75, mrp: 195, badge: '15% off • Black Friday' },
  { id: 8, category: 'Agarbatti', name: 'Mysore Kasturi', sub: 'Premiere Collection', sticks: '40 Sticks', time: '75 minutes', type: 'Natural', scent: 'Kasturi', price: 85, mrp: 100, badge: '15% off • Black Friday' },
  { id: 9, category: 'Gift Set', name: 'Morning Aarti 6 in 1 Set', sub: 'Agarbatti', sticks: '90 Sticks', time: '2 hours+', type: 'Nostalgia', scent: 'Multiple', price: 510, mrp: 600, badge: '15% off • Black Friday' },
  { id: 10, category: 'Agarbatti', name: 'Pure Chandan', sub: 'Aangan Series', sticks: '9-10 Sticks', time: '2.5 hours', type: 'Natural', scent: 'Sandalwood', price: 76.5, mrp: 90, badge: '15% off • Black Friday', soldOut: true },
  { id: 11, category: 'Sambrani Cups', name: 'Havan Sambrani Cups', sub: 'Havan Cup', sticks: '12 Cups', time: '20 Minutes', type: 'Natural', scent: 'Sambrani', price: 127.5, mrp: 150, badge: '15% off • Black Friday' },
  { id: 12, category: 'Dhoop Sticks', name: 'Gulabi Chandan', sub: 'Premium Dhoop Sticks', sticks: '20 Sticks', time: '45 minutes', type: 'Bamboo less', scent: 'Rose', price: 63.75, mrp: 75, badge: '15% off • Black Friday' },
].map((p, i) => ({
  ...p,
  image: images[i % images.length],
  hoverImage: images[(i + 3) % images.length],
}))

const formatPrice = (n) =>
  `Rs. ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const pad = (n) => String(n).padStart(2, '0')

const HomeBestsellers = () => {
  const [timeLeft, setTimeLeft] = useState(9 * 3600 + 28 * 60 + 25)
  const [added, setAdded] = useState([])

  // flash sale countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 24 * 3600))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = Math.floor(timeLeft / 3600)
  const minutes = Math.floor((timeLeft % 3600) / 60)
  const seconds = timeLeft % 60

  const handleAdd = (id) => {
    setAdded((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setTimeout(() => {
      setAdded((prev) => prev.filter((x) => x !== id))
    }, 1800)
  }

  return (
    <section className="homebestsellers">
      <div className="homebestsellers__container">
        {/* Heading */}
        <div className="homebestsellers__head">
          <span className="homebestsellers__eyebrow">Devguru Agarbatti</span>
          <h2 className="homebestsellers__title">Our Bestsellers</h2>
          <div className="homebestsellers__divider" aria-hidden="true">
            <span className="homebestsellers__divider-line" />
            <span className="homebestsellers__divider-diamond" />
            <span className="homebestsellers__divider-line" />
          </div>
          <p className="homebestsellers__lead">
            Loved by thousands of homes. Pure fragrance, handcrafted with devotion.
          </p>
        </div>

        {/* Cards */}
        <div className="homebestsellers__grid">
          {products.map((p) => {
            const off = Math.round(((p.mrp - p.price) / p.mrp) * 100)
            const isAdded = added.includes(p.id)

            return (
              <article
                key={p.id}
                className={`homebestsellers__card ${p.flash ? 'homebestsellers__card--flash' : ''} ${
                  p.soldOut ? 'homebestsellers__card--soldout' : ''
                }`}
              >
                {/* Image */}
                <Link to="/product" className="homebestsellers__media" aria-label={p.name}>
                  <img src={p.image} alt={p.name} className="homebestsellers__img homebestsellers__img--main" loading="lazy" />
                  <img src={p.hoverImage} alt="" aria-hidden="true" className="homebestsellers__img homebestsellers__img--hover" loading="lazy" />
                  <span className="homebestsellers__shade" aria-hidden="true" />

                  {!p.soldOut && <span className="homebestsellers__off">{off}% OFF</span>}

                  {p.flash && (
                    <span className="homebestsellers__flash-tag">
                      <span className="homebestsellers__flash-label">Flash Sale</span>
                      <span className="homebestsellers__flash-price">{formatPrice(p.price)}</span>
                    </span>
                  )}

                  {p.soldOut && <span className="homebestsellers__sold-tag">Sold out</span>}

                  {!p.flash && !p.soldOut && (
                    <span className="homebestsellers__view">Quick View</span>
                  )}

                  {/* Timer sits on the image so every card keeps the same height */}
                  {p.flash && (
                    <span className="homebestsellers__timer">
                      <span className="homebestsellers__timer-label">Deal ends in</span>
                      <span className="homebestsellers__timer-boxes">
                        <span className="homebestsellers__timer-box">{pad(hours)}</span>
                        <span className="homebestsellers__timer-colon">:</span>
                        <span className="homebestsellers__timer-box">{pad(minutes)}</span>
                        <span className="homebestsellers__timer-colon">:</span>
                        <span className="homebestsellers__timer-box">{pad(seconds)}</span>
                      </span>
                    </span>
                  )}
                </Link>

                {/* Body */}
                <div className="homebestsellers__body">
                  <span className="homebestsellers__category">{p.category}</span>

                  <h3 className="homebestsellers__name" title={p.name}>
                    <Link to="/product" className="homebestsellers__name-link">{p.name}</Link>
                  </h3>
                  <p className="homebestsellers__sub">{p.sub}</p>

                  <ul className="homebestsellers__meta">
                    <li><FiPackage className="homebestsellers__meta-icon" /><span>{p.sticks}</span></li>
                    <li><FiClock className="homebestsellers__meta-icon" /><span>{p.time}</span></li>
                    <li><FiFeather className="homebestsellers__meta-icon" /><span>{p.type}</span></li>
                    <li><FiDroplet className="homebestsellers__meta-icon" /><span>{p.scent}</span></li>
                  </ul>

                  <div className="homebestsellers__price-row">
                    <span className="homebestsellers__price">{formatPrice(p.price)}</span>
                    <span className="homebestsellers__mrp">{formatPrice(p.mrp)}</span>
                  </div>

                  <span className="homebestsellers__badge">{p.badge}</span>

                  <button
                    type="button"
                    className={`homebestsellers__btn ${isAdded ? 'homebestsellers__btn--added' : ''}`}
                    disabled={p.soldOut}
                    onClick={() => handleAdd(p.id)}
                  >
                    {p.soldOut ? (
                      'Sold out'
                    ) : isAdded ? (
                      <>
                        <FiCheck className="homebestsellers__btn-icon" /> Added
                      </>
                    ) : (
                      <>
                        <FiShoppingCart className="homebestsellers__btn-icon" /> Add to cart
                      </>
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        {/* View all */}
        <div className="homebestsellers__more">
          <Link to="/product" className="homebestsellers__more-btn">
            View all
          </Link>
        </div>
      </div>
    </section>
  )
}

export default HomeBestsellers