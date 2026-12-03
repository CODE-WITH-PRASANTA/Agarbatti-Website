import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './BlogManage.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const BLOGS_URL = `${API_URL}/blogs`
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

const stripHtml = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const sanitizeHtml = (html) => {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  doc.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach((n) => n.remove())
  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on') || /javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name)
      }
    })
  })
  return doc.body.innerHTML
}

const formatDate = (ts) => {
  if (!ts) return '—'
  return new Date(ts).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const mapApiBlog = (b) => ({
  id: b._id,
  raw: b,
  title: b.title || '',
  slug: b.slug || '',
  excerpt: b.excerpt || stripHtml(b.content).slice(0, 140),
  content: b.content || '',
  cat: b.category?.name || 'Uncategorized',
  catId: b.category?._id || b.category || '',
  coverImage: b.coverImage || '',
  author: b.author || 'Devguru Editorial',
  readTime: b.readTime || '3 min read',
  tags: Array.isArray(b.tags) ? b.tags : [],
  status: b.status === 'Published' ? 'Published' : 'Draft',
  views: Number(b.views) || 0,
  createdAt: b.createdAt,
  publishedAt: b.publishedAt,
})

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
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </>
  ),
  book: (
    <>
      <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
      <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
    </>
  ),
  feather: (
    <path d="M20.2 3.8a4.5 4.5 0 0 0-6.4 0L5 12.6V19h6.4l8.8-8.8a4.5 4.5 0 0 0 0-6.4z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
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

const BlogManageIcon = ({ name, size = 18 }) => (
  <svg
    className="BlogManage-icon"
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

const BlogManageLotus = () => (
  <svg className="BlogManage-lotus" viewBox="0 0 64 64" aria-hidden="true">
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

const STATUS_FILTER_OPTIONS = [
  { value: 'All Status', label: 'All Status' },
  { value: 'Published', label: 'Published' },
  { value: 'Draft', label: 'Draft' },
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

const BlogManageDropdown = ({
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
      className={`BlogManage-dropdown ${className}`}
      ref={ref}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        type="button"
        className={`BlogManage-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className="BlogManage-dropdownValue">{current ? current.label : 'Select'}</span>
        <BlogManageIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`BlogManage-dropdownMenu is-${align} ${openUp ? 'is-up' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`BlogManage-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <BlogManageIcon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const BlogManageModal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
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
    <div className="BlogManage-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`BlogManage-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="BlogManage-modalHeader">
          <div>
            <h2 className="BlogManage-modalTitle">{title}</h2>
            {subtitle && <p className="BlogManage-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="BlogManage-modalClose" onClick={onClose} aria-label="Close">
            <BlogManageIcon name="close" />
          </button>
        </header>
        <div className="BlogManage-modalBody">{children}</div>
        {footer && <footer className="BlogManage-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main Component                                                      */
/* ------------------------------------------------------------------ */
const BlogManage = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [blogs, setBlogs] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [loadError, setLoadError] = useState('')
  const [savingId, setSavingId] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [status, setStatus] = useState('All Status')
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

  const loadData = useCallback(async () => {
    if (!API_URL) {
      setLoading(false)
      setLoadError('VITE_API_URL is not configured')
      return
    }
    try {
      setLoading(true)
      setLoadError('')
      const [blogsRes, catRes] = await Promise.all([
        fetch(BLOGS_URL),
        fetch(CATEGORIES_URL),
      ])
      const [blogsJson, catJson] = await Promise.all([
        parseJsonResponse(blogsRes, 'Failed to fetch blogs'),
        parseJsonResponse(catRes, 'Failed to fetch categories'),
      ])
      setBlogs(Array.isArray(blogsJson.data) ? blogsJson.data.map(mapApiBlog) : [])
      setCategories(Array.isArray(catJson.data) ? catJson.data : [])
    } catch (err) {
      setLoadError(err?.message || 'Unable to load blogs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true
    Promise.all([fetch(BLOGS_URL), fetch(CATEGORIES_URL)])
      .then(([bRes, cRes]) =>
        Promise.all([
          parseJsonResponse(bRes, 'Failed to fetch blogs'),
          parseJsonResponse(cRes, 'Failed to fetch categories'),
        ])
      )
      .then(([bJson, cJson]) => {
        if (!active) return
        setBlogs(Array.isArray(bJson.data) ? bJson.data.map(mapApiBlog) : [])
        setCategories(Array.isArray(cJson.data) ? cJson.data : [])
        setLoadError('')
      })
      .catch((err) => {
        if (active) setLoadError(err?.message || 'Unable to load blogs')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Handle redirect toast after editing a blog cleanly
  useEffect(() => {
    const msg = location.state?.toast
    if (!msg) return undefined
    const timer = setTimeout(() => {
      toast(msg)
      navigate(location.pathname, { replace: true, state: {} })
    }, 0)
    return () => clearTimeout(timer)
  }, [location.state, location.pathname, navigate, toast])

  const stats = useMemo(() => {
    const published = blogs.filter((b) => b.status === 'Published').length
    const drafts = blogs.filter((b) => b.status === 'Draft').length
    const views = blogs.reduce((sum, b) => sum + b.views, 0)
    return {
      total: blogs.length,
      published,
      drafts,
      views,
    }
  }, [blogs])

  const categoryOptions = useMemo(() => {
    const names = new Set()
    categories.forEach((c) => c?.name && names.add(c.name))
    blogs.forEach((b) => b.cat && names.add(b.cat))
    return [
      { value: 'All Categories', label: 'All Categories' },
      ...[...names].map((n) => ({ value: n, label: n })),
    ]
  }, [categories, blogs])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return blogs.filter((b) => {
      if (category !== 'All Categories' && b.cat !== category) return false
      if (status !== 'All Status' && b.status !== status) return false
      if (q) {
        const hay = `${b.title} ${b.excerpt} ${b.cat} ${b.author} ${b.tags.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [blogs, search, category, status])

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
  const handleToggleStatus = async (blog) => {
    const nextStatus = blog.status === 'Published' ? 'Draft' : 'Published'
    try {
      setSavingId(blog.id)
      const res = await fetch(`${BLOGS_URL}/${blog.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const result = await parseJsonResponse(res, 'Failed to update status')
      const updated = mapApiBlog(result.data)
      setBlogs((prev) => prev.map((x) => (x.id === blog.id ? updated : x)))
      toast(
        nextStatus === 'Published'
          ? `"${blog.title}" is now Published`
          : `"${blog.title}" moved to Draft`
      )
    } catch (err) {
      toast(err?.message || 'Unable to change status', 'danger')
    } finally {
      setSavingId('')
    }
  }

  const bulkStatus = async (nextStatus) => {
    const ids = [...selected]
    if (!ids.length) return
    try {
      const res = await fetch(`${BLOGS_URL}/bulk/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status: nextStatus }),
      })
      await parseJsonResponse(res, 'Failed to update blogs')
      setBlogs((list) =>
        list.map((b) => (selected.has(b.id) ? { ...b, status: nextStatus } : b))
      )
      toast(`${ids.length} blog${ids.length > 1 ? 's' : ''} set to ${nextStatus}`)
      setSelected(new Set())
    } catch (err) {
      toast(err?.message || 'Bulk status update failed', 'danger')
    }
  }

  const confirmDelete = async () => {
    const targetItems = modal?.items || []
    const ids = targetItems.map((i) => i.id)
    if (!ids.length) return

    try {
      if (ids.length === 1) {
        const res = await fetch(`${BLOGS_URL}/${ids[0]}`, { method: 'DELETE' })
        await parseJsonResponse(res, 'Failed to delete blog')
      } else {
        const res = await fetch(`${BLOGS_URL}/bulk/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })
        await parseJsonResponse(res, 'Failed to delete blogs')
      }
      const idSet = new Set(ids)
      setBlogs((list) => list.filter((x) => !idSet.has(x.id)))
      setSelected((s) => {
        const n = new Set(s)
        ids.forEach((id) => n.delete(id))
        return n
      })
      toast(
        ids.length === 1
          ? `"${targetItems[0].title}" deleted`
          : `${ids.length} blogs deleted`,
        'danger'
      )
      setModal(null)
    } catch (err) {
      toast(err?.message || 'Failed to delete blog(s)', 'danger')
    }
  }

  const openEditPage = (blog) => {
    navigate(`/blogs/add?edit=${blog.id}`, {
      state: { blog: blog.raw },
    })
  }

  const hasFilter = search || category !== 'All Categories' || status !== 'All Status'
  const resetFilters = () => {
    setSearch('')
    setCategory('All Categories')
    setStatus('All Status')
    setPage(1)
    toast('Filters cleared', 'info')
  }

  const closeModal = useCallback(() => setModal(null), [])

  const STAT_CARDS = [
    { key: 'total', label: 'Total Blogs', value: stats.total, icon: 'book', filter: 'All Status' },
    { key: 'published', label: 'Published', value: stats.published, icon: 'globe', filter: 'Published' },
    { key: 'draft', label: 'Drafts', value: stats.drafts, icon: 'feather', filter: 'Draft' },
    { key: 'views', label: 'Categories Used', value: new Set(blogs.map((b) => b.cat)).size, icon: 'check', filter: null },
  ]

  return (
    <section className="BlogManage">
      {/* Header */}
      <header className="BlogManage-header">
        <div className="BlogManage-brand">
          <BlogManageLotus />
          <div>
            <h1 className="BlogManage-title">Manage Blogs</h1>
            <p className="BlogManage-subtitle">Publish, draft, edit, and organize your journal articles.</p>
          </div>
        </div>
        <button
          type="button"
          className="BlogManage-btn is-gold is-lg"
          onClick={() => navigate('/blogs/add')}
        >
          <BlogManageIcon name="plus" size={18} />
          Add New Blog
        </button>
      </header>

      {/* Stats */}
      <div className="BlogManage-stats">
        {STAT_CARDS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`BlogManage-statCard is-${s.key}${status === s.filter ? ' is-active' : ''}`}
            onClick={() => {
              if (s.filter) {
                setStatus(s.filter)
                setPage(1)
              }
            }}
          >
            <span className="BlogManage-statIcon">
              <BlogManageIcon name={s.icon} size={24} />
            </span>
            <span className="BlogManage-statBody">
              <span className="BlogManage-statLabel">{s.label}</span>
              <strong className="BlogManage-statValue">{s.value}</strong>
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="BlogManage-toolbar">
        <div className="BlogManage-search">
          <BlogManageIcon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search blogs by title, category, author, or tag..."
            aria-label="Search blogs"
          />
        </div>

        <BlogManageDropdown
          className="is-toolbar"
          value={category}
          onChange={(v) => {
            setCategory(v)
            setPage(1)
          }}
          options={categoryOptions}
          ariaLabel="Filter by category"
        />

        <BlogManageDropdown
          className="is-toolbar"
          value={status}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
          options={STATUS_FILTER_OPTIONS}
          ariaLabel="Filter by status"
        />

        {hasFilter && (
          <button type="button" className="BlogManage-btn is-outline" onClick={resetFilters}>
            <BlogManageIcon name="reset" size={16} /> Reset
          </button>
        )}
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="BlogManage-bulk" role="status">
          <span className="BlogManage-bulkCount">{selected.size} selected</span>
          <div className="BlogManage-bulkActions">
            <button type="button" className="BlogManage-btn is-ghost is-sm" onClick={() => bulkStatus('Published')}>
              Publish
            </button>
            <button type="button" className="BlogManage-btn is-ghost is-sm" onClick={() => bulkStatus('Draft')}>
              Move to Draft
            </button>
            <button
              type="button"
              className="BlogManage-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: blogs.filter((b) => selected.has(b.id)) })}
            >
              <BlogManageIcon name="trash" size={15} /> Delete
            </button>
            <button type="button" className="BlogManage-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="BlogManage-card">
        <div className="BlogManage-tableWrap">
          <table className="BlogManage-table">
            <thead>
              <tr>
                <th className="BlogManage-colCheck">
                  <label className="BlogManage-check">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allOnPage}
                      onChange={toggleAll}
                      aria-label="Select all on this page"
                    />
                    <span className="BlogManage-checkBox" />
                  </label>
                </th>
                <th>Blog Article</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status (Publish / Draft)</th>
                <th>Date</th>
                <th className="BlogManage-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => {
                const isPublished = b.status === 'Published'
                const coverSrc = resolveMediaUrl(b.coverImage)
                return (
                  <tr key={b.id} className={selected.has(b.id) ? 'is-selected' : ''}>
                    <td className="BlogManage-colCheck">
                      <label className="BlogManage-check">
                        <input
                          type="checkbox"
                          checked={selected.has(b.id)}
                          onChange={() => toggleRow(b.id)}
                          aria-label={`Select ${b.title}`}
                        />
                        <span className="BlogManage-checkBox" />
                      </label>
                    </td>
                    <td>
                      <div className="BlogManage-blogCell">
                        <div className="BlogManage-thumb">
                          {coverSrc ? (
                            <img src={coverSrc} alt={b.title} />
                          ) : (
                            <span aria-hidden="true">🪔</span>
                          )}
                        </div>
                        <div className="BlogManage-blogText">
                          <strong className="BlogManage-blogTitle">{b.title}</strong>
                          <span className="BlogManage-blogExcerpt">{b.excerpt}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="BlogManage-catPill">{b.cat}</span>
                    </td>
                    <td>
                      <div className="BlogManage-authorCell">
                        <strong>{b.author}</strong>
                        <small>{b.readTime}</small>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isPublished}
                        aria-label={`Toggle ${b.title} publish status`}
                        className={`BlogManage-switch ${isPublished ? 'is-published' : 'is-draft'}`}
                        disabled={savingId === b.id}
                        onClick={() => handleToggleStatus(b)}
                        title={isPublished ? 'Click to switch to Draft' : 'Click to Publish'}
                      >
                        <span className="BlogManage-switchKnob" />
                        <span className="BlogManage-switchText">{b.status}</span>
                      </button>
                    </td>
                    <td className="BlogManage-dateCell">
                      <span>{formatDate(b.publishedAt || b.createdAt)}</span>
                    </td>
                    <td className="BlogManage-cellActions">
                      <div className="BlogManage-actions">
                        <button
                          type="button"
                          className="BlogManage-action is-edit"
                          title="Edit Blog"
                          aria-label={`Edit ${b.title}`}
                          onClick={() => openEditPage(b)}
                        >
                          <BlogManageIcon name="edit" size={16} />
                        </button>
                        <button
                          type="button"
                          className="BlogManage-action is-view"
                          title="Preview Blog"
                          aria-label={`Preview ${b.title}`}
                          onClick={() => setModal({ type: 'view', blog: b })}
                        >
                          <BlogManageIcon name="eye" size={16} />
                        </button>
                        <button
                          type="button"
                          className="BlogManage-action is-delete"
                          title="Delete Blog"
                          aria-label={`Delete ${b.title}`}
                          onClick={() => setModal({ type: 'delete', items: [b] })}
                        >
                          <BlogManageIcon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {loading ? (
            <div className="BlogManage-empty">
              <h3>Loading blogs...</h3>
              <p>Fetching blog posts from database.</p>
            </div>
          ) : loadError ? (
            <div className="BlogManage-empty">
              <h3>Could not load blogs</h3>
              <p>{loadError}</p>
              <button type="button" className="BlogManage-btn is-outline" onClick={loadData}>
                Retry
              </button>
            </div>
          ) : (
            rows.length === 0 && (
              <div className="BlogManage-empty">
                <div className="BlogManage-emptyIcon">
                  <BlogManageIcon name="book" size={28} />
                </div>
                <h3>No blogs found</h3>
                <p>
                  {blogs.length === 0
                    ? 'Create your first blog article using Add Blog.'
                    : 'Try clearing your search or status filter.'}
                </p>
                {blogs.length === 0 ? (
                  <button type="button" className="BlogManage-btn is-gold" onClick={() => navigate('/blogs/add')}>
                    <BlogManageIcon name="plus" size={16} /> Add First Blog
                  </button>
                ) : (
                  <button type="button" className="BlogManage-btn is-outline" onClick={resetFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            )
          )}
        </div>

        <footer className="BlogManage-footer">
          <p className="BlogManage-showing">
            {filtered.length === 0
              ? 'Showing 0 blogs'
              : `Showing ${startIdx + 1} to ${Math.min(startIdx + pageSize, filtered.length)} of ${filtered.length} blogs`}
          </p>
          <div className="BlogManage-footerRight">
            <BlogManageDropdown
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
            <nav className="BlogManage-pagination" aria-label="Pagination">
              <button
                type="button"
                className="BlogManage-page is-arrow"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <BlogManageIcon name="left" size={16} />
              </button>
              {pageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="BlogManage-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`BlogManage-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                  >
                    {n}
                  </button>
                )
              )}
              <button
                type="button"
                className="BlogManage-page is-arrow"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <BlogManageIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Preview Modal */}
      {modal && modal.type === 'view' && (
        <BlogManageModal
          size="lg"
          title={modal.blog.title}
          subtitle={`${modal.blog.cat} · ${modal.blog.author} · ${modal.blog.readTime}`}
          onClose={closeModal}
          footer={
            <>
              <button type="button" className="BlogManage-btn is-ghost" onClick={closeModal}>
                Close
              </button>
              <button
                type="button"
                className="BlogManage-btn is-gold"
                onClick={() => {
                  const target = modal.blog
                  closeModal()
                  openEditPage(target)
                }}
              >
                <BlogManageIcon name="edit" size={16} /> Edit Blog
              </button>
            </>
          }
        >
          <div className="BlogManage-preview">
            {modal.blog.coverImage && (
              <img
                src={resolveMediaUrl(modal.blog.coverImage)}
                alt={modal.blog.title}
                className="BlogManage-previewCover"
              />
            )}
            <div className="BlogManage-previewMeta">
              <span className={`BlogManage-statusTag is-${modal.blog.status.toLowerCase()}`}>
                {modal.blog.status}
              </span>
              <span>{formatDate(modal.blog.publishedAt || modal.blog.createdAt)}</span>
            </div>
            {modal.blog.tags.length > 0 && (
              <div className="BlogManage-previewTags">
                {modal.blog.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}
            <div
              className="BlogManage-previewBody"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(modal.blog.content) }}
            />
          </div>
        </BlogManageModal>
      )}

      {/* Delete Confirm Modal */}
      {modal && modal.type === 'delete' && (
        <BlogManageModal
          size="sm"
          title={modal.items.length === 1 ? 'Delete blog?' : `Delete ${modal.items.length} blogs?`}
          onClose={closeModal}
          footer={
            <>
              <button type="button" className="BlogManage-btn is-ghost" onClick={closeModal}>
                Cancel
              </button>
              <button type="button" className="BlogManage-btn is-danger" onClick={confirmDelete}>
                <BlogManageIcon name="trash" size={16} /> Delete
              </button>
            </>
          }
        >
          <div className="BlogManage-confirm">
            <div className="BlogManage-confirmIcon">
              <BlogManageIcon name="warning" size={28} />
            </div>
            <p>
              {modal.items.length === 1 ? (
                <>
                  <strong>&ldquo;{modal.items[0].title}&rdquo;</strong> will be permanently deleted from the database.
                </>
              ) : (
                <>The selected {modal.items.length} blog articles will be permanently deleted.</>
              )}
            </p>
          </div>
        </BlogManageModal>
      )}

      {/* Toasts */}
      <div className="BlogManage-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`BlogManage-toast is-${t.tone}`}>
            <BlogManageIcon name={t.tone === 'danger' ? 'trash' : t.tone === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default BlogManage
