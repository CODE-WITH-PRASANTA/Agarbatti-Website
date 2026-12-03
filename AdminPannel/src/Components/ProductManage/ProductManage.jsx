import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './ProductManage.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const PRODUCTS_URL = `${API_URL}/products`
const CATEGORIES_URL = `${API_URL}/categories`

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const parseJsonResponse = async (res, fallbackMessage) => {
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || fallbackMessage)
  }
  return data
}

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */
const ICON_PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  filter: <path d="M3 5h18l-7 8v6l-4-2v-4z" />,
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6l1 14h10l1-14" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12 5 5 9-10" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  cart: (
    <>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h3l2.5 12h11L21 7H6" />
    </>
  ),
  box: (
    <>
      <path d="M12 2 3 7v10l9 5 9-5V7z" />
      <path d="M3 7l9 5 9-5M12 12v10" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 20h16" />
    </>
  ),
  warning: (
    <>
      <path d="M12 3 2 20h20z" />
      <path d="M12 10v5M12 18h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
}

const ProductManageIcon = ({ name, size = 18 }) => (
  <svg
    className="ProductManage-icon"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {ICON_PATHS[name]}
  </svg>
)

const ProductManageStar = ({ size = 15 }) => (
  <svg
    className="ProductManage-starIcon"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
  </svg>
)

const ProductManageLotus = () => (
  <svg className="ProductManage-lotus" viewBox="0 0 64 64" aria-hidden="true">
    <g strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 52C16 52 6 44 4 33c12 0 22 6 28 19z" fill="#f6e9ff" stroke="#5b1f6e" />
      <path d="M32 52c16 0 26-8 28-19-12 0-22 6-28 19z" fill="#f6e9ff" stroke="#5b1f6e" />
      <path d="M32 51C20 47 12 37 12 24c10 2 18 12 20 27z" fill="#ead3fa" stroke="#5b1f6e" />
      <path d="M32 51c12-4 20-14 20-27-10 2-18 12-20 27z" fill="#ead3fa" stroke="#5b1f6e" />
      <path d="M32 51C24 42 24 28 32 12c8 16 8 30 0 39z" fill="#f4c969" stroke="#b9822a" />
      <path d="M18 57h28" stroke="#d9a441" />
    </g>
  </svg>
)

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const CATEGORY_EMOJI = {
  Premium: '🪔',
  Floral: '🌹',
  Religious: '🕯️',
  Aromatic: '🪻',
  Woody: '🪵',
  Herbal: '🌿',
}

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'stock-asc', label: 'Lowest Stock' },
]

const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5 / page' },
  { value: 10, label: '10 / page' },
  { value: 20, label: '20 / page' },
]

const STATUS_FILTER_OPTIONS = [
  { value: 'All Status', label: 'All Status' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
]

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`

const formatCompact = (n) => {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')}K`
  return String(n)
}

const formatReviews = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n))

const stripHtml = (html) => {
  const el = document.createElement('div')
  el.innerHTML = html || ''
  return (el.textContent || '').replace(/\s+/g, ' ').trim()
}

// basic sanitiser so pasted html cannot run scripts
const sanitizeHtml = (html) => {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  doc.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach((n) => n.remove())
  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on') || /javascript:/i.test(attr.value)) el.removeAttribute(attr.name)
    })
  })
  return doc.body.innerHTML
}

const getPageList = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 3) return [1, 2, 3, '…', total]
  if (current >= total - 2) return [1, '…', total - 2, total - 1, total]
  return [1, '…', current, '…', total]
}

const useOutsideClick = (ref, handler, active = true) => {
  useEffect(() => {
    if (!active) return undefined
    const listener = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handler()
    }
    document.addEventListener('mousedown', listener)
    document.addEventListener('touchstart', listener)
    return () => {
      document.removeEventListener('mousedown', listener)
      document.removeEventListener('touchstart', listener)
    }
  }, [ref, handler, active])
}

const slug = (c) => String(c || '').toLowerCase()

const mapApiProduct = (p) => ({
  id: p._id,
  _id: p._id,
  name: p.title || '',
  short: stripHtml(p.description || '').slice(0, 60),
  description: p.description || '',
  cat: p.category?.name || 'Uncategorized',
  categoryId: p.category?._id || p.category || '',
  price: Number(p.price) || 0,
  discount: Number(p.discount) || 0,
  stock: Number(p.stock ?? 0),
  minOrderQuantity: Number(p.minOrderQuantity ?? 1),
  rating: Number(p.rating) || 0,
  reviews: Number(p.reviews) || 0,
  views: Number(p.views) || 0,
  status: p.status === 'Inactive' ? 'Inactive' : 'Active',
  isBestSeller: Boolean(p.isBestSeller),
  image:
    Array.isArray(p.images) && p.images[0] ? resolveMediaUrl(p.images[0]) : '',
  raw: p,
})

/* ------------------------------------------------------------------ */
/*  Custom dropdown                                                    */
/* ------------------------------------------------------------------ */
const ProductManageDropdown = ({ value, options, onChange, className = '', ariaLabel, align = 'left' }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)

  const current = options.find((o) => o.value === value)

  const onKey = (e) => {
    if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div className={`ProductManage-dropdown ${className}`} ref={ref} onKeyDown={onKey}>
      <button
        type="button"
        className={`ProductManage-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className="ProductManage-dropdownValue">{current ? current.label : 'Select'}</span>
        <ProductManageIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`ProductManage-dropdownMenu is-${align}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`ProductManage-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <ProductManageIcon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Modal shell                                                        */
/* ------------------------------------------------------------------ */
const ProductManageModal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div className="ProductManage-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ProductManage-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="ProductManage-modalHeader">
          <div>
            <h2 className="ProductManage-modalTitle">{title}</h2>
            {subtitle && <p className="ProductManage-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="ProductManage-modalClose" onClick={onClose} aria-label="Close">
            <ProductManageIcon name="close" />
          </button>
        </header>
        <div className="ProductManage-modalBody">{children}</div>
        {footer && <footer className="ProductManage-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Product thumbnail                                                  */
/* ------------------------------------------------------------------ */
const ProductManageThumb = ({ product, large = false }) => (
  <div className={`ProductManage-thumb is-${slug(product.cat)} ${large ? 'is-large' : ''}`}>
    {product.image ? (
      <img src={product.image} alt={product.name} />
    ) : (
      <span className="ProductManage-thumbEmoji" aria-hidden="true">
        {CATEGORY_EMOJI[product.cat] || '🪔'}
      </span>
    )}
  </div>
)

/* ------------------------------------------------------------------ */
/*  View modal                                                         */
/* ------------------------------------------------------------------ */
const ProductManageView = ({ product, onClose, onEdit }) => {
  const finalPrice = Math.round(product.price * (1 - product.discount / 100))
  return (
    <ProductManageModal
      title="Product Details"
      subtitle={`Product ID #${String(product.id).slice(-6).toUpperCase()}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ProductManage-btn is-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="ProductManage-btn is-purple" onClick={() => onEdit(product)}>
            <ProductManageIcon name="edit" size={16} />
            Edit product
          </button>
        </>
      }
    >
      <div className="ProductManage-detail">
        <div className="ProductManage-detailHero">
          <ProductManageThumb product={product} large />
          <div>
            <h3 className="ProductManage-detailName">{product.name}</h3>
            <div className="ProductManage-detailTags">
              <span className={`ProductManage-pill is-${slug(product.cat)}`}>{product.cat}</span>
              <span className={`ProductManage-statusTag ${product.status === 'Active' ? 'is-active' : 'is-inactive'}`}>
                {product.status}
              </span>
            </div>
            <div className="ProductManage-detailRating">
              <ProductManageStar />
              <strong>{product.reviews ? product.rating.toFixed(1) : '—'}</strong>
              <span>{product.reviews ? `(${formatReviews(product.reviews)} reviews)` : 'No ratings yet'}</span>
            </div>
          </div>
        </div>

        <dl className="ProductManage-detailGrid">
          <div className="ProductManage-detailItem">
            <dt>Selling price</dt>
            <dd>{formatPrice(finalPrice)}</dd>
          </div>
          <div className="ProductManage-detailItem">
            <dt>List price</dt>
            <dd>{formatPrice(product.price)}</dd>
          </div>
          <div className="ProductManage-detailItem">
            <dt>Discount</dt>
            <dd>{product.discount}%</dd>
          </div>
          <div className="ProductManage-detailItem">
            <dt>Min order qty</dt>
            <dd>{product.minOrderQuantity} units</dd>
          </div>
          <div className="ProductManage-detailItem">
            <dt>Total views</dt>
            <dd>{product.views.toLocaleString('en-IN')}</dd>
          </div>
        </dl>

        <div className="ProductManage-detailDesc">
          <h4>Description</h4>
          <div className="ProductManage-richText" dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description) }} />
        </div>
      </div>
    </ProductManageModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Delete confirm                                                     */
/* ------------------------------------------------------------------ */
const ProductManageConfirm = ({ items, onCancel, onConfirm }) => {
  const single = items.length === 1
  return (
    <ProductManageModal
      size="sm"
      title={single ? 'Delete product?' : `Delete ${items.length} products?`}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="ProductManage-btn is-ghost" onClick={onCancel}>
            Keep {single ? 'product' : 'products'}
          </button>
          <button type="button" className="ProductManage-btn is-danger" onClick={onConfirm}>
            <ProductManageIcon name="trash" size={16} />
            Delete
          </button>
        </>
      }
    >
      <div className="ProductManage-confirm">
        <div className="ProductManage-confirmIcon">
          <ProductManageIcon name="warning" size={30} />
        </div>
        <p className="ProductManage-confirmText">
          {single ? (
            <>
              <strong>{items[0].name}</strong> will be removed from your catalog. This can&apos;t be undone.
            </>
          ) : (
            <>The selected products will be removed from your catalog. This can&apos;t be undone.</>
          )}
        </p>
      </div>
    </ProductManageModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const ProductManage = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [products, setProducts] = useState([])
  const [categoryOptions, setCategoryOptions] = useState([
    { value: 'All Categories', label: 'All Categories' },
  ])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [status, setStatus] = useState('All Status')
  const [sort, setSort] = useState('featured')
  const [lowStock, setLowStock] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null) // {type:'view'|'delete', ...}
  const [toasts, setToasts] = useState([])

  const filterRef = useRef(null)
  const selectAllRef = useRef(null)
  const closeFilter = useCallback(() => setFilterOpen(false), [])
  useOutsideClick(filterRef, closeFilter, filterOpen)

  /* toasts */
  const toast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError('')
      const [prodRes, catRes] = await Promise.all([
        fetch(PRODUCTS_URL).then((r) => parseJsonResponse(r, 'Failed to fetch products')),
        fetch(CATEGORIES_URL).then((r) => parseJsonResponse(r, 'Failed to fetch categories')),
      ])
      const prodData = Array.isArray(prodRes.data) ? prodRes.data : []
      const catData = Array.isArray(catRes.data) ? catRes.data : []
      setProducts(prodData.map(mapApiProduct))
      setCategoryOptions([
        { value: 'All Categories', label: 'All Categories' },
        ...catData.map((c) => ({ value: c.name, label: c.name })),
      ])
    } catch (err) {
      setLoadError(err?.message || 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      fetch(PRODUCTS_URL).then((r) => parseJsonResponse(r, 'Failed to fetch products')),
      fetch(CATEGORIES_URL).then((r) => parseJsonResponse(r, 'Failed to fetch categories')),
    ])
      .then(([prodRes, catRes]) => {
        if (!active) return
        const prodData = Array.isArray(prodRes.data) ? prodRes.data : []
        const catData = Array.isArray(catRes.data) ? catRes.data : []
        setProducts(prodData.map(mapApiProduct))
        setCategoryOptions([
          { value: 'All Categories', label: 'All Categories' },
          ...catData.map((c) => ({ value: c.name, label: c.name })),
        ])
        setLoadError('')
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err?.message || 'Failed to load products')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const incomingToast = location.state?.toast
    if (!incomingToast) return undefined
    const timer = setTimeout(() => {
      toast(incomingToast)
      navigate(location.pathname, { replace: true, state: {} })
    }, 0)
    return () => clearTimeout(timer)
  }, [location.pathname, location.state, navigate, toast])

  const openEditPage = (p) => {
    navigate(`/products/add?id=${p._id}`, { state: { product: p.raw } })
  }

  /* filtering + sorting */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = products.filter((p) => {
      if (category !== 'All Categories' && p.cat !== category) return false
      if (status !== 'All Status' && p.status !== status) return false
      if (lowStock && p.stock >= 100) return false
      if (q && !(p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || stripHtml(p.description).toLowerCase().includes(q))) return false
      return true
    })
    if (sort !== 'featured') {
      list = [...list].sort((a, b) => {
        if (sort === 'price-asc') return a.price - b.price
        if (sort === 'price-desc') return b.price - a.price
        if (sort === 'rating') return b.rating - a.rating
        if (sort === 'stock-asc') return a.stock - b.stock
        return 0
      })
    }
    return list
  }, [products, search, category, status, sort, lowStock])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

  /* stats */
  const stats = useMemo(() => {
    const active = products.filter((p) => p.status === 'Active').length
    const views = products.reduce((sum, p) => sum + p.views, 0)
    const top = products.reduce((m, p) => (p.reviews ? Math.max(m, p.rating) : m), 0)
    return { total: products.length, active, views, top }
  }, [products])

  /* selection */
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const someOnPage = rows.some((r) => selected.has(r.id))
  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someOnPage && !allOnPage
  }, [someOnPage, allOnPage])

  const toggleRow = (id) =>
    setSelected((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  const toggleAll = () =>
    setSelected((s) => {
      const n = new Set(s)
      if (allOnPage) rows.forEach((r) => n.delete(r.id))
      else rows.forEach((r) => n.add(r.id))
      return n
    })

  /* actions */
  const toggleStatus = async (p) => {
    const next = p.status === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await fetch(`${PRODUCTS_URL}/${p._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      const result = await parseJsonResponse(res, 'Failed to update product')
      setProducts((list) =>
        list.map((x) => (x.id === p.id ? mapApiProduct(result.data) : x))
      )
      toast(`${p.name} is now ${next.toLowerCase()}`)
    } catch (err) {
      toast(err?.message || 'Failed to update status', 'danger')
    }
  }

  const toggleBestSeller = async (p) => {
    const next = !p.isBestSeller
    try {
      const res = await fetch(`${PRODUCTS_URL}/${p._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBestSeller: next }),
      })
      const result = await parseJsonResponse(res, 'Failed to update best seller')
      setProducts((list) =>
        list.map((x) => (x.id === p.id ? mapApiProduct(result.data) : x))
      )
      toast(next ? `${p.name} marked as Best Seller` : `${p.name} removed from Best Sellers`)
    } catch (err) {
      toast(err?.message || 'Failed to update best seller', 'danger')
    }
  }

  const bulkStatus = async (next) => {
    const ids = Array.from(selected)
    try {
      const res = await fetch(`${PRODUCTS_URL}/bulk/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status: next }),
      })
      await parseJsonResponse(res, 'Failed to update product status')
      setProducts((list) =>
        list.map((x) => (selected.has(x.id) ? { ...x, status: next } : x))
      )
      toast(`${ids.length} product${ids.length > 1 ? 's' : ''} set to ${next.toLowerCase()}`)
      setSelected(new Set())
    } catch (err) {
      toast(err?.message || 'Failed to update status', 'danger')
    }
  }

  const confirmDelete = async () => {
    const ids = modal.items.map((i) => i._id)
    try {
      if (ids.length === 1) {
        const res = await fetch(`${PRODUCTS_URL}/${ids[0]}`, {
          method: 'DELETE',
        })
        await parseJsonResponse(res, 'Failed to delete product')
      } else {
        const res = await fetch(`${PRODUCTS_URL}/bulk/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })
        await parseJsonResponse(res, 'Failed to delete products')
      }
      const idSet = new Set(ids)
      setProducts((list) => list.filter((x) => !idSet.has(x.id)))
      setSelected((s) => {
        const n = new Set(s)
        ids.forEach((id) => n.delete(id))
        return n
      })
      toast(ids.length === 1 ? `${modal.items[0].name} deleted` : `${ids.length} products deleted`, 'danger')
      setModal(null)
    } catch (err) {
      toast(err?.message || 'Failed to delete product', 'danger')
    }
  }

  const filterCount = (sort !== 'featured' ? 1 : 0) + (lowStock ? 1 : 0)
  const hasAnyFilter = search || category !== 'All Categories' || status !== 'All Status' || filterCount > 0

  const resetAll = () => {
    setSearch('')
    setCategory('All Categories')
    setStatus('All Status')
    setSort('featured')
    setLowStock(false)
    setFilterOpen(false)
    toast('Filters cleared', 'info')
  }

  const closeModal = useCallback(() => setModal(null), [])

  const STAT_CARDS = [
    { key: 'total', label: 'Total Products', value: stats.total.toLocaleString('en-IN'), trend: '12%', icon: 'box', tone: 'purple' },
    { key: 'active', label: 'Active Products', value: stats.active.toLocaleString('en-IN'), trend: '10%', icon: 'cart', tone: 'plum' },
    { key: 'views', label: 'Total Views', value: formatCompact(stats.views), trend: '18%', icon: 'eye', tone: 'purple' },
    { key: 'top', label: 'Top Rated', value: stats.top ? stats.top.toFixed(1) : '—', icon: 'star', tone: 'gold' },
  ]

  return (
    <section className="ProductManage">
      {/* Header */}
      <header className="ProductManage-header">
        <div className="ProductManage-brand">
          <ProductManageLotus />
          <div>
            <h1 className="ProductManage-title">Manage Products</h1>
            <p className="ProductManage-subtitle">View, edit and manage your product catalog.</p>
          </div>
        </div>
        <button type="button" className="ProductManage-btn is-gold is-lg" onClick={() => navigate('/products/add')}>
          <ProductManageIcon name="plus" size={18} />
          Add New Product
        </button>
      </header>

      {/* Stats */}
      <div className="ProductManage-stats">
        {STAT_CARDS.map((s) => (
          <article key={s.key} className="ProductManage-statCard">
            <div className={`ProductManage-statIcon is-${s.tone}`}>
              {s.icon === 'star' ? <ProductManageStar size={24} /> : <ProductManageIcon name={s.icon} size={24} />}
            </div>
            <div className="ProductManage-statBody">
              <span className="ProductManage-statLabel">{s.label}</span>
              <div className="ProductManage-statRow">
                <strong className="ProductManage-statValue">
                  {s.value}
                  {s.key === 'top' && <ProductManageStar size={18} />}
                </strong>
                {s.trend && <span className="ProductManage-trend">↑ {s.trend}</span>}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Toolbar */}
      <div className="ProductManage-toolbar">
        <div className="ProductManage-search">
          <ProductManageIcon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search products..."
            aria-label="Search products"
          />
        </div>

        <ProductManageDropdown
          className="is-toolbar"
          value={category}
          onChange={(v) => {
            setCategory(v)
            setPage(1)
          }}
          options={categoryOptions}
          ariaLabel="Filter by category"
        />
        <ProductManageDropdown
          className="is-toolbar"
          value={status}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
          options={STATUS_FILTER_OPTIONS}
          ariaLabel="Filter by status"
        />

        <div className="ProductManage-filterWrap" ref={filterRef}>
          <button
            type="button"
            className={`ProductManage-btn is-purple ${filterOpen ? 'is-pressed' : ''}`}
            onClick={() => setFilterOpen((o) => !o)}
            aria-expanded={filterOpen}
          >
            <ProductManageIcon name="filter" size={16} />
            Filter
            {filterCount > 0 && <span className="ProductManage-badge">{filterCount}</span>}
          </button>
          {filterOpen && (
            <div className="ProductManage-filterPanel">
              <h3 className="ProductManage-filterTitle">Sort and refine</h3>
              <label className="ProductManage-label">Sort by</label>
              <ProductManageDropdown
                className="is-form"
                value={sort}
                onChange={(v) => {
                  setSort(v)
                  setPage(1)
                }}
                options={SORT_OPTIONS}
                ariaLabel="Sort products"
                align="right"
              />
              <label className="ProductManage-check">
                <input
                  type="checkbox"
                  checked={lowStock}
                  onChange={(e) => {
                    setLowStock(e.target.checked)
                    setPage(1)
                  }}
                />
                <span className="ProductManage-checkBox" />
                <span>Only products with stock below 100</span>
              </label>
              <div className="ProductManage-filterFoot">
                <button
                  type="button"
                  className="ProductManage-btn is-ghost is-sm"
                  onClick={() => {
                    setSort('featured')
                    setLowStock(false)
                  }}
                >
                  Clear
                </button>
                <button type="button" className="ProductManage-btn is-gold is-sm" onClick={closeFilter}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        <button type="button" className="ProductManage-btn is-outline" onClick={resetAll} disabled={!hasAnyFilter}>
          <ProductManageIcon name="reset" size={16} />
          Reset
        </button>
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="ProductManage-bulk" role="status">
          <span className="ProductManage-bulkCount">{selected.size} selected</span>
          <div className="ProductManage-bulkActions">
            <button type="button" className="ProductManage-btn is-ghost is-sm" onClick={() => bulkStatus('Active')}>
              Set active
            </button>
            <button type="button" className="ProductManage-btn is-ghost is-sm" onClick={() => bulkStatus('Inactive')}>
              Set inactive
            </button>
            <button
              type="button"
              className="ProductManage-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: products.filter((p) => selected.has(p.id)) })}
            >
              <ProductManageIcon name="trash" size={15} />
              Delete
            </button>
            <button type="button" className="ProductManage-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="ProductManage-card">
        <div className="ProductManage-tableWrap">
          <table className="ProductManage-table">
            <thead>
              <tr>
                <th className="ProductManage-colCheck">
                  <label className="ProductManage-check is-bare">
                    <input ref={selectAllRef} type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all on this page" />
                    <span className="ProductManage-checkBox" />
                  </label>
                </th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Best Seller</th>
                <th>Rating</th>
                <th className="ProductManage-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className={selected.has(p.id) ? 'is-selected' : ''}>
                  <td className="ProductManage-colCheck">
                    <label className="ProductManage-check is-bare">
                      <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleRow(p.id)} aria-label={`Select ${p.name}`} />
                      <span className="ProductManage-checkBox" />
                    </label>
                  </td>
                  <td className="ProductManage-cellProduct">
                    <ProductManageThumb product={p} />
                    <div className="ProductManage-productText">
                      <strong className="ProductManage-productName">{p.name}</strong>
                      <span className="ProductManage-productDesc">{stripHtml(p.description) || p.short}</span>
                    </div>
                  </td>
                  <td data-label="Category">
                    <span className={`ProductManage-pill is-${slug(p.cat)}`}>{p.cat}</span>
                  </td>
                  <td data-label="Price" className="ProductManage-price">
                    {formatPrice(p.price)}
                  </td>
                  <td data-label="Discount">
                    <span className="ProductManage-discount">{p.discount}%</span>
                  </td>
                  <td data-label="Stock" className={`ProductManage-stock ${p.stock < 50 ? 'is-low' : ''}`}>
                    {p.stock}
                  </td>
                  <td data-label="Status">
                    <button
                      type="button"
                      className={`ProductManage-switch ${p.status === 'Active' ? 'is-on' : ''}`}
                      role="switch"
                      aria-checked={p.status === 'Active'}
                      aria-label={`${p.name} status`}
                      onClick={() => toggleStatus(p)}
                    >
                      <span className="ProductManage-switchKnob" />
                      <span className="ProductManage-switchText">{p.status}</span>
                    </button>
                  </td>
                  <td data-label="Best Seller">
                    <button
                      type="button"
                      className={`ProductManage-switch is-bestseller ${p.isBestSeller ? 'is-on' : ''}`}
                      role="switch"
                      aria-checked={p.isBestSeller}
                      aria-label={`${p.name} best seller`}
                      onClick={() => toggleBestSeller(p)}
                      title={p.isBestSeller ? 'Marked as Best Seller — click to turn off' : 'Click to mark as Best Seller'}
                    >
                      <span className="ProductManage-switchKnob" />
                      <span className="ProductManage-switchText">{p.isBestSeller ? 'Yes' : 'No'}</span>
                    </button>
                  </td>
                  <td data-label="Rating" className="ProductManage-rating">
                    {p.reviews ? (
                      <>
                        <ProductManageStar />
                        <strong>{p.rating.toFixed(1)}</strong>
                        <span>({formatReviews(p.reviews)})</span>
                      </>
                    ) : (
                      <span className="ProductManage-muted">New</span>
                    )}
                  </td>
                  <td className="ProductManage-cellActions">
                    <div className="ProductManage-actions">
                      <button type="button" className="ProductManage-action is-edit" title="Edit" aria-label={`Edit ${p.name}`} onClick={() => openEditPage(p)}>
                        <ProductManageIcon name="edit" size={16} />
                      </button>
                      <button type="button" className="ProductManage-action is-view" title="View" aria-label={`View ${p.name}`} onClick={() => setModal({ type: 'view', product: p })}>
                        <ProductManageIcon name="eye" size={16} />
                      </button>
                      <button type="button" className="ProductManage-action is-delete" title="Delete" aria-label={`Delete ${p.name}`} onClick={() => setModal({ type: 'delete', items: [p] })}>
                        <ProductManageIcon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {loading ? (
            <div className="ProductManage-empty">
              <h3>Loading products...</h3>
              <p>Fetching your catalog from the database.</p>
            </div>
          ) : loadError ? (
            <div className="ProductManage-empty">
              <h3>Could not load products</h3>
              <p>{loadError}</p>
              <button type="button" className="ProductManage-btn is-outline" onClick={loadData}>
                Retry
              </button>
            </div>
          ) : rows.length === 0 && (
            <div className="ProductManage-empty">
              <div className="ProductManage-emptyIcon">
                <ProductManageIcon name="search" size={28} />
              </div>
              <h3>No products found</h3>
              <p>
                {products.length === 0
                  ? 'No products saved in database yet.'
                  : 'Try a different search or clear your filters.'}
              </p>
              {products.length === 0 ? (
                <button type="button" className="ProductManage-btn is-gold" onClick={() => navigate('/products/add')}>
                  Add New Product
                </button>
              ) : (
                <button type="button" className="ProductManage-btn is-outline" onClick={resetAll}>
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer / pagination */}
        <footer className="ProductManage-footer">
          <p className="ProductManage-showing">
            {filtered.length === 0
              ? 'Showing 0 products'
              : `Showing ${startIdx + 1} to ${Math.min(startIdx + pageSize, filtered.length)} of ${filtered.length} products`}
          </p>
          <div className="ProductManage-footerRight">
            <ProductManageDropdown
              className="is-mini"
              value={pageSize}
              onChange={(v) => {
                setPageSize(v)
                setPage(1)
              }}
              options={PAGE_SIZE_OPTIONS}
              ariaLabel="Rows per page"
              align="right"
            />
            <nav className="ProductManage-pagination" aria-label="Pagination">
              <button
                type="button"
                className="ProductManage-page is-arrow"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <ProductManageIcon name="left" size={16} />
              </button>
              {getPageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="ProductManage-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`ProductManage-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? 'page' : undefined}
                  >
                    {n}
                  </button>
                )
              )}
              <button
                type="button"
                className="ProductManage-page is-arrow"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <ProductManageIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {modal && modal.type === 'view' && (
        <ProductManageView
          product={modal.product}
          onClose={closeModal}
          onEdit={(p) => {
            closeModal()
            openEditPage(p)
          }}
        />
      )}
      {modal && modal.type === 'delete' && (
        <ProductManageConfirm items={modal.items} onCancel={closeModal} onConfirm={confirmDelete} />
      )}

      {/* Toasts */}
      <div className="ProductManage-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`ProductManage-toast is-${t.tone}`}>
            <ProductManageIcon name={t.tone === 'danger' ? 'trash' : t.tone === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ProductManage