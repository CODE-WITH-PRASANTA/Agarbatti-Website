import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './ManageTestimonial.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const TESTIMONIALS_URL = `${API_URL}/testimonials`

const parseJsonResponse = async (res, fallbackMessage) => {
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || fallbackMessage)
  }
  return data
}

const mapApiTestimonial = (t) => ({
  id: t._id,
  name: t.name || 'Customer',
  email: t.email || '—',
  location: t.location || '—',
  rating: Math.max(1, Math.min(5, Number(t.rating) || 5)),
  message: t.message || '',
  status: t.status === 'Published' ? 'Published' : 'Draft',
  createdAt: t.createdAt,
  publishedAt: t.publishedAt,
})

const formatDate = (ts) => {
  if (!ts) return '—'
  return new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const initials = (name) =>
  String(name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

/* ------------------------------------------------------------------ */
/* Icons & Brand                                                       */
/* ------------------------------------------------------------------ */
const ICON_PATHS = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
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
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </>
  ),
  message: (
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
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

const TestimonialIcon = ({ name, size = 18 }) => (
  <svg
    className="ManageTestimonial-icon"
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

const StarIcon = ({ filled = true, size = 15 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={filled ? '#d9a441' : 'none'}
    stroke={filled ? '#d9a441' : '#d2c2dc'}
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" />
  </svg>
)

const ManageTestimonialLotus = () => (
  <svg className="ManageTestimonial-lotus" viewBox="0 0 64 64" aria-hidden="true">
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

const STATUS_OPTIONS = [
  { value: 'All Status', label: 'All Status' },
  { value: 'Published', label: 'Published' },
  { value: 'Draft', label: 'Draft' },
]

const RATING_OPTIONS = [
  { value: 'all', label: 'All Ratings' },
  { value: '5', label: '5 Stars' },
  { value: '4', label: '4 Stars' },
  { value: '3', label: '3 Stars' },
  { value: '2', label: '2 Stars' },
  { value: '1', label: '1 Star' },
]

const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5 / page' },
  { value: 10, label: '10 / page' },
  { value: 20, label: '20 / page' },
]

const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, '…', total]
  if (current >= total - 3) return [1, '…', total - 4, total - 3, total - 2, total - 1, total]
  return [1, '…', current - 1, current, current + 1, '…', total]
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

const Dropdown = ({
  value,
  options,
  onChange,
  className = '',
  ariaLabel,
  align = 'left',
  openUp = false,
}) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)
  const current = options.find((o) => o.value === value)

  return (
    <div
      className={`ManageTestimonial-dropdown ${className}`}
      ref={ref}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        className={`ManageTestimonial-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span>{current ? current.label : 'Select'}</span>
        <TestimonialIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`ManageTestimonial-dropdownMenu is-${align} ${openUp ? 'is-up' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`ManageTestimonial-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <TestimonialIcon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const Modal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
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
    <div className="ManageTestimonial-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ManageTestimonial-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="ManageTestimonial-modalHeader">
          <div>
            <h2 className="ManageTestimonial-modalTitle">{title}</h2>
            {subtitle && <p className="ManageTestimonial-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="ManageTestimonial-modalClose" onClick={onClose} aria-label="Close">
            <TestimonialIcon name="close" />
          </button>
        </header>
        <div className="ManageTestimonial-modalBody">{children}</div>
        {footer && <footer className="ManageTestimonial-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main Component                                                      */
/* ------------------------------------------------------------------ */
const ManageTestimonial = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [loadError, setLoadError] = useState('')
  const [savingId, setSavingId] = useState('')

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])
  const selectAllRef = useRef(null)

  const toast = useCallback((message, toneType = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, tone: toneType }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const loadTestimonials = useCallback(async () => {
    if (!API_URL) {
      setLoading(false)
      setLoadError('VITE_API_URL is not configured')
      return
    }
    try {
      setLoading(true)
      setLoadError('')
      const res = await fetch(TESTIMONIALS_URL)
      const result = await parseJsonResponse(res, 'Failed to fetch testimonials')
      setItems(Array.isArray(result.data) ? result.data.map(mapApiTestimonial) : [])
    } catch (err) {
      setLoadError(err?.message || 'Unable to load testimonials')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true
    fetch(TESTIMONIALS_URL)
      .then((res) => parseJsonResponse(res, 'Failed to fetch testimonials'))
      .then((result) => {
        if (!active) return
        setItems(Array.isArray(result.data) ? result.data.map(mapApiTestimonial) : [])
        setLoadError('')
      })
      .catch((err) => {
        if (active) setLoadError(err?.message || 'Unable to load testimonials')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const published = items.filter((t) => t.status === 'Published').length
    const drafts = items.filter((t) => t.status === 'Draft').length
    const avg = items.length
      ? (items.reduce((s, t) => s + t.rating, 0) / items.length).toFixed(1)
      : '—'
    return {
      total: items.length,
      published,
      drafts,
      avg,
    }
  }, [items])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((t) => {
      if (status !== 'All Status' && t.status !== status) return false
      if (ratingFilter !== 'all' && t.rating !== Number(ratingFilter)) return false
      if (q) {
        const hay = `${t.name} ${t.email} ${t.location} ${t.message}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [items, search, status, ratingFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const someOnPage = rows.some((r) => selected.has(r.id))
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someOnPage && !allOnPage
    }
  }, [someOnPage, allOnPage])

  const toggleRow = (id) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const toggleAll = () =>
    setSelected((s) => {
      const next = new Set(s)
      if (allOnPage) rows.forEach((r) => next.delete(r.id))
      else rows.forEach((r) => next.add(r.id))
      return next
    })

  /* Draft <-> Publish Toggle */
  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Published' ? 'Draft' : 'Published'
    try {
      setSavingId(item.id)
      const res = await fetch(`${TESTIMONIALS_URL}/${item.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const result = await parseJsonResponse(res, 'Failed to update testimonial status')
      const updated = mapApiTestimonial(result.data)
      setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)))
      toast(
        nextStatus === 'Published'
          ? `Review by ${item.name} is now live on Home page`
          : `Review by ${item.name} moved to Draft`
      )
    } catch (err) {
      toast(err?.message || 'Unable to update status', 'danger')
    } finally {
      setSavingId('')
    }
  }

  const bulkStatus = async (nextStatus) => {
    const ids = [...selected]
    if (!ids.length) return
    try {
      const res = await fetch(`${TESTIMONIALS_URL}/bulk/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status: nextStatus }),
      })
      await parseJsonResponse(res, 'Failed to update testimonials')
      setItems((prev) =>
        prev.map((x) => (selected.has(x.id) ? { ...x, status: nextStatus } : x))
      )
      toast(`${ids.length} testimonial${ids.length > 1 ? 's' : ''} set to ${nextStatus}`)
      setSelected(new Set())
    } catch (err) {
      toast(err?.message || 'Bulk update failed', 'danger')
    }
  }

  const confirmDelete = async () => {
    const targetItems = modal?.items || []
    const ids = targetItems.map((i) => i.id)
    if (!ids.length) return

    try {
      if (ids.length === 1) {
        const res = await fetch(`${TESTIMONIALS_URL}/${ids[0]}`, { method: 'DELETE' })
        await parseJsonResponse(res, 'Failed to delete testimonial')
      } else {
        const res = await fetch(`${TESTIMONIALS_URL}/bulk/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })
        await parseJsonResponse(res, 'Failed to delete testimonials')
      }
      const idSet = new Set(ids)
      setItems((prev) => prev.filter((x) => !idSet.has(x.id)))
      setSelected((s) => {
        const next = new Set(s)
        ids.forEach((id) => next.delete(id))
        return next
      })
      toast(
        ids.length === 1
          ? `Review by ${targetItems[0].name} deleted`
          : `${ids.length} reviews deleted`,
        'danger'
      )
      setModal(null)
    } catch (err) {
      toast(err?.message || 'Delete failed', 'danger')
    }
  }

  const hasFilter = search || status !== 'All Status' || ratingFilter !== 'all'
  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setRatingFilter('all')
    setPage(1)
    toast('Filters cleared', 'info')
  }

  const closeModal = useCallback(() => setModal(null), [])

  const STAT_CARDS = [
    { key: 'total', label: 'Total Testimonials', value: stats.total, icon: 'message', filter: 'All Status' },
    { key: 'published', label: 'Published (Live)', value: stats.published, icon: 'globe', filter: 'Published' },
    { key: 'draft', label: 'Drafts (Pending)', value: stats.drafts, icon: 'clock', filter: 'Draft' },
    { key: 'avg', label: 'Average Rating', value: stats.avg, icon: 'star', filter: null },
  ]

  return (
    <section className="ManageTestimonial">
      {/* Header */}
      <header className="ManageTestimonial-header">
        <div className="ManageTestimonial-brand">
          <ManageTestimonialLotus />
          <div>
            <h1 className="ManageTestimonial-title">Customer Testimonials</h1>
            <p className="ManageTestimonial-subtitle">
              Review submitted feedback and publish approved testimonials to your homepage.
            </p>
          </div>
        </div>
        <button type="button" className="ManageTestimonial-btn is-outline" onClick={loadTestimonials}>
          <TestimonialIcon name="reset" size={16} /> Refresh
        </button>
      </header>

      {/* Stats */}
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
              {s.icon === 'star' ? <StarIcon size={24} /> : <TestimonialIcon name={s.icon} size={24} />}
            </span>
            <span className="ManageTestimonial-statBody">
              <span className="ManageTestimonial-statLabel">{s.label}</span>
              <strong className="ManageTestimonial-statValue">{s.value}</strong>
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="ManageTestimonial-toolbar">
        <div className="ManageTestimonial-search">
          <TestimonialIcon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by name, email, city, or review message..."
            aria-label="Search testimonials"
          />
        </div>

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
            <TestimonialIcon name="reset" size={16} /> Reset
          </button>
        )}
      </div>

      {/* Bulk Bar */}
      {selected.size > 0 && (
        <div className="ManageTestimonial-bulk" role="status">
          <span className="ManageTestimonial-bulkCount">{selected.size} selected</span>
          <div className="ManageTestimonial-bulkActions">
            <button type="button" className="ManageTestimonial-btn is-ghost is-sm" onClick={() => bulkStatus('Published')}>
              Publish
            </button>
            <button type="button" className="ManageTestimonial-btn is-ghost is-sm" onClick={() => bulkStatus('Draft')}>
              Move to Draft
            </button>
            <button
              type="button"
              className="ManageTestimonial-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: items.filter((t) => selected.has(t.id)) })}
            >
              <TestimonialIcon name="trash" size={15} /> Delete
            </button>
            <button type="button" className="ManageTestimonial-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="ManageTestimonial-card">
        <div className="ManageTestimonial-tableWrap">
          <table className="ManageTestimonial-table">
            <thead>
              <tr>
                <th className="ManageTestimonial-colCheck">
                  <label className="ManageTestimonial-check">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allOnPage}
                      onChange={toggleAll}
                      aria-label="Select all on this page"
                    />
                    <span className="ManageTestimonial-checkBox" />
                  </label>
                </th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Review Message</th>
                <th>Status (Publish / Draft)</th>
                <th>Submitted On</th>
                <th className="ManageTestimonial-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const isPublished = t.status === 'Published'
                return (
                  <tr key={t.id} className={selected.has(t.id) ? 'is-selected' : ''}>
                    <td className="ManageTestimonial-colCheck">
                      <label className="ManageTestimonial-check">
                        <input
                          type="checkbox"
                          checked={selected.has(t.id)}
                          onChange={() => toggleRow(t.id)}
                          aria-label={`Select ${t.name}`}
                        />
                        <span className="ManageTestimonial-checkBox" />
                      </label>
                    </td>
                    <td>
                      <div className="ManageTestimonial-customer">
                        <span className="ManageTestimonial-avatar">{initials(t.name)}</span>
                        <div className="ManageTestimonial-customerText">
                          <strong>{t.name}</strong>
                          <small>{t.location} · {t.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="ManageTestimonial-stars" aria-label={`${t.rating} stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <StarIcon key={n} filled={n <= t.rating} size={15} />
                        ))}
                      </div>
                    </td>
                    <td>
                      <p className="ManageTestimonial-messageSnippet">{t.message}</p>
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPublished}
                        aria-label={`Toggle ${t.name} publish status`}
                        className={`ManageTestimonial-switch ${isPublished ? 'is-published' : 'is-draft'}`}
                        disabled={savingId === t.id}
                        onClick={() => handleToggleStatus(t)}
                        title={isPublished ? 'Published on Home page — click to move to Draft' : 'Draft — click to Publish on Home page'}
                      >
                        <span className="ManageTestimonial-switchKnob" />
                        <span>{t.status}</span>
                      </button>
                    </td>
                    <td className="ManageTestimonial-date">{formatDate(t.createdAt)}</td>
                    <td>
                      <div className="ManageTestimonial-actions">
                        <button
                          type="button"
                          className="ManageTestimonial-action is-view"
                          title="View full review"
                          aria-label={`View review by ${t.name}`}
                          onClick={() => setModal({ type: 'view', item: t })}
                        >
                          <TestimonialIcon name="eye" size={16} />
                        </button>
                        <button
                          type="button"
                          className="ManageTestimonial-action is-delete"
                          title="Delete review"
                          aria-label={`Delete review by ${t.name}`}
                          onClick={() => setModal({ type: 'delete', items: [t] })}
                        >
                          <TestimonialIcon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {loading ? (
            <div className="ManageTestimonial-empty">
              <h3>Loading testimonials...</h3>
              <p>Fetching submitted customer reviews from the database.</p>
            </div>
          ) : loadError ? (
            <div className="ManageTestimonial-empty">
              <h3>Could not load testimonials</h3>
              <p>{loadError}</p>
              <button type="button" className="ManageTestimonial-btn is-outline" onClick={loadTestimonials}>
                Retry
              </button>
            </div>
          ) : (
            rows.length === 0 && (
              <div className="ManageTestimonial-empty">
                <div className="ManageTestimonial-emptyIcon">
                  <TestimonialIcon name="message" size={28} />
                </div>
                <h3>No testimonials found</h3>
                <p>
                  {items.length === 0
                    ? 'Customer reviews submitted on the homepage will arrive here as Drafts.'
                    : 'Try clearing your filters or search query.'}
                </p>
                {hasFilter && (
                  <button type="button" className="ManageTestimonial-btn is-outline" onClick={resetFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            )
          )}
        </div>

        <footer className="ManageTestimonial-footer">
          <p className="ManageTestimonial-showing">
            {filtered.length === 0
              ? 'Showing 0 testimonials'
              : `Showing ${startIdx + 1} to ${Math.min(startIdx + pageSize, filtered.length)} of ${filtered.length} testimonials`}
          </p>
          <div className="ManageTestimonial-footerRight">
            <Dropdown
              className="is-mini"
              value={pageSize}
              onChange={(val) => {
                setPageSize(val)
                setPage(1)
              }}
              options={PAGE_SIZE_OPTIONS}
              ariaLabel="Rows per page"
              align="right"
              openUp
            />
            <nav className="ManageTestimonial-pagination" aria-label="Pagination">
              <button
                type="button"
                className="ManageTestimonial-page is-arrow"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <TestimonialIcon name="left" size={16} />
              </button>
              {pageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="ManageTestimonial-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`ManageTestimonial-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                )
              )}
              <button
                type="button"
                className="ManageTestimonial-page is-arrow"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <TestimonialIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* View Full Testimonial Modal */}
      {modal && modal.type === 'view' && (
        <Modal
          title={modal.item.name}
          subtitle={`${modal.item.location} · ${modal.item.email}`}
          onClose={closeModal}
          footer={
            <>
              <button type="button" className="ManageTestimonial-btn is-ghost" onClick={closeModal}>
                Close
              </button>
              <button
                type="button"
                className="ManageTestimonial-btn is-gold"
                onClick={() => {
                  const target = modal.item
                  closeModal()
                  handleToggleStatus(target)
                }}
              >
                {modal.item.status === 'Published' ? 'Move to Draft' : 'Publish on Homepage'}
              </button>
            </>
          }
        >
          <div className="ManageTestimonial-viewBox">
            <div className="ManageTestimonial-viewTop">
              <div className="ManageTestimonial-stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon key={n} filled={n <= modal.item.rating} size={18} />
                ))}
              </div>
              <span className={`ManageTestimonial-statusTag is-${modal.item.status.toLowerCase()}`}>
                {modal.item.status}
              </span>
            </div>
            <blockquote className="ManageTestimonial-viewQuote">“{modal.item.message}”</blockquote>
            <p className="ManageTestimonial-viewMeta">
              Submitted on {formatDate(modal.item.createdAt)}
              {modal.item.publishedAt ? ` · Published on ${formatDate(modal.item.publishedAt)}` : ''}
            </p>
          </div>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {modal && modal.type === 'delete' && (
        <Modal
          size="sm"
          title={modal.items.length === 1 ? 'Delete testimonial?' : `Delete ${modal.items.length} testimonials?`}
          onClose={closeModal}
          footer={
            <>
              <button type="button" className="ManageTestimonial-btn is-ghost" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="ManageTestimonial-btn is-danger" onClick={confirmDelete}>
                <TestimonialIcon name="trash" size={16} /> Delete
              </button>
            </>
          }
        >
          <div className="ManageTestimonial-confirm">
            <div className="ManageTestimonial-confirmIcon">
              <TestimonialIcon name="warning" size={28} />
            </div>
            <p>
              {modal.items.length === 1 ? (
                <>
                  Review by <strong>{modal.items[0].name}</strong> will be permanently deleted.
                </>
              ) : (
                <>The selected {modal.items.length} reviews will be permanently deleted.</>
              )}
            </p>
          </div>
        </Modal>
      )}

      {/* Toasts */}
      <div className="ManageTestimonial-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`ManageTestimonial-toast is-${t.tone}`}>
            <TestimonialIcon name={t.tone === 'danger' ? 'trash' : t.tone === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ManageTestimonial
