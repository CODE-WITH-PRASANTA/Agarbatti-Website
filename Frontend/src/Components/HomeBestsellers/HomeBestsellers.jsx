import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiClock, FiDroplet, FiFeather, FiPackage, FiShoppingCart, FiCheck } from 'react-icons/fi'
import './HomeBestsellers.css'
import fallbackImg from '../../assets/WhatsApp Image 2026-11-27 at 12.05.01.jpeg'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const CART_KEY = 'devguru_cart'

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const toProductSlug = (name) =>
  String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const mapBestSeller = (p) => {
  const mrp = Number(p.price) || 0
  const discount = Math.min(100, Math.max(0, Number(p.discount) || 0))
  const price = Math.round(mrp * (1 - discount / 100))
  const imgs = Array.isArray(p.images) ? p.images.map(resolveMediaUrl).filter(Boolean) : []
  const mainImg = imgs[0] || fallbackImg
  const hoverImg = imgs[1] || mainImg

  return {
    id: p._id,
    slug: p.slug || toProductSlug(p.title),
    category: p.category?.name || 'Agarbatti',
    name: p.title || 'Devguru Fragrance',
    sub: p.subtitle || p.madeIn || 'Devguru Handcrafted',
    sticks: p.sticks || `${p.minOrderQuantity || 1} Pack`,
    time: p.duration || 'Long Lasting',
    type: p.fragrance || 'Natural',
    scent: p.fragrance || p.category?.name || 'Pure Aroma',
    price,
    mrp,
    discount,
    badge: discount > 0 ? `${discount}% off • Best Seller` : 'Best Seller',
    image: mainImg,
    hoverImage: hoverImg,
    soldOut: Number(p.stock ?? 0) <= 0,
  }
}

const formatPrice = (n) =>
  `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const HomeBestsellers = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [added, setAdded] = useState([])

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true

    fetch(`${API_URL}/products?status=Active&bestSeller=true`)
      .then((res) => res.json().catch(() => null))
      .then((result) => {
        if (!active) return
        if (result?.success && Array.isArray(result.data)) {
          setProducts(result.data.map(mapBestSeller))
        }
      })
      .catch(() => {
        /* ignore offline error */
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleAdd = (product) => {
    const currentCart = readStoredCart()
    const existing = currentCart.find((c) => c.id === product.id)
    const nextCart = existing
      ? currentCart.map((c) =>
          c.id === product.id ? { ...c, qty: (Number(c.qty) || 1) + 1 } : c
        )
      : [
          ...currentCart,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            fragrance: product.scent || product.category || 'Natural',
            price: Number(product.price) || 0,
            image: product.image || '',
            qty: 1,
          },
        ]

    try {
      localStorage.setItem(CART_KEY, JSON.stringify(nextCart))
      window.dispatchEvent(new Event('devguru-store-updated'))
    } catch {
      /* storage unavailable */
    }

    setAdded((prev) => (prev.includes(product.id) ? prev : [...prev, product.id]))
    setTimeout(() => {
      setAdded((prev) => prev.filter((x) => x !== product.id))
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

        {/* Dynamic Best Seller Cards */}
        {loading ? (
          <div className="homebestsellers__status">Loading bestseller fragrances...</div>
        ) : products.length === 0 ? (
          <div className="homebestsellers__status">
            No bestseller products highlighted yet. Browse our full collection below.
          </div>
        ) : (
          <div className="homebestsellers__grid">
            {products.map((p) => {
              const isAdded = added.includes(p.id)
              const detailPath = p.slug ? `/product/${p.slug}` : '/product'

              return (
                <article
                  key={p.id}
                  className={`homebestsellers__card ${
                    p.soldOut ? 'homebestsellers__card--soldout' : ''
                  }`}
                >
                  {/* Image */}
                  <Link to={detailPath} className="homebestsellers__media" aria-label={p.name}>
                    <img
                      src={p.image}
                      alt={p.name}
                      className="homebestsellers__img homebestsellers__img--main"
                      loading="lazy"
                    />
                    <img
                      src={p.hoverImage}
                      alt=""
                      aria-hidden="true"
                      className="homebestsellers__img homebestsellers__img--hover"
                      loading="lazy"
                    />
                    <span className="homebestsellers__shade" aria-hidden="true" />

                    {!p.soldOut && p.discount > 0 && (
                      <span className="homebestsellers__off">{p.discount}% OFF</span>
                    )}

                    {p.soldOut ? (
                      <span className="homebestsellers__sold-tag">Sold out</span>
                    ) : (
                      <span className="homebestsellers__view">Quick View</span>
                    )}
                  </Link>

                  {/* Body */}
                  <div className="homebestsellers__body">
                    <span className="homebestsellers__category">{p.category}</span>

                    <h3 className="homebestsellers__name" title={p.name}>
                      <Link to={detailPath} className="homebestsellers__name-link">
                        {p.name}
                      </Link>
                    </h3>
                    <p className="homebestsellers__sub">{p.sub}</p>

                    <ul className="homebestsellers__meta">
                      <li>
                        <FiPackage className="homebestsellers__meta-icon" />
                        <span>{p.sticks}</span>
                      </li>
                      <li>
                        <FiClock className="homebestsellers__meta-icon" />
                        <span>{p.time}</span>
                      </li>
                      <li>
                        <FiFeather className="homebestsellers__meta-icon" />
                        <span>{p.type}</span>
                      </li>
                      <li>
                        <FiDroplet className="homebestsellers__meta-icon" />
                        <span>{p.scent}</span>
                      </li>
                    </ul>

                    <div className="homebestsellers__price-row">
                      <span className="homebestsellers__price">{formatPrice(p.price)}</span>
                      {p.mrp > p.price && (
                        <span className="homebestsellers__mrp">{formatPrice(p.mrp)}</span>
                      )}
                    </div>

                    <span className="homebestsellers__badge">{p.badge}</span>

                    <button
                      type="button"
                      className={`homebestsellers__btn ${isAdded ? 'homebestsellers__btn--added' : ''}`}
                      disabled={p.soldOut}
                      onClick={() => handleAdd(p)}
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
        )}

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
