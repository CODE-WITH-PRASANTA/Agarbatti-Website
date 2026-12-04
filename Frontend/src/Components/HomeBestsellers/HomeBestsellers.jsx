import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiClock, FiDroplet, FiFeather, FiPackage, FiShoppingCart } from 'react-icons/fi'
import './HomeBestsellers.css'
import {
  MAX_CART_ITEM_QTY,
  getCartQtyMap,
  updateProductCartQty,
} from '../../utils/cart'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')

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

const mapBestSeller = (p) => {
  const mrp = Number(p.price) || 0
  const discount = Math.min(100, Math.max(0, Number(p.discount) || 0))
  const price = Math.round(mrp * (1 - discount / 100))
  const imgs = Array.isArray(p.images) ? p.images.map(resolveMediaUrl).filter(Boolean) : []
  const mainImg = imgs[0] || ''
  const hoverImg = imgs[1] || mainImg
  const badge =
    discount > 0 && p.isBestSeller
      ? `${discount}% off • Best Seller`
      : discount > 0
        ? `${discount}% off`
        : p.isBestSeller
          ? 'Best Seller'
          : ''

  return {
    id: p._id,
    slug: p.slug || toProductSlug(p.title),
    category: p.category?.name || '',
    name: p.title || '',
    sub: p.subtitle || '',
    sticks: p.sticks || '',
    time: p.duration || '',
    type: p.madeIn || '',
    scent: p.fragrance || '',
    price,
    mrp,
    discount,
    badge,
    image: mainImg,
    hoverImage: hoverImg,
    stock: Number(p.stock ?? 0),
    soldOut: Number(p.stock ?? 0) <= 0,
  }
}

const formatPrice = (n) =>
  `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const HomeBestsellers = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [cartQtyMap, setCartQtyMap] = useState(() => getCartQtyMap())

  useEffect(() => {
    const syncCartState = () => setCartQtyMap(getCartQtyMap())
    window.addEventListener('devguru-store-updated', syncCartState)
    window.addEventListener('storage', syncCartState)
    return () => {
      window.removeEventListener('devguru-store-updated', syncCartState)
      window.removeEventListener('storage', syncCartState)
    }
  }, [])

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

  const handleCartDelta = (product, delta) => {
    updateProductCartQty({ product, delta, apiUrl: API_URL })
    setCartQtyMap(getCartQtyMap())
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
              const cartQty = cartQtyMap[p.id] || 0
              const maxQty =
                p.stock > 0
                  ? Math.min(MAX_CART_ITEM_QTY, p.stock)
                  : MAX_CART_ITEM_QTY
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
                    {p.image && (
                      <img
                        src={p.image}
                        alt={p.name}
                        className="homebestsellers__img homebestsellers__img--main"
                        loading="lazy"
                      />
                    )}
                    {p.hoverImage && (
                      <img
                        src={p.hoverImage}
                        alt=""
                        aria-hidden="true"
                        className="homebestsellers__img homebestsellers__img--hover"
                        loading="lazy"
                      />
                    )}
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
                    {p.category && (
                      <span className="homebestsellers__category">{p.category}</span>
                    )}

                    <h3 className="homebestsellers__name" title={p.name}>
                      <Link to={detailPath} className="homebestsellers__name-link">
                        {p.name}
                      </Link>
                    </h3>
                    {p.sub && <p className="homebestsellers__sub">{p.sub}</p>}

                    {(p.sticks || p.time || p.type || p.scent) && (
                      <ul className="homebestsellers__meta">
                        {p.sticks && (
                          <li>
                            <FiPackage className="homebestsellers__meta-icon" />
                            <span>{p.sticks}</span>
                          </li>
                        )}
                        {p.time && (
                          <li>
                            <FiClock className="homebestsellers__meta-icon" />
                            <span>{p.time}</span>
                          </li>
                        )}
                        {p.type && (
                          <li>
                            <FiFeather className="homebestsellers__meta-icon" />
                            <span>{p.type}</span>
                          </li>
                        )}
                        {p.scent && (
                          <li>
                            <FiDroplet className="homebestsellers__meta-icon" />
                            <span>{p.scent}</span>
                          </li>
                        )}
                      </ul>
                    )}

                    <div className="homebestsellers__price-row">
                      <span className="homebestsellers__price">{formatPrice(p.price)}</span>
                      {p.mrp > p.price && (
                        <span className="homebestsellers__mrp">{formatPrice(p.mrp)}</span>
                      )}
                    </div>

                    {p.badge && <span className="homebestsellers__badge">{p.badge}</span>}

                    {!p.soldOut && cartQty > 0 ? (
                      <div
                        className="homebestsellers__qty"
                        role="group"
                        aria-label={`${p.name} quantity in cart`}
                      >
                        <button
                          type="button"
                          className="homebestsellers__qty-btn"
                          onClick={() => handleCartDelta(p, -1)}
                          aria-label={`Decrease ${p.name} quantity`}
                        >
                          −
                        </button>
                        <span className="homebestsellers__qty-value" aria-live="polite">
                          {cartQty}
                        </span>
                        <button
                          type="button"
                          className="homebestsellers__qty-btn"
                          onClick={() => handleCartDelta(p, 1)}
                          disabled={cartQty >= maxQty}
                          aria-label={`Increase ${p.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="homebestsellers__btn"
                        disabled={p.soldOut}
                        onClick={() => handleCartDelta(p, 1)}
                      >
                        {p.soldOut ? (
                          'Sold out'
                        ) : (
                          <>
                            <FiShoppingCart className="homebestsellers__btn-icon" /> Add to cart
                          </>
                        )}
                      </button>
                    )}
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
