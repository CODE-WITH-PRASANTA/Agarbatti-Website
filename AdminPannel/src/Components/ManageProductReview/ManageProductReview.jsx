import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  FiCheck,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiEye,
  FiGlobe,
  FiMessageSquare,
  FiRefreshCw,
  FiSearch,
  FiStar,
  FiTrash2,
  FiX,
} from 'react-icons/fi'
import './ManageProductReview.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const REVIEWS_URL = `${API_URL}/product-reviews`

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

const mapReview = (r) => {
  const productImg = Array.isArray(r.product?.images) ? r.product.images[0] : ''
  return {
    id: r._id,
    productId: r.product?._id || '',
    productTitle: r.product?.title || 'Product',
    productSlug: r.product?.slug || '',
    productImage: resolveMediaUrl(productImg),
    name: r.name || 'Customer',
    email: r.email || '—',
    rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
    title: r.title || '',
    comment: r.comment || '',
    status: r.status === 'Published' ? 'Published' : 'Draft',
    createdAt: r.createdAt,
    publishedAt: r.publishedAt,
  }
}

const formatDate = (ts) => {
  if (!ts) return '—'
  return new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const getInitials = (name) =>
  String(name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

const STATUS_OPTIONS = [
  { value: 'All Status', label: 'All Status' },
  { value: 'Draft', label: 'Drafts (Pending)' },
  { value: 'Published', label: 'Published (Live)' },
]

const RATING_OPTIONS = [
  { value: 'all', label: 'All Ratings' },
  { value: '5', label: '5 Stars' },
  { value: '4', label: '4 Stars' },
  { value: '3', label: '3 Stars' },
  { value: '2', label: '2 Stars' },
  { value: '1', label: '1 Star' },
]

const Stars = ({ count }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: '#d9a441' }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <FiStar
        key={i}
        size={14}
        style={{
          fill: i <= count ? '#d9a441' : 'transparent',
          stroke: i <= count ? '#d9a441' : '#cbb7d3',
        }}
      />
    ))}
  </span>
)

const Dropdown = ({ value, onChange, options, ariaLabel }) => {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const currentLabel = options.find((o) => o.value === value)?.label || options[0]?.label

  return (
    <div className="ManageTestimonial-dropdown" ref={wrapRef}>
      <button
        type="button"
        className="ManageTestimonial-dropdownTrigger"
        onClick={() => setOpen((p) => !p)}
        aria-label={ariaLabel}
        aria-expanded={open}
      >
        <span>{currentLabel}</span>
        <FiChevronDown size={16} />
      </button>
      {open && (
        <ul className="ManageTestimonial-dropdownMenu" role="listbox">
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                className={`ManageTestimonial-dropdownOption ${opt.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
              >
                <span>{opt.label}</span>
                {opt.value === value && <FiCheck size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const ManageProductReview = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [loadError, setLoadError] = useState('')
  const [savingId, setSavingId] = useState('')

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [productFilter, setProductFilter] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])

  const notify = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const fetchReviews = useCallback(async () => {
    if (!API_URL) {
      setLoading(false)
      setLoadError('VITE_API_URL is not configured')
      return
    }
    try {
      setLoading(true)
      setLoadError('')
      const res = await fetch(REVIEWS_URL)
      const result = await parseJsonResponse(res, 'Failed to load product reviews')
      setItems(Array.isArray(result.data) ? result.data.map(mapReview) : [])
    } catch (err) {
      setLoadError(err?.message || 'Unable to load product reviews')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true
    fetch(REVIEWS_URL)
      .then((res) => parseJsonResponse(res, 'Failed to load product reviews'))
      .then((result) => {
        if (!active) return
        setItems(Array.isArray(result.data) ? result.data.map(mapReview) : [])
        setLoadError('')
      })
      .catch((err) => {
        if (active) setLoadError(err?.message || 'Unable to load product reviews')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const productOptions = useMemo(() => {
    const seen = new Map()
    for (const item of items) {
      if (item.productId && !seen.has(item.productId)) {
        seen.set(item.productId, item.productTitle)
      }
    }
    return [
      { value: 'all', label: 'All Products' },
      ...Array.from(seen.entries()).map(([id, title]) => ({ value: id, label: title })),
    ]
  }, [items])

  const stats = useMemo(() => {
    const published = items.filter((r) => r.status === 'Published').length
    const drafts = items.filter((r) => r.status === 'Draft').length
    const avg = items.length
      ? (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1)
      : '—'
    return { total: items.length, published, drafts, avg }
  }, [items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((r) => {
      if (status !== 'All Status' && r.status !== status) return false
      if (productFilter !== 'all' && r.productId !== productFilter) return false
      if (ratingFilter !== 'all' && r.rating !== Number(ratingFilter)) return false
      if (!q) return true
      return (
        r.productTitle.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      )
    })
  }, [items, search, status, productFilter, ratingFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  )

  const handleToggleStatus = async (item, nextStatus) => {
    const targetStatus =
      nextStatus || (item.status === 'Published' ? 'Draft' : 'Published')
    try {
      setSavingId(item.id)
      const res = await fetch(`${REVIEWS_URL}/${item.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      })
      const result = await parseJsonResponse(res, 'Failed to update review status')
      const updated = mapReview(result.data)
      setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)))
      setModal((prev) =>
        prev?.type === 'view' && prev.item?.id === item.id
          ? { ...prev, item: updated }
          : prev
      )
      notify(`Review ${targetStatus === 'Published' ? 'published' : 'moved to draft'}`)
    } catch (err) {
      notify(err?.message || 'Status update failed', 'error')
    } finally {
      setSavingId('')
    }
  }

  const handleDelete = async (targetItems) => {
    const ids = targetItems.map((t) => t.id)
    try {
      if (ids.length === 1) {
        const res = await fetch(`${REVIEWS_URL}/${ids[0]}`, { method: 'DELETE' })
        await parseJsonResponse(res, 'Failed to delete review')
      } else {
        const res = await fetch(`${REVIEWS_URL}/bulk/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })
        await parseJsonResponse(res, 'Failed to delete reviews')
      }
      setItems((prev) => prev.filter((x) => !ids.includes(x.id)))
      setSelected((prev) => {
        const next = new Set(prev)
        ids.forEach((id) => next.delete(id))
        return next
      })
      setModal(null)
      notify(`Deleted ${ids.length} review(s)`)
    } catch (err) {
      notify(err?.message || 'Delete failed', 'error')
    }
  }

  const bulkStatus = async (targetStatus) => {
    const ids = Array.from(selected)
    if (ids.length === 0) return
    try {
      const res = await fetch(`${REVIEWS_URL}/bulk/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status: targetStatus }),
      })
      await parseJsonResponse(res, 'Failed to update selected reviews')
      setItems((prev) =>
        prev.map((x) =>
          ids.includes(x.id)
            ? {
                ...x,
                status: targetStatus,
                publishedAt: targetStatus === 'Published' ? new Date().toISOString() : null,
              }
            : x
        )
      )
      setSelected(new Set())
      notify(`${ids.length} review(s) marked as ${targetStatus}`)
    } catch (err) {
      notify(err?.message || 'Bulk update failed', 'error')
    }
  }

  const hasFilter =
    Boolean(search.trim()) ||
    status !== 'All Status' ||
    productFilter !== 'all' ||
    ratingFilter !== 'all'

  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setProductFilter('all')
    setRatingFilter('all')
    setPage(1)
  }

  const allOnPageSelected =
    paginated.length > 0 && paginated.every((item) => selected.has(item.id))

  const toggleAllOnPage = () => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (allOnPageSelected) {
        paginated.forEach((i) => next.delete(i.id))
      } else {
        paginated.forEach((i) => next.add(i.id))
      }
      return next
    })
  }

  const STAT_CARDS = [
    { key: 'total', label: 'Total Reviews', value: stats.total, icon: 'message', filter: 'All Status' },
    { key: 'published', label: 'Published (Live)', value: stats.published, icon: 'globe', filter: 'Published' },
    { key: 'draft', label: 'Drafts (Pending)', value: stats.drafts, icon: 'clock', filter: 'Draft' },
    { key: 'avg', label: 'Average Rating', value: stats.avg, icon: 'star', filter: null },
  ]

  return (
    <section className="ManageTestimonial">
      <header className="ManageTestimonial-header">
        <div className="ManageTestimonial-brand">
          <span
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: '#f6ebfc',
              color: '#5b1f6e',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <FiStar size={24} />
          </span>
          <div>
            <h1 className="ManageTestimonial-title">Product Reviews</h1>
            <p className="ManageTestimonial-subtitle">
              Moderate customer product reviews sent as drafts and publish them live to product pages.
            </p>
          </div>
        </div>
        <button type="button" className="ManageTestimonial-btn is-outline" onClick={fetchReviews}>
          <FiRefreshCw size={15} /> Refresh
        </button>
      </header>

      <div className="ManageTestimonial-stats">
        {STAT_CARDS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`ManageTestimonial-statCard is-${s.key}${status === s.filter ? ' is-active' : ''}`}
            onClick={() => {
              if (s.filter) {
                setStatus(s.filter)
                setPage(1)
              }
            }}
          >
            <span className="ManageTestimonial-statIcon">
              {s.icon === 'star' && <FiStar size={22} />}
              {s.icon === 'message' && <FiMessageSquare size={22} />}
              {s.icon === 'globe' && <FiGlobe size={22} />}
              {s.icon === 'clock' && <FiClock size={22} />}
            </span>
            <span className="ManageTestimonial-statBody">
              <span className="ManageTestimonial-statLabel">{s.label}</span>
              <strong className="ManageTestimonial-statValue">{s.value}</strong>
            </span>
          </button>
        ))}
      </div>

      <div className="ManageTestimonial-toolbar">
        <div className="ManageTestimonial-search">
          <FiSearch size={17} />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by product, reviewer, email, or comment..."
            aria-label="Search product reviews"
          />
        </div>

        <Dropdown
          value={productFilter}
          onChange={(v) => {
            setProductFilter(v)
            setPage(1)
          }}
          options={productOptions}
          ariaLabel="Filter by product"
        />

        <Dropdown
          value={status}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
          ariaLabel="Filter by status"
        />

        <Dropdown
          value={ratingFilter}
          onChange={(v) => {
            setRatingFilter(v)
            setPage(1)
          }}
          options={RATING_OPTIONS}
          ariaLabel="Filter by rating"
        />

        {hasFilter && (
          <button type="button" className="ManageTestimonial-btn is-outline" onClick={resetFilters}>
            Reset
          </button>
        )}
      </div>

      {selected.size > 0 && (
        <div className="ManageTestimonial-bulk" role="status">
          <span className="ManageTestimonial-bulkCount">{selected.size} selected</span>
          <div className="ManageTestimonial-bulkActions">
            <button type="button" className="ManageTestimonial-btn is-ghost is-sm" onClick={() => bulkStatus('Published')}>
              Publish Selected
            </button>
            <button type="button" className="ManageTestimonial-btn is-ghost is-sm" onClick={() => bulkStatus('Draft')}>
              Move to Draft
            </button>
            <button
              type="button"
              className="ManageTestimonial-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: items.filter((t) => selected.has(t.id)) })}
            >
              <FiTrash2 size={14} /> Delete
            </button>
            <button type="button" className="ManageTestimonial-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      <div className="ManageTestimonial-card">
        <div className="ManageTestimonial-tableWrap">
          <table className="ManageTestimonial-table">
            <thead>
              <tr>
                <th className="ManageTestimonial-colCheck">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleAllOnPage}
                    aria-label="Select all visible reviews"
                  />
                </th>
                <th>Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36 }}>
                    Loading product reviews...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: '#b42318' }}>
                    {loadError}
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: '#7b6685' }}>
                    No product reviews found.
                  </td>
                </tr>
              ) : (
                paginated.map((item) => {
                  const isBusy = savingId === item.id
                  return (
                    <tr key={item.id}>
                      <td className="ManageTestimonial-colCheck">
                        <input
                          type="checkbox"
                          checked={selected.has(item.id)}
                          onChange={() =>
                            setSelected((prev) => {
                              const next = new Set(prev)
                              if (next.has(item.id)) next.delete(item.id)
                              else next.add(item.id)
                              return next
                            })
                          }
                          aria-label={`Select review by ${item.name}`}
                        />
                      </td>
                      <td>
                        <div className="ManageProductReview-prodCell">
                          {item.productImage && (
                            <img
                              src={item.productImage}
                              alt={item.productTitle}
                              className="ManageProductReview-prodThumb"
                            />
                          )}
                          <span className="ManageProductReview-prodTitle">{item.productTitle}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: '50%',
                              background: '#f5ebfa',
                              color: '#5b1f6e',
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: 700,
                              fontSize: 12,
                              flex: 'none',
                            }}
                          >
                            {getInitials(item.name)}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>{item.name}</div>
                            <div style={{ fontSize: 12, color: '#7b6685' }}>{item.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Stars count={item.rating} />
                      </td>
                      <td>
                        {item.title && (
                          <div className="ManageProductReview-commentTitle">{item.title}</div>
                        )}
                        <p className="ManageProductReview-commentText">{item.comment}</p>
                      </td>
                      <td>
                        <span
                          className={`ManageProductReview-statusBtn ${
                            item.status === 'Published' ? 'is-published' : 'is-draft'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontSize: 12.5, color: '#6f5c78' }}>
                        {formatDate(item.createdAt)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            className={`ManageProductReview-publishAction ${
                              item.status === 'Published' ? 'is-published' : ''
                            }`}
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(item)}
                          >
                            {item.status === 'Published' ? 'Move to Draft' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            className="ManageTestimonial-btn is-outline is-sm"
                            onClick={() => setModal({ type: 'view', item })}
                            aria-label="Inspect review"
                          >
                            <FiEye size={14} />
                          </button>
                          <button
                            type="button"
                            className="ManageTestimonial-btn is-outline is-sm"
                            onClick={() => setModal({ type: 'delete', items: [item] })}
                            aria-label="Delete review"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderTop: '1px solid #eadcf0',
            }}
          >
            <span style={{ fontSize: 13, color: '#7b6685' }}>
              Page {safePage} of {totalPages} ({filtered.length} total)
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="ManageTestimonial-btn is-outline is-sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <FiChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                className="ManageTestimonial-btn is-outline is-sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next <FiChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {modal?.type === 'view' && modal.item && (
        <div
          className="ManageTestimonial-overlay"
          onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <div className="ManageTestimonial-modal is-md" role="dialog" aria-modal="true" aria-label="Review Details">
            <header className="ManageTestimonial-modalHeader">
              <div>
                <h2 className="ManageTestimonial-modalTitle">Product Review Details</h2>
                <p className="ManageTestimonial-modalSubtitle">
                  Submitted {formatDate(modal.item.createdAt)} · Status: {modal.item.status}
                </p>
              </div>
              <button
                type="button"
                className="ManageTestimonial-modalClose"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                <FiX size={18} />
              </button>
            </header>
            <div className="ManageTestimonial-modalBody">
              <div className="ManageProductReview-modalProduct">
                {modal.item.productImage && (
                  <img src={modal.item.productImage} alt={modal.item.productTitle} />
                )}
                <div>
                  <strong>{modal.item.productTitle}</strong>
                  <span>Customer: {modal.item.name} ({modal.item.email})</span>
                </div>
              </div>
              <div style={{ marginBottom: 10 }}>
                <Stars count={modal.item.rating} />
              </div>
              {modal.item.title && (
                <h3 style={{ margin: '0 0 6px', fontSize: 16, color: '#380d4a' }}>
                  {modal.item.title}
                </h3>
              )}
              <p style={{ margin: 0, lineHeight: 1.6, color: '#432d4c' }}>{modal.item.comment}</p>
            </div>
            <footer className="ManageTestimonial-modalFooter">
              <button
                type="button"
                className="ManageTestimonial-btn is-gold"
                disabled={savingId === modal.item.id}
                onClick={() => handleToggleStatus(modal.item)}
              >
                {modal.item.status === 'Published' ? 'Move to Draft' : 'Publish to Product'}
              </button>
              <button
                type="button"
                className="ManageTestimonial-btn is-outline"
                onClick={() => setModal(null)}
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}

      {modal?.type === 'delete' && (
        <div
          className="ManageTestimonial-overlay"
          onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <div className="ManageTestimonial-modal is-sm" role="dialog" aria-modal="true" aria-label="Delete Confirmation">
            <header className="ManageTestimonial-modalHeader">
              <div>
                <h2 className="ManageTestimonial-modalTitle">Delete Review(s)</h2>
                <p className="ManageTestimonial-modalSubtitle">
                  This action permanently removes {modal.items.length} review(s) and recalculates product ratings.
                </p>
              </div>
              <button
                type="button"
                className="ManageTestimonial-modalClose"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                <FiX size={18} />
              </button>
            </header>
            <footer className="ManageTestimonial-modalFooter">
              <button
                type="button"
                className="ManageTestimonial-btn is-danger"
                onClick={() => handleDelete(modal.items)}
              >
                Delete Permanently
              </button>
              <button
                type="button"
                className="ManageTestimonial-btn is-outline"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
            </footer>
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 20,
            zIndex: 120,
            display: 'grid',
            gap: 8,
          }}
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              style={{
                padding: '10px 16px',
                borderRadius: 12,
                background: t.tone === 'error' ? '#912018' : '#380d4a',
                color: '#fff',
                fontWeight: 600,
                fontSize: 13,
                boxShadow: '0 10px 24px rgba(0,0,0,0.2)',
              }}
            >
              {t.message}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ManageProductReview
