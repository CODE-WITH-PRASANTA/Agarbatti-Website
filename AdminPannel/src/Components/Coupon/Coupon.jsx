import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './Coupon.css'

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
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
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
  plus: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  checkCircle: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16 14.2c2.8.3 5 2.6 5 5.8" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 6h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7a1 1 0 0 1 1-1z" />
      <path d="M9 15l6-6M9.5 9.5h.01M14.5 14.5h.01" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ),
  filter: <path d="M3 5h18l-7 8v6l-4-2v-4z" />,
  reset: (
    <>
      <path d="M20 11a8 8 0 0 0-14-4L4 9" />
      <path d="M4 4v5h5" />
      <path d="M4 13a8 8 0 0 0 14 4l2-2" />
      <path d="M20 20v-5h-5" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v12M7 11l5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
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

const CouponIcon = ({ name, size = 18 }) => (
  <svg
    className="Coupon-icon"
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

const CouponBadge = () => (
  <svg className="Coupon-badge" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="Coupon-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7b2f93" />
        <stop offset="1" stopColor="#3a1049" />
      </linearGradient>
    </defs>
    <path
      d="M10 14h44a6 6 0 0 1 6 6v6a6 6 0 0 0 0 12v6a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6v-6a6 6 0 0 0 0-12v-6a6 6 0 0 1 6-6z"
      fill="url(#Coupon-grad)"
    />
    <g stroke="#fff" strokeWidth="3.6" strokeLinecap="round" fill="none">
      <path d="M24 42 40 22" />
      <circle cx="25" cy="26" r="3.4" />
      <circle cx="39" cy="38" r="3.4" />
    </g>
  </svg>
)

const CouponLotus = () => (
  <svg className="Coupon-lotus" viewBox="0 0 64 64" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">
      <path d="M32 54C16 54 6 46 4 35c12 0 22 6 28 19z" />
      <path d="M32 54c16 0 26-8 28-19-12 0-22 6-28 19z" />
      <path d="M32 53C20 49 12 39 12 26c10 2 18 12 20 27z" />
      <path d="M32 53c12-4 20-14 20-27-10 2-18 12-20 27z" />
      <path d="M32 53C24 44 24 30 32 14c8 16 8 30 0 39z" />
    </g>
  </svg>
)

/* ------------------------------------------------------------------ */
/*  Constants + data                                                   */
/* ------------------------------------------------------------------ */
const DAY = 86400000
const TOTAL = 48
const EXPIRED_COUNT = 10
const TOTAL_USED = 25860
const ALL_STATUS = 'All Status'
const ALL_TYPE = 'All Discount Type'

const STATUSES = ['Active', 'Limited', 'Expired']
const STATUS_OPTIONS = [{ value: ALL_STATUS, label: ALL_STATUS }, ...STATUSES.map((s) => ({ value: s, label: s }))]
const TYPE_OPTIONS = [
  { value: ALL_TYPE, label: ALL_TYPE },
  { value: 'percent', label: 'Percentage (%)' },
  { value: 'flat', label: 'Flat Amount (₹)' },
]
const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5 / page' },
  { value: 10, label: '10 / page' },
  { value: 20, label: '20 / page' },
]
const DATE_PRESETS = [
  { value: 'all', label: 'Any date' },
  { value: 'today', label: 'Valid today' },
  { value: 'exp7', label: 'Expiring in 7 days' },
  { value: 'exp30', label: 'Expiring in 30 days' },
]
const DEFAULT_DATE = { preset: 'all', from: '', to: '' }
const DEFAULT_FILTERS = { search: '', status: ALL_STATUS, type: ALL_TYPE, date: DEFAULT_DATE }

const STATS_TREND = { total: 12, active: 8, expired: 2, used: 18 }

const PREFIXES = ['SAVE', 'GLOW', 'AROMA', 'PUJA', 'HOLI', 'MEGA', 'BULK', 'SPRING', 'NEW', 'SUPER', 'LOYAL', 'GIFT', 'RAKHI', 'EID']
const CATEGORIES = ['All Products', 'Premium Range', 'Sandalwood Collection', 'Gift Packs', 'Festive Combos', 'Rose Fragrance', 'Dhoop Sticks']
const DESCRIPTIONS = [
  'Special offer for our customers',
  'Limited time festive offer',
  'Valid on prepaid orders only',
  'Exclusive offer for loyal customers',
  'Applicable on selected products',
  'Grab it before it ends',
]
const PERCENT_VALUES = [5, 10, 15, 20, 25, 30]
const FLAT_VALUES = [50, 75, 100, 150, 200, 250]
const LIMITS = [300, 500, 800, 1000, 1500, 2000, 3000]

const seededRandom = (seed) => {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

const shuffle = (arr, rand) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const startOfDay = (ts) => new Date(ts).setHours(0, 0, 0, 0)
const addDays = (ts, n) => {
  const d = new Date(ts)
  d.setDate(d.getDate() + n)
  return d.getTime()
}
const endOfDay = (ts) => addDays(startOfDay(ts), 1) - 1

/* 48 coupons: 38 live · 10 expired · 25,860 total uses */
const buildCoupons = (now) => {
  const today = startOfDay(now)
  const rand = seededRandom(41)
  const day = (n) => addDays(today, n)

  const fixed = [
    { code: 'DG10OFF', title: '10% Off on All Products', description: 'Special offer for our customers', type: 'percent', value: 10, minOrder: 500, from: -1, to: 29, limit: 1000, used: 587 },
    { code: 'FESTIVE20', title: 'Festive Special Offer', description: 'Get 20% off this festive season', type: 'percent', value: 20, minOrder: 1000, from: -17, to: 29, limit: 500, used: 220 },
    { code: 'WELCOME5', title: 'Welcome Offer', description: 'Flat ₹50 off on first order', type: 'flat', value: 50, minOrder: 300, from: -31, to: 29, limit: 2000, used: 1720 },
    { code: 'DIWALI15', title: 'Diwali Dhamaka', description: '15% Off on Premium Range', type: 'percent', value: 15, minOrder: 800, from: -62, to: -32, limit: 800, used: 800 },
    { code: 'FLAT100', title: 'Flat ₹100 Off', description: 'On orders above ₹2000', type: 'flat', value: 100, minOrder: 2000, from: -1, to: 13, limit: 300, used: 120 },
  ].map((c, i) => ({
    id: TOTAL - i,
    code: c.code,
    title: c.title,
    description: c.description,
    type: c.type,
    value: c.value,
    minOrder: c.minOrder,
    limit: c.limit,
    used: c.used,
    validFrom: day(c.from),
    validTo: day(c.to),
  }))

  const usedCodes = new Set(fixed.map((c) => c.code))
  const restCount = TOTAL - fixed.length
  const expiredFlags = shuffle([...Array(EXPIRED_COUNT - 1).fill(true), ...Array(restCount - (EXPIRED_COUNT - 1)).fill(false)], rand)

  const rest = []
  for (let i = 0; i < restCount; i++) {
    const type = rand() < 0.55 ? 'percent' : 'flat'
    const value = type === 'percent' ? PERCENT_VALUES[Math.floor(rand() * PERCENT_VALUES.length)] : FLAT_VALUES[Math.floor(rand() * FLAT_VALUES.length)]
    const prefix = PREFIXES[Math.floor(rand() * PREFIXES.length)]
    let code = `${prefix}${value}`
    let n = 1
    while (usedCodes.has(code)) code = `${prefix}${value}${String.fromCharCode(64 + n++)}`
    usedCodes.add(code)

    const category = CATEGORIES[Math.floor(rand() * CATEGORIES.length)]
    const limit = LIMITS[Math.floor(rand() * LIMITS.length)]
    const expired = expiredFlags[i]
    let to
    let from
    let used
    if (expired) {
      to = -(5 + Math.floor(rand() * 80))
      from = to - (14 + Math.floor(rand() * 45))
      used = Math.round(limit * (0.55 + rand() * 0.45))
    } else {
      to = 5 + Math.floor(rand() * 90)
      from = -(1 + Math.floor(rand() * 40))
      used = Math.floor(limit * (0.05 + rand() * 0.9))
    }
    rest.push({
      id: restCount - i,
      code,
      title: type === 'percent' ? `${value}% Off on ${category}` : `Flat ₹${value} Off`,
      description: DESCRIPTIONS[Math.floor(rand() * DESCRIPTIONS.length)],
      type,
      value,
      minOrder: (1 + Math.floor(rand() * 20)) * 100,
      limit,
      used: Math.min(used, expired ? limit : limit - 1),
      validFrom: day(from),
      validTo: day(to),
      _expired: expired,
    })
  }

  // nudge usage so the dashboard total matches the design
  let diff = TOTAL_USED - [...fixed, ...rest].reduce((s, c) => s + c.used, 0)
  for (let pass = 0; pass < 6 && diff !== 0; pass++) {
    rest.forEach((c) => {
      if (diff === 0) return
      const cap = c._expired ? c.limit : c.limit - 1
      const step = Math.max(-c.used, Math.min(cap - c.used, diff))
      c.used += step
      diff -= step
    })
  }

  return [...fixed, ...rest.map(({ _expired, ...c }) => c)]
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (n) => String(n).padStart(2, '0')
const formatNumber = (n) => Number(n).toLocaleString('en-IN')
const money = (n) => `₹${formatNumber(n)}`
const slug = (s) => String(s).toLowerCase()
const discountLabel = (c) => (c.type === 'percent' ? `${c.value}%` : money(c.value))
const toIso = (ts) => {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const fromIso = (v) => new Date(`${v}T00:00:00`).getTime()

const shortDate = (ts) => {
  const d = new Date(ts)
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}`
}
const fullDate = (ts) => `${shortDate(ts)} ${new Date(ts).getFullYear()}`
const formatRange = (from, to) =>
  new Date(from).getFullYear() === new Date(to).getFullYear() ? `${shortDate(from)} – ${fullDate(to)}` : `${fullDate(from)} – ${fullDate(to)}`

const couponStatus = (c, today) => {
  if (c.validTo < today || c.used >= c.limit) return 'Expired'
  if (c.used / c.limit >= 0.8) return 'Limited'
  return 'Active'
}

const matchesDate = (c, date, today) => {
  switch (date.preset) {
    case 'today':
      return c.validFrom <= endOfDay(today) && endOfDay(c.validTo) >= today
    case 'exp7':
      return c.validTo >= today && c.validTo <= addDays(today, 7)
    case 'exp30':
      return c.validTo >= today && c.validTo <= addDays(today, 30)
    case 'custom': {
      let lo = date.from ? fromIso(date.from) : -Infinity
      let hi = date.to ? endOfDay(fromIso(date.to)) : Infinity
      if (date.from && date.to && lo > hi) [lo, hi] = [fromIso(date.to), endOfDay(fromIso(date.from))]
      return c.validFrom <= hi && endOfDay(c.validTo) >= lo
    }
    default:
      return true
  }
}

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

const downloadCsv = (list) => {
  const head = ['Coupon Code', 'Title', 'Description', 'Discount', 'Min Order', 'Valid From', 'Valid To', 'Usage Limit', 'Used', 'Status']
  const rows = list.map((c) => [c.code, c.title, c.description, discountLabel(c), c.minOrder, fullDate(c.validFrom), fullDate(c.validTo), c.limit, c.used, c.status])
  const csv = [head, ...rows].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `coupons-${toIso(Date.now())}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/* ------------------------------------------------------------------ */
/*  Dropdown                                                           */
/* ------------------------------------------------------------------ */
const CouponDropdown = ({ value, options, onChange, className = '', ariaLabel, align = 'left', openUp = false }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)
  const current = options.find((o) => o.value === value)

  return (
    <div className={`Coupon-dropdown ${className}`} ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={`Coupon-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className="Coupon-dropdownValue">{current ? current.label : 'Select'}</span>
        <CouponIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`Coupon-dropdownMenu is-${align} ${openUp ? 'is-up' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`Coupon-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <CouponIcon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Date range filter                                                  */
/* ------------------------------------------------------------------ */
const CouponDateRange = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)

  let label = 'Select Date Range'
  let isSet = false
  if (value.preset === 'custom' && (value.from || value.to)) {
    label = `${value.from ? shortDate(fromIso(value.from)) : 'Start'} – ${value.to ? shortDate(fromIso(value.to)) : 'End'}`
    isSet = true
  } else if (value.preset !== 'all' && value.preset !== 'custom') {
    label = DATE_PRESETS.find((p) => p.value === value.preset).label
    isSet = true
  }

  return (
    <div className="Coupon-dropdown is-date" ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={`Coupon-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Select date range"
      >
        <CouponIcon name="calendar" size={17} />
        <span className={`Coupon-dropdownValue ${isSet ? '' : 'is-placeholder'}`}>{label}</span>
        <CouponIcon name="chevron" size={16} />
      </button>

      {open && (
        <div className="Coupon-datePanel" role="dialog" aria-label="Validity range">
          <ul className="Coupon-datePresets">
            {DATE_PRESETS.map((p) => (
              <li key={p.value}>
                <button
                  type="button"
                  className={`Coupon-dropdownOption ${value.preset === p.value ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange({ preset: p.value, from: '', to: '' })
                    setOpen(false)
                  }}
                >
                  <span>{p.label}</span>
                  {value.preset === p.value && <CouponIcon name="check" size={15} />}
                </button>
              </li>
            ))}
          </ul>
          <div className="Coupon-dateCustom">
            <p className="Coupon-dateTitle">Valid between</p>
            <div className="Coupon-dateInputs">
              <label className="Coupon-dateField">
                <span>From</span>
                <input type="date" value={value.from} onChange={(e) => onChange({ preset: 'custom', from: e.target.value, to: value.to })} />
              </label>
              <label className="Coupon-dateField">
                <span>To</span>
                <input type="date" value={value.to} onChange={(e) => onChange({ preset: 'custom', from: value.from, to: e.target.value })} />
              </label>
            </div>
            <div className="Coupon-dateActions">
              <button type="button" className="Coupon-btn is-ghost is-sm" onClick={() => onChange(DEFAULT_DATE)}>
                Clear
              </button>
              <button type="button" className="Coupon-btn is-purple is-sm" onClick={() => setOpen(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Shared pieces                                                      */
/* ------------------------------------------------------------------ */
const CouponModal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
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
    <div className="Coupon-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`Coupon-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="Coupon-modalHeader">
          <div>
            <h2 className="Coupon-modalTitle">{title}</h2>
            {subtitle && <p className="Coupon-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="Coupon-modalClose" onClick={onClose} aria-label="Close">
            <CouponIcon name="close" />
          </button>
        </header>
        <div className="Coupon-modalBody">{children}</div>
        {footer && <footer className="Coupon-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

const CouponStatus = ({ status }) => (
  <span className={`Coupon-status is-${slug(status)}`}>
    <i className="Coupon-statusDot" />
    {status}
  </span>
)

const CouponDiscount = ({ coupon }) => <span className={`Coupon-discount is-${coupon.type}`}>{discountLabel(coupon)}</span>

/* ------------------------------------------------------------------ */
/*  View modal                                                         */
/* ------------------------------------------------------------------ */
const CouponView = ({ coupon, onClose, onEdit, onCopy }) => {
  const percent = Math.min(100, Math.round((coupon.used / coupon.limit) * 100))
  return (
    <CouponModal size="md" title={coupon.title} subtitle={coupon.description} onClose={onClose}
      footer={
        <>
          <button type="button" className="Coupon-btn is-outline" onClick={() => onCopy(coupon.code)}>
            <CouponIcon name="copy" size={16} />
            Copy code
          </button>
          <button type="button" className="Coupon-btn is-purple" onClick={() => onEdit(coupon)}>
            <CouponIcon name="edit" size={16} />
            Edit coupon
          </button>
        </>
      }
    >
      <div className="Coupon-detail">
        <div className="Coupon-detailTop">
          <span className="Coupon-code is-lg">{coupon.code}</span>
          <CouponStatus status={coupon.status} />
        </div>

        <div className="Coupon-facts">
          <div className="Coupon-fact">
            <span>Discount</span>
            <CouponDiscount coupon={coupon} />
          </div>
          <div className="Coupon-fact">
            <span>Min order</span>
            <strong>{money(coupon.minOrder)}</strong>
          </div>
          <div className="Coupon-fact is-wide">
            <span>Valid from – to</span>
            <strong>{formatRange(coupon.validFrom, coupon.validTo)}</strong>
          </div>
        </div>

        <section className="Coupon-panel">
          <div className="Coupon-panelRow">
            <h4 className="Coupon-panelTitle">Usage</h4>
            <span className="Coupon-usageText">
              <strong>{formatNumber(coupon.used)}</strong> of {formatNumber(coupon.limit)} used · {percent}%
            </span>
          </div>
          <div className="Coupon-meter" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <i className={`Coupon-meterFill is-${slug(coupon.status)}`} style={{ width: `${percent}%` }} />
          </div>
          <p className="Coupon-muted">{formatNumber(Math.max(0, coupon.limit - coupon.used))} uses left</p>
        </section>
      </div>
    </CouponModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Add / edit modal                                                   */
/* ------------------------------------------------------------------ */
const CouponForm = ({ coupon, today, takenCodes, onSave, onClose }) => {
  const editing = Boolean(coupon)
  const [form, setForm] = useState(() =>
    coupon
      ? {
          code: coupon.code,
          title: coupon.title,
          description: coupon.description,
          type: coupon.type,
          value: String(coupon.value),
          minOrder: String(coupon.minOrder),
          limit: String(coupon.limit),
          from: toIso(coupon.validFrom),
          to: toIso(coupon.validTo),
        }
      : {
          code: '',
          title: '',
          description: '',
          type: 'percent',
          value: '',
          minOrder: '0',
          limit: '100',
          from: toIso(today),
          to: toIso(addDays(today, 30)),
        }
  )
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    const code = form.code.trim().toUpperCase()
    const value = Number(form.value)
    const minOrder = Number(form.minOrder)
    const limit = Number(form.limit)
    const used = coupon ? coupon.used : 0

    if (!/^[A-Z0-9]{3,15}$/.test(code)) er.code = 'Use 3–15 letters or numbers.'
    else if (takenCodes.has(code)) er.code = 'This code already exists.'
    if (form.title.trim().length < 3) er.title = 'Enter a title.'
    if (!form.value || !Number.isFinite(value) || value <= 0) er.value = 'Enter a discount value.'
    else if (form.type === 'percent' && value > 100) er.value = 'Percentage can’t be more than 100.'
    if (form.minOrder === '' || !Number.isFinite(minOrder) || minOrder < 0) er.minOrder = 'Enter 0 or more.'
    if (!Number.isInteger(limit) || limit < 1) er.limit = 'Enter a whole number.'
    else if (limit < used) er.limit = `Already used ${formatNumber(used)} times.`
    if (!form.from) er.from = 'Pick a start date.'
    if (!form.to) er.to = 'Pick an end date.'
    else if (form.from && fromIso(form.to) < fromIso(form.from)) er.to = 'End date is before start.'

    setErrors(er)
    if (Object.keys(er).length) return

    onSave(
      {
        code,
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        value,
        minOrder,
        limit,
        validFrom: fromIso(form.from),
        validTo: fromIso(form.to),
      },
      coupon ? coupon.id : null
    )
  }

  return (
    <CouponModal
      size="lg"
      title={editing ? `Edit ${coupon.code}` : 'Add New Coupon'}
      subtitle={editing ? 'Update the coupon details below.' : 'Create a discount coupon for your customers.'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="Coupon-btn is-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="Coupon-form" className="Coupon-btn is-gold">
            {editing ? 'Save changes' : 'Create coupon'}
          </button>
        </>
      }
    >
      <form id="Coupon-form" className="Coupon-form" onSubmit={submit} noValidate>
        <div className="Coupon-field">
          <label className="Coupon-label" htmlFor="Coupon-code">Coupon code</label>
          <input
            id="Coupon-code"
            className={`Coupon-input is-code ${errors.code ? 'is-invalid' : ''}`}
            value={form.code}
            onChange={(e) => set('code', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            maxLength={15}
            placeholder="e.g. DG10OFF"
          />
          {errors.code && <p className="Coupon-error">{errors.code}</p>}
        </div>

        <div className="Coupon-field">
          <label className="Coupon-label" htmlFor="Coupon-title">Title</label>
          <input
            id="Coupon-title"
            className={`Coupon-input ${errors.title ? 'is-invalid' : ''}`}
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            maxLength={60}
            placeholder="e.g. 10% Off on All Products"
          />
          {errors.title && <p className="Coupon-error">{errors.title}</p>}
        </div>

        <div className="Coupon-field is-full">
          <label className="Coupon-label" htmlFor="Coupon-description">Description</label>
          <input
            id="Coupon-description"
            className="Coupon-input"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={80}
            placeholder="Short line shown under the title"
          />
        </div>

        <div className="Coupon-field is-full">
          <label className="Coupon-label">Discount type</label>
          <div className="Coupon-choiceGrid" role="group" aria-label="Discount type">
            {[
              { value: 'percent', label: 'Percentage (%)' },
              { value: 'flat', label: 'Flat amount (₹)' },
            ].map((o) => (
              <button
                key={o.value}
                type="button"
                className={`Coupon-choice ${form.type === o.value ? 'is-on' : ''}`}
                aria-pressed={form.type === o.value}
                onClick={() => set('type', o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="Coupon-field">
          <label className="Coupon-label" htmlFor="Coupon-value">Discount value {form.type === 'percent' ? '(%)' : '(₹)'}</label>
          <input
            id="Coupon-value"
            type="number"
            min="1"
            className={`Coupon-input ${errors.value ? 'is-invalid' : ''}`}
            value={form.value}
            onChange={(e) => set('value', e.target.value)}
            placeholder={form.type === 'percent' ? '10' : '100'}
          />
          {errors.value && <p className="Coupon-error">{errors.value}</p>}
        </div>

        <div className="Coupon-field">
          <label className="Coupon-label" htmlFor="Coupon-min">Minimum order (₹)</label>
          <input
            id="Coupon-min"
            type="number"
            min="0"
            className={`Coupon-input ${errors.minOrder ? 'is-invalid' : ''}`}
            value={form.minOrder}
            onChange={(e) => set('minOrder', e.target.value)}
          />
          {errors.minOrder && <p className="Coupon-error">{errors.minOrder}</p>}
        </div>

        <div className="Coupon-field">
          <label className="Coupon-label" htmlFor="Coupon-from">Valid from</label>
          <input
            id="Coupon-from"
            type="date"
            className={`Coupon-input ${errors.from ? 'is-invalid' : ''}`}
            value={form.from}
            onChange={(e) => set('from', e.target.value)}
          />
          {errors.from && <p className="Coupon-error">{errors.from}</p>}
        </div>

        <div className="Coupon-field">
          <label className="Coupon-label" htmlFor="Coupon-to">Valid to</label>
          <input
            id="Coupon-to"
            type="date"
            className={`Coupon-input ${errors.to ? 'is-invalid' : ''}`}
            value={form.to}
            min={form.from || undefined}
            onChange={(e) => set('to', e.target.value)}
          />
          {errors.to && <p className="Coupon-error">{errors.to}</p>}
        </div>

        <div className="Coupon-field is-full">
          <label className="Coupon-label" htmlFor="Coupon-limit">Usage limit</label>
          <input
            id="Coupon-limit"
            type="number"
            min="1"
            className={`Coupon-input ${errors.limit ? 'is-invalid' : ''}`}
            value={form.limit}
            onChange={(e) => set('limit', e.target.value)}
          />
          {errors.limit ? <p className="Coupon-error">{errors.limit}</p> : <p className="Coupon-hint">Total number of times this coupon can be used.</p>}
        </div>
      </form>
    </CouponModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Delete confirm                                                     */
/* ------------------------------------------------------------------ */
const CouponConfirm = ({ items, onCancel, onConfirm }) => {
  const single = items.length === 1
  return (
    <CouponModal
      size="sm"
      title={single ? 'Delete coupon?' : `Delete ${formatNumber(items.length)} coupons?`}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="Coupon-btn is-outline" onClick={onCancel}>
            Keep {single ? 'coupon' : 'coupons'}
          </button>
          <button type="button" className="Coupon-btn is-danger" onClick={onConfirm}>
            <CouponIcon name="trash" size={16} />
            Delete
          </button>
        </>
      }
    >
      <div className="Coupon-confirm">
        <div className="Coupon-confirmIcon">
          <CouponIcon name="warning" size={30} />
        </div>
        <p className="Coupon-confirmText">
          {single ? (
            <>
              Coupon <strong>{items[0].code}</strong> will be removed. This can&apos;t be undone.
            </>
          ) : (
            <>The selected coupons will be removed. This can&apos;t be undone.</>
          )}
        </p>
      </div>
    </CouponModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const Coupon = () => {
  const nowRef = useRef(Date.now())
  const today = useMemo(() => startOfDay(nowRef.current), [])
  const [coupons, setCoupons] = useState(() => buildCoupons(nowRef.current))
  const [draft, setDraft] = useState(DEFAULT_FILTERS)
  const [applied, setApplied] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])
  const selectAllRef = useRef(null)

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  /* every coupon with its live status (newest first) */
  const all = useMemo(
    () => coupons.map((c) => ({ ...c, status: couponStatus(c, today) })).sort((a, b) => b.id - a.id),
    [coupons, today]
  )

  const stats = useMemo(
    () => ({
      total: all.length,
      active: all.filter((c) => c.status !== 'Expired').length,
      expired: all.filter((c) => c.status === 'Expired').length,
      used: all.reduce((s, c) => s + c.used, 0),
    }),
    [all]
  )

  /* table filters (applied with the Filter button / Enter) */
  const filtered = useMemo(() => {
    const q = applied.search.trim().toLowerCase()
    return all.filter((c) => {
      if (applied.status !== ALL_STATUS && c.status !== applied.status) return false
      if (applied.type !== ALL_TYPE && c.type !== applied.type) return false
      if (!matchesDate(c, applied.date, today)) return false
      if (q && !`${c.code} ${c.title} ${c.description}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [all, applied, today])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

  useEffect(() => {
    setPage(1)
    setSelected(new Set())
  }, [applied, pageSize])

  /* selection */
  const allOnPage = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const someOnPage = rows.some((r) => selected.has(r.id))
  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = someOnPage && !allOnPage
  }, [someOnPage, allOnPage])

  const toggleRow = (id) =>
    setSelected((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const toggleAll = () =>
    setSelected((s) => {
      const n = new Set(s)
      if (allOnPage) rows.forEach((r) => n.delete(r.id))
      else rows.forEach((r) => n.add(r.id))
      return n
    })

  /* filters */
  const applyFilters = () => setApplied(draft)
  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS)
    setApplied(DEFAULT_FILTERS)
    toast('Filters cleared', 'info')
  }

  /* actions */
  const closeModal = useCallback(() => setModal(null), [])

  const saveCoupon = (data, id) => {
    if (id) {
      setCoupons((list) => list.map((c) => (c.id === id ? { ...c, ...data } : c)))
      toast(`${data.code} updated`)
    } else {
      const nextId = coupons.reduce((m, c) => Math.max(m, c.id), 0) + 1
      setCoupons((list) => [{ ...data, id: nextId, used: 0 }, ...list])
      setDraft(DEFAULT_FILTERS)
      setApplied(DEFAULT_FILTERS)
      toast(`${data.code} created`)
    }
    setModal(null)
  }

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      toast(`${code} copied`)
    } catch {
      toast('Could not copy the code', 'info')
    }
  }

  const expireSelected = () => {
    const yesterday = addDays(today, -1)
    setCoupons((list) =>
      list.map((c) => (selected.has(c.id) ? { ...c, validTo: yesterday, validFrom: Math.min(c.validFrom, yesterday) } : c))
    )
    toast(`${formatNumber(selected.size)} coupon${selected.size > 1 ? 's' : ''} expired`)
    setSelected(new Set())
  }

  const confirmDelete = () => {
    const ids = new Set(modal.items.map((i) => i.id))
    setCoupons((list) => list.filter((c) => !ids.has(c.id)))
    setSelected((s) => {
      const n = new Set(s)
      ids.forEach((id) => n.delete(id))
      return n
    })
    toast(ids.size === 1 ? `${modal.items[0].code} deleted` : `${formatNumber(ids.size)} coupons deleted`, 'danger')
    setModal(null)
  }

  const exportSelected = () => {
    const list = all.filter((c) => selected.has(c.id))
    downloadCsv(list)
    toast(`Exported ${formatNumber(list.length)} coupon${list.length > 1 ? 's' : ''} to CSV`)
  }

  const takenCodes = useMemo(() => {
    if (!modal || modal.type !== 'form') return new Set()
    return new Set(coupons.filter((c) => !modal.coupon || c.id !== modal.coupon.id).map((c) => c.code))
  }, [modal, coupons])

  const STAT_CARDS = [
    { key: 'total', label: 'Total Coupons', value: stats.total, trend: STATS_TREND.total, icon: 'ticket' },
    { key: 'active', label: 'Active Coupons', value: stats.active, trend: STATS_TREND.active, icon: 'checkCircle' },
    { key: 'expired', label: 'Expired Coupons', value: stats.expired, trend: STATS_TREND.expired, icon: 'clock' },
    { key: 'used', label: 'Total Used', value: stats.used, trend: STATS_TREND.used, icon: 'users' },
  ]

  return (
    <section className="Coupon">
      {/* Header */}
      <header className="Coupon-header">
        <CouponLotus />
        <div className="Coupon-brand">
          <CouponBadge />
          <div>
            <h1 className="Coupon-title">Discount Coupon Management</h1>
            <p className="Coupon-subtitle">Create and manage discount coupons for your customers.</p>
          </div>
        </div>
        <button type="button" className="Coupon-btn is-gold is-add" onClick={() => setModal({ type: 'form', coupon: null })}>
          <CouponIcon name="plus" size={18} />
          Add New Coupon
        </button>
      </header>

      {/* Stats */}
      <div className="Coupon-stats">
        {STAT_CARDS.map((s) => (
          <div key={s.key} className={`Coupon-statCard is-${s.key}`}>
            <span className="Coupon-statIcon">
              <CouponIcon name={s.icon} size={28} />
            </span>
            <span className="Coupon-statBody">
              <span className="Coupon-statLabel">{s.label}</span>
              <span className="Coupon-statRow">
                <strong className="Coupon-statValue">{formatNumber(s.value)}</strong>
                <span className="Coupon-trend">↑ {s.trend}%</span>
              </span>
            </span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="Coupon-toolbar">
        <div className="Coupon-search">
          <CouponIcon name="search" size={18} />
          <input
            type="search"
            value={draft.search}
            onChange={(e) => setDraft((d) => ({ ...d, search: e.target.value }))}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            placeholder="Search by coupon code or title..."
            aria-label="Search coupons"
          />
        </div>
        <CouponDropdown className="is-toolbar" value={draft.status} onChange={(v) => setDraft((d) => ({ ...d, status: v }))} options={STATUS_OPTIONS} ariaLabel="Filter by status" />
        <CouponDropdown className="is-toolbar is-type" value={draft.type} onChange={(v) => setDraft((d) => ({ ...d, type: v }))} options={TYPE_OPTIONS} ariaLabel="Filter by discount type" />
        <CouponDateRange value={draft.date} onChange={(date) => setDraft((d) => ({ ...d, date }))} />
        <button type="button" className="Coupon-btn is-purple is-filter" onClick={applyFilters}>
          <CouponIcon name="filter" size={17} />
          Filter
        </button>
        <button type="button" className="Coupon-btn is-outline is-filter" onClick={resetFilters}>
          <CouponIcon name="reset" size={17} />
          Reset
        </button>
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="Coupon-bulk" role="status">
          <span className="Coupon-bulkCount">{formatNumber(selected.size)} selected</span>
          <div className="Coupon-bulkActions">
            <button type="button" className="Coupon-btn is-ghost is-sm" onClick={exportSelected}>
              <CouponIcon name="download" size={15} />
              Export
            </button>
            <button type="button" className="Coupon-btn is-ghost is-sm" onClick={expireSelected}>
              <CouponIcon name="clock" size={15} />
              Expire now
            </button>
            <button type="button" className="Coupon-btn is-danger is-sm" onClick={() => setModal({ type: 'delete', items: all.filter((c) => selected.has(c.id)) })}>
              <CouponIcon name="trash" size={15} />
              Delete
            </button>
            <button type="button" className="Coupon-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="Coupon-card">
        <div className="Coupon-tableWrap">
          <table className="Coupon-table">
            <thead>
              <tr>
                <th className="Coupon-colCheck">
                  <label className="Coupon-check">
                    <input ref={selectAllRef} type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all on this page" />
                    <span className="Coupon-checkBox" />
                  </label>
                </th>
                <th>Coupon Code</th>
                <th>Title</th>
                <th className="is-center">Discount</th>
                <th className="is-center">Min Order</th>
                <th className="is-center">Valid From – To</th>
                <th className="is-center">Usage Limit</th>
                <th className="is-center">Used</th>
                <th>Status</th>
                <th className="Coupon-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className={selected.has(c.id) ? 'is-selected' : ''}>
                  <td className="Coupon-colCheck">
                    <label className="Coupon-check">
                      <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleRow(c.id)} aria-label={`Select coupon ${c.code}`} />
                      <span className="Coupon-checkBox" />
                    </label>
                  </td>
                  <td className="Coupon-cellCode">
                    <span className="Coupon-code">{c.code}</span>
                  </td>
                  <td className="Coupon-cellTitle">
                    <strong className="Coupon-titleText" title={c.title}>{c.title}</strong>
                    <small className="Coupon-descText" title={c.description}>{c.description}</small>
                  </td>
                  <td data-label="Discount" className="is-center">
                    <CouponDiscount coupon={c} />
                  </td>
                  <td data-label="Min order" className="is-center Coupon-num">{money(c.minOrder)}</td>
                  <td data-label="Valid" className="is-center Coupon-valid">{formatRange(c.validFrom, c.validTo)}</td>
                  <td data-label="Limit" className="is-center Coupon-num">{formatNumber(c.limit)}</td>
                  <td data-label="Used" className="is-center Coupon-num">{formatNumber(c.used)}</td>
                  <td data-label="Status">
                    <CouponStatus status={c.status} />
                  </td>
                  <td className="Coupon-cellActions">
                    <div className="Coupon-actions">
                      <button type="button" className="Coupon-action is-view" title="View" aria-label={`View ${c.code}`} onClick={() => setModal({ type: 'view', coupon: c })}>
                        <CouponIcon name="eye" size={16} />
                      </button>
                      <button type="button" className="Coupon-action is-edit" title="Edit" aria-label={`Edit ${c.code}`} onClick={() => setModal({ type: 'form', coupon: c })}>
                        <CouponIcon name="edit" size={16} />
                      </button>
                      <button type="button" className="Coupon-action is-delete" title="Delete" aria-label={`Delete ${c.code}`} onClick={() => setModal({ type: 'delete', items: [c] })}>
                        <CouponIcon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="Coupon-empty">
              <div className="Coupon-emptyIcon">
                <CouponIcon name="ticket" size={28} />
              </div>
              <h3>No coupons found</h3>
              <p>Try a different search or clear your filters.</p>
              <button type="button" className="Coupon-btn is-outline" onClick={resetFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>

        <footer className="Coupon-footer">
          <p className="Coupon-showing">
            {filtered.length === 0
              ? 'Showing 0 coupons'
              : `Showing ${formatNumber(startIdx + 1)} to ${formatNumber(Math.min(startIdx + pageSize, filtered.length))} of ${formatNumber(filtered.length)} coupons`}
          </p>
          <div className="Coupon-footerRight">
            <CouponDropdown className="is-mini" value={pageSize} onChange={setPageSize} options={PAGE_SIZE_OPTIONS} ariaLabel="Rows per page" align="right" openUp />
            <nav className="Coupon-pagination" aria-label="Pagination">
              <button type="button" className="Coupon-page is-arrow" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
                <CouponIcon name="left" size={16} />
              </button>
              {pageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="Coupon-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`Coupon-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? 'page' : undefined}
                  >
                    {formatNumber(n)}
                  </button>
                )
              )}
              <button type="button" className="Coupon-page is-arrow" onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">
                <CouponIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {modal && modal.type === 'view' && (
        <CouponView coupon={modal.coupon} onClose={closeModal} onEdit={(c) => setModal({ type: 'form', coupon: c })} onCopy={copyCode} />
      )}
      {modal && modal.type === 'form' && (
        <CouponForm coupon={modal.coupon} today={today} takenCodes={takenCodes} onSave={saveCoupon} onClose={closeModal} />
      )}
      {modal && modal.type === 'delete' && <CouponConfirm items={modal.items} onCancel={closeModal} onConfirm={confirmDelete} />}

      {/* Toasts */}
      <div className="Coupon-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`Coupon-toast is-${t.type}`}>
            <CouponIcon name={t.type === 'danger' ? 'trash' : t.type === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Coupon