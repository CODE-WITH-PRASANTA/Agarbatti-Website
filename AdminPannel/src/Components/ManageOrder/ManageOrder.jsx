import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './ManageOrder.css'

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
  hourglass: (
    <>
      <path d="M6 3h12M6 21h12" />
      <path d="M7 3c0 5 5 6 5 9s-5 4-5 9" />
      <path d="M17 3c0 5-5 6-5 9s5 4 5 9" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v12M7 11l5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  card: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <path d="M2 10h20M6 15h4" />
    </>
  ),
  cash: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="3" />
      <path d="M6 12h.01M18 12h.01" />
    </>
  ),
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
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

const ManageOrderIcon = ({ name, size = 18 }) => (
  <svg
    className="ManageOrder-icon"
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

const ManageOrderLotus = () => (
  <svg className="ManageOrder-lotus" viewBox="0 0 64 64" aria-hidden="true">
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
const STATUSES = ['Delivered', 'Processing', 'Pending', 'Cancelled']
const PAYMENTS = ['UPI', 'Card', 'COD']

const STATUS_OPTIONS = [{ value: 'All Status', label: 'All Status' }, ...STATUSES.map((s) => ({ value: s, label: s }))]
const PAYMENT_OPTIONS = [
  { value: 'All Payment Method', label: 'All Payment Method' },
  ...PAYMENTS.map((p) => ({ value: p, label: p === 'COD' ? 'Cash on Delivery' : p === 'Card' ? 'Card' : 'UPI' })),
]
const TIME_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
]
const RANGE_OPTIONS = [
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
  { value: '90', label: 'Last 90 Days' },
]
const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5 / page' },
  { value: 10, label: '10 / page' },
  { value: 20, label: '20 / page' },
]
const TREND = {
  7: { total: 9.8, delivered: 11.2, processing: 6.4, pending: 4.9 },
  30: { total: 12.5, delivered: 14.2, processing: 8.1, pending: 6.7 },
  90: { total: 15.3, delivered: 16.8, processing: 10.2, pending: 8.4 },
}
const STATUS_STEP = { Pending: 0, Processing: 1, Delivered: 2 }

const PRODUCTS = [
  { name: 'Sandalwood Premium', cat: 'Premium', emoji: '🪔' },
  { name: 'Rose Fragrance', cat: 'Floral', emoji: '🌹' },
  { name: 'Divine Pooja Sticks', cat: 'Religious', emoji: '🕯️' },
  { name: 'Lavender Premium', cat: 'Aromatic', emoji: '🪻' },
  { name: 'Jasmine Bliss', cat: 'Floral', emoji: '🌼' },
  { name: 'Champa Classic', cat: 'Floral', emoji: '🌸' },
  { name: 'Oud Royal', cat: 'Premium', emoji: '🪔' },
  { name: 'Chandan Pure', cat: 'Woody', emoji: '🪵' },
  { name: 'Tulsi Calm', cat: 'Herbal', emoji: '🌿' },
  { name: 'Nag Champa Gold', cat: 'Aromatic', emoji: '🪻' },
  { name: 'Loban Divine', cat: 'Religious', emoji: '🕯️' },
  { name: 'Cedar Signature', cat: 'Woody', emoji: '🪵' },
  { name: 'Kesar Royal', cat: 'Premium', emoji: '🪔' },
  { name: 'Mogra Bliss', cat: 'Floral', emoji: '🌼' },
  { name: 'Guggul Pure', cat: 'Religious', emoji: '🕯️' },
  { name: 'Mint Calm', cat: 'Herbal', emoji: '🌿' },
]
const PRODUCT_MAP = PRODUCTS.reduce((m, p) => ({ ...m, [p.name]: p }), {})

const FIRST_NAMES = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Rohit', 'Ananya', 'Vikram', 'Neha', 'Arjun', 'Pooja', 'Sanjay', 'Kavya', 'Manish', 'Divya', 'Suresh', 'Ritu', 'Deepak', 'Meera', 'Nikhil', 'Isha', 'Soumya', 'Biswajit', 'Smruti', 'Debasis']
const LAST_NAMES = ['Sharma', 'Das', 'Kumar', 'Patel', 'Kapoor', 'Mishra', 'Singh', 'Nayak', 'Gupta', 'Mohanty', 'Verma', 'Panda', 'Reddy', 'Joshi', 'Behera', 'Rao']
const CITIES = ['Bhubaneswar', 'Cuttack', 'Puri', 'Mumbai', 'Delhi', 'Bengaluru', 'Kolkata', 'Pune', 'Jaipur', 'Ahmedabad', 'Chennai', 'Hyderabad']
const NOTES = [
  '<p>Customer asked for <b>gift wrapping</b>.</p>',
  '<p>Please deliver <i>after 6 PM</i>.</p>',
  '<p>Repeat customer. Add a free sample pack.</p><ul><li>Sandalwood</li><li>Rose</li></ul>',
  '<p>Call before delivery. Gate code is shared by phone.</p>',
]

const seededRandom = (seed) => {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

const makePerson = (name, rand) => ({
  name,
  phone: `+91 9${Math.floor(100000000 + rand() * 899999999)}`.replace(/^(\+91 \d{5})(\d+)/, '$1 $2'),
  email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
  city: CITIES[Math.floor(rand() * CITIES.length)],
})

const buildOrders = (now) => {
  const rand = seededRandom(7)
  const TOTAL = 1248
  const fixed = [
    { name: 'Rahul Sharma', items: [{ name: 'Sandalwood Premium', qty: 2 }], amount: 1250, pay: 'UPI', status: 'Delivered' },
    { name: 'Priya Das', items: [{ name: 'Rose Fragrance', qty: 1 }], amount: 850, pay: 'Card', status: 'Processing' },
    { name: 'Amit Kumar', items: [{ name: 'Divine Pooja Sticks', qty: 3 }], amount: 2100, pay: 'COD', status: 'Pending' },
    { name: 'Sneha Patel', items: [{ name: 'Lavender Premium', qty: 1 }], amount: 650, pay: 'UPI', status: 'Delivered' },
    { name: 'Rohit Kapoor', items: [{ name: 'Jasmine Bliss', qty: 2 }], amount: 1180, pay: 'Card', status: 'Delivered' },
  ]

  // remaining statuses so the totals match 856 / 273 / 119
  const pool = [
    ...Array(853).fill('Delivered'),
    ...Array(272).fill('Processing'),
    ...Array(118).fill('Pending'),
  ]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }

  const list = []
  let cursor = now - 25 * 60000
  for (let i = 0; i < TOTAL; i++) {
    const base = fixed[i]
    let order
    if (base) {
      order = {
        customer: makePerson(base.name, rand),
        items: base.items,
        amount: base.amount,
        pay: base.pay,
        status: base.status,
        notes: '',
      }
    } else {
      const name = `${FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)]}`
      const distinct = rand() < 0.28 ? 2 : 1
      const picked = new Set()
      while (picked.size < distinct) picked.add(PRODUCTS[Math.floor(rand() * PRODUCTS.length)].name)
      order = {
        customer: makePerson(name, rand),
        items: [...picked].map((p) => ({ name: p, qty: 1 + Math.floor(rand() * 2) })),
        amount: Math.round((300 + rand() * 3200) / 10) * 10,
        pay: PAYMENTS[Math.floor(rand() * PAYMENTS.length)],
        status: pool[i - fixed.length],
        notes: rand() < 0.11 ? NOTES[Math.floor(rand() * NOTES.length)] : '',
      }
    }
    list.push({ id: TOTAL - i, ts: cursor, ...order })
    cursor -= Math.round((18 + rand() * 28) * 60000)
  }
  return list
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const DAY = 86400000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`
const formatNumber = (n) => Number(n).toLocaleString('en-IN')
const pad = (n) => String(n).padStart(2, '0')

const formatDate = (ts) => {
  const d = new Date(ts)
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

const formatTime = (ts) => {
  const d = new Date(ts)
  const h = d.getHours()
  return `${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`
}

const orderCode = (id) => `#AGB-${id}`
const itemCount = (o) => o.items.reduce((s, i) => s + i.qty, 0)
const slug = (s) => String(s).toLowerCase()
const initials = (name) =>
  name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
const tone = (name) => [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 6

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
  const head = ['Order ID', 'Customer', 'Phone', 'Email', 'Products', 'Items', 'Amount (INR)', 'Payment', 'Status', 'Order Date', 'Order Time']
  const rows = list.map((o) => [
    orderCode(o.id),
    o.customer.name,
    o.customer.phone,
    o.customer.email,
    o.items.map((i) => `${i.name} x${i.qty}`).join('; '),
    itemCount(o),
    o.amount,
    o.pay,
    o.status,
    formatDate(o.ts),
    formatTime(o.ts),
  ])
  const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const d = new Date()
  a.href = url
  a.download = `orders-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/* ------------------------------------------------------------------ */
/*  Custom dropdown                                                    */
/* ------------------------------------------------------------------ */
const ManageOrderDropdown = ({ value, options, onChange, className = '', ariaLabel, align = 'left', icon, openUp = false }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)
  const current = options.find((o) => o.value === value)

  return (
    <div className={`ManageOrder-dropdown ${className}`} ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={`ManageOrder-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {icon && <ManageOrderIcon name={icon} size={17} />}
        <span className="ManageOrder-dropdownValue">{current ? current.label : 'Select'}</span>
        <ManageOrderIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`ManageOrder-dropdownMenu is-${align} ${openUp ? 'is-up' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`ManageOrder-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <ManageOrderIcon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Rich text editor (order notes)                                     */
/* ------------------------------------------------------------------ */
const EDITOR_TOOLS = [
  { cmd: 'bold', label: <b>B</b>, title: 'Bold' },
  { cmd: 'italic', label: <i>I</i>, title: 'Italic' },
  { cmd: 'underline', label: <u>U</u>, title: 'Underline' },
  { sep: true },
  { cmd: 'insertUnorderedList', label: '• List', title: 'Bullet list' },
  { cmd: 'insertOrderedList', label: '1. List', title: 'Numbered list' },
  { sep: true },
  { cmd: 'justifyLeft', label: 'Left', title: 'Align left' },
  { cmd: 'justifyCenter', label: 'Center', title: 'Align center' },
  { sep: true },
  { cmd: 'undo', label: 'Undo', title: 'Undo' },
  { cmd: 'redo', label: 'Redo', title: 'Redo' },
  { cmd: 'removeFormat', label: 'Clear', title: 'Clear formatting' },
]

const ManageOrderEditor = ({ value, onChange }) => {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = sanitizeHtml(value)
    // the editor owns its content after the first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sync = () => {
    if (!ref.current) return
    const empty = !ref.current.textContent.trim() && !ref.current.querySelector('li')
    onChange(empty ? '' : ref.current.innerHTML)
  }

  const run = (cmd) => {
    ref.current.focus()
    document.execCommand(cmd, false, null)
    sync()
  }

  const onPaste = (e) => {
    e.preventDefault()
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
  }

  return (
    <div className="ManageOrder-editor">
      <div className="ManageOrder-editorToolbar" role="toolbar" aria-label="Text formatting">
        {EDITOR_TOOLS.map((t, i) =>
          t.sep ? (
            <span key={`sep-${i}`} className="ManageOrder-editorSep" />
          ) : (
            <button
              key={t.cmd}
              type="button"
              className="ManageOrder-editorBtn"
              title={t.title}
              aria-label={t.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => run(t.cmd)}
            >
              {t.label}
            </button>
          )
        )}
      </div>
      <div
        ref={ref}
        className="ManageOrder-editorBody"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Order notes"
        data-placeholder="Add delivery instructions or internal notes..."
        onInput={sync}
        onBlur={sync}
        onPaste={onPaste}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Small shared pieces                                                */
/* ------------------------------------------------------------------ */
const ManageOrderModal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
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
    <div className="ManageOrder-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`ManageOrder-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="ManageOrder-modalHeader">
          <div>
            <h2 className="ManageOrder-modalTitle">{title}</h2>
            {subtitle && <p className="ManageOrder-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="ManageOrder-modalClose" onClick={onClose} aria-label="Close">
            <ManageOrderIcon name="close" />
          </button>
        </header>
        <div className="ManageOrder-modalBody">{children}</div>
        {footer && <footer className="ManageOrder-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

const ManageOrderThumb = ({ name, small = false }) => {
  const p = PRODUCT_MAP[name] || { cat: 'Premium', emoji: '🪔' }
  return (
    <div className={`ManageOrder-thumb is-${slug(p.cat)} ${small ? 'is-small' : ''}`}>
      <span className="ManageOrder-thumbEmoji" aria-hidden="true">
        {p.emoji}
      </span>
    </div>
  )
}

const ManageOrderAvatar = ({ name, large = false }) => (
  <span className={`ManageOrder-avatar is-tone${tone(name)} ${large ? 'is-large' : ''}`}>{initials(name)}</span>
)

const ManageOrderStatus = ({ status }) => (
  <span className={`ManageOrder-status is-${slug(status)}`}>
    <i className="ManageOrder-statusDot" />
    {status}
  </span>
)

const ManageOrderPayment = ({ method }) => (
  <span className="ManageOrder-payment">
    {method === 'UPI' && (
      <svg className="ManageOrder-paymentIcon" viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">
        <path d="M13 1.5 17 7l-4 5.5" fill="none" stroke="#f08a24" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.5 1.5 22.5 7l-4 5.5" fill="none" stroke="#2f9d4f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M1.5 2v6a3 3 0 0 0 3 3H9" fill="none" stroke="#5b1f6e" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )}
    {method === 'Card' && (
      <span className="ManageOrder-paymentIcon is-card">
        <ManageOrderIcon name="card" size={20} />
      </span>
    )}
    {method === 'COD' && (
      <span className="ManageOrder-paymentIcon is-cash">
        <ManageOrderIcon name="cash" size={20} />
      </span>
    )}
    <span>{method}</span>
  </span>
)

/* ------------------------------------------------------------------ */
/*  View modal                                                         */
/* ------------------------------------------------------------------ */
const TIMELINE = [
  { label: 'Order placed', sub: 'We received the order' },
  { label: 'Processing', sub: 'Packing the items' },
  { label: 'Delivered', sub: 'Handed to the customer' },
]

const ManageOrderView = ({ order, onClose, onEdit }) => {
  const step = STATUS_STEP[order.status]
  const cancelled = order.status === 'Cancelled'
  const notesHtml = sanitizeHtml(order.notes)

  return (
    <ManageOrderModal
      size="lg"
      title={`Order ${orderCode(order.id)}`}
      subtitle={`Placed on ${formatDate(order.ts)} at ${formatTime(order.ts)}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ManageOrder-btn is-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="ManageOrder-btn is-purple" onClick={() => onEdit(order)}>
            <ManageOrderIcon name="edit" size={16} />
            Edit order
          </button>
        </>
      }
    >
      <div className="ManageOrder-detail">
        <div className="ManageOrder-detailTop">
          <ManageOrderStatus status={order.status} />
          <strong className="ManageOrder-detailAmount">{formatPrice(order.amount)}</strong>
        </div>

        {cancelled ? (
          <div className="ManageOrder-cancelBanner">
            <ManageOrderIcon name="warning" size={20} />
            <span>This order was cancelled. No delivery is scheduled.</span>
          </div>
        ) : (
          <ol className="ManageOrder-timeline">
            {TIMELINE.map((t, i) => (
              <li key={t.label} className={`ManageOrder-timelineStep ${i <= step ? 'is-done' : ''} ${i === step ? 'is-current' : ''}`}>
                <span className="ManageOrder-timelineDot">{i <= step ? <ManageOrderIcon name="check" size={14} /> : null}</span>
                <strong>{t.label}</strong>
                <small>{i === 0 ? formatDate(order.ts) : t.sub}</small>
              </li>
            ))}
          </ol>
        )}

        <div className="ManageOrder-detailCols">
          <section className="ManageOrder-panel">
            <h4 className="ManageOrder-panelTitle">Customer</h4>
            <div className="ManageOrder-person">
              <ManageOrderAvatar name={order.customer.name} large />
              <strong>{order.customer.name}</strong>
            </div>
            <ul className="ManageOrder-contact">
              <li>
                <ManageOrderIcon name="phone" size={16} />
                {order.customer.phone}
              </li>
              <li>
                <ManageOrderIcon name="mail" size={16} />
                {order.customer.email}
              </li>
              <li>
                <ManageOrderIcon name="pin" size={16} />
                {order.customer.city}
              </li>
            </ul>
          </section>

          <section className="ManageOrder-panel">
            <h4 className="ManageOrder-panelTitle">Payment</h4>
            <div className="ManageOrder-payRow">
              <ManageOrderPayment method={order.pay} />
            </div>
            <dl className="ManageOrder-payList">
              <div>
                <dt>Items</dt>
                <dd>{itemCount(order)}</dd>
              </div>
              <div>
                <dt>Order total</dt>
                <dd>{formatPrice(order.amount)}</dd>
              </div>
              <div>
                <dt>Payment status</dt>
                <dd>{order.pay === 'COD' && order.status !== 'Delivered' ? 'Pay on delivery' : order.status === 'Cancelled' ? 'Not charged' : 'Paid'}</dd>
              </div>
            </dl>
          </section>
        </div>

        <section className="ManageOrder-panel">
          <h4 className="ManageOrder-panelTitle">Products</h4>
          <ul className="ManageOrder-itemList">
            {order.items.map((it) => (
              <li key={it.name} className="ManageOrder-item">
                <ManageOrderThumb name={it.name} small />
                <div className="ManageOrder-itemText">
                  <strong>{it.name}</strong>
                  <span>{PRODUCT_MAP[it.name] ? PRODUCT_MAP[it.name].cat : 'Incense'}</span>
                </div>
                <span className="ManageOrder-itemQty">× {it.qty}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ManageOrder-panel">
          <h4 className="ManageOrder-panelTitle">Order notes</h4>
          {notesHtml ? (
            <div className="ManageOrder-richText" dangerouslySetInnerHTML={{ __html: notesHtml }} />
          ) : (
            <p className="ManageOrder-muted">No notes added for this order.</p>
          )}
        </section>
      </div>
    </ManageOrderModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Edit modal                                                         */
/* ------------------------------------------------------------------ */
const ManageOrderEdit = ({ order, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: order.customer.name,
    amount: String(order.amount),
    status: order.status,
    pay: order.pay,
    notes: order.notes,
  })
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.name.trim()) er.name = 'Enter the customer name.'
    if (!form.amount || Number(form.amount) <= 0) er.amount = 'Enter an amount above 0.'
    setErrors(er)
    if (Object.keys(er).length) return
    onSave(order.id, {
      customer: { ...order.customer, name: form.name.trim() },
      amount: Number(form.amount),
      status: form.status,
      pay: form.pay,
      notes: sanitizeHtml(form.notes),
    })
  }

  return (
    <ManageOrderModal
      size="lg"
      title={`Edit ${orderCode(order.id)}`}
      subtitle="Update the order details and save your changes."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ManageOrder-btn is-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="ManageOrder-form" className="ManageOrder-btn is-gold">
            Save changes
          </button>
        </>
      }
    >
      <form id="ManageOrder-form" className="ManageOrder-form" onSubmit={submit} noValidate>
        <div className="ManageOrder-field is-full">
          <label className="ManageOrder-label">Order status</label>
          <div className="ManageOrder-choiceGrid" role="group" aria-label="Order status">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                className={`ManageOrder-choice is-${slug(s)} ${form.status === s ? 'is-on' : ''}`}
                aria-pressed={form.status === s}
                onClick={() => set('status', s)}
              >
                <i className="ManageOrder-statusDot" />
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="ManageOrder-field">
          <label className="ManageOrder-label" htmlFor="ManageOrder-name">Customer name</label>
          <input
            id="ManageOrder-name"
            className={`ManageOrder-input ${errors.name ? 'is-invalid' : ''}`}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            maxLength={50}
          />
          {errors.name && <p className="ManageOrder-error">{errors.name}</p>}
        </div>

        <div className="ManageOrder-field">
          <label className="ManageOrder-label" htmlFor="ManageOrder-amount">Amount (₹)</label>
          <input
            id="ManageOrder-amount"
            type="number"
            min="0"
            className={`ManageOrder-input ${errors.amount ? 'is-invalid' : ''}`}
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
          />
          {errors.amount && <p className="ManageOrder-error">{errors.amount}</p>}
        </div>

        <div className="ManageOrder-field is-full">
          <label className="ManageOrder-label">Payment method</label>
          <ManageOrderDropdown
            className="is-form"
            value={form.pay}
            onChange={(v) => set('pay', v)}
            options={PAYMENT_OPTIONS.slice(1)}
            ariaLabel="Payment method"
          />
        </div>

        <div className="ManageOrder-field is-full">
          <label className="ManageOrder-label">Order notes</label>
          <ManageOrderEditor value={form.notes} onChange={(html) => set('notes', html)} />
        </div>
      </form>
    </ManageOrderModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Delete confirm                                                     */
/* ------------------------------------------------------------------ */
const ManageOrderConfirm = ({ items, onCancel, onConfirm }) => {
  const single = items.length === 1
  return (
    <ManageOrderModal
      size="sm"
      title={single ? 'Delete order?' : `Delete ${items.length} orders?`}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="ManageOrder-btn is-ghost" onClick={onCancel}>
            Keep {single ? 'order' : 'orders'}
          </button>
          <button type="button" className="ManageOrder-btn is-danger" onClick={onConfirm}>
            <ManageOrderIcon name="trash" size={16} />
            Delete
          </button>
        </>
      }
    >
      <div className="ManageOrder-confirm">
        <div className="ManageOrder-confirmIcon">
          <ManageOrderIcon name="warning" size={30} />
        </div>
        <p className="ManageOrder-confirmText">
          {single ? (
            <>
              Order <strong>{orderCode(items[0].id)}</strong> by {items[0].customer.name} will be removed. This can&apos;t be undone.
            </>
          ) : (
            <>The selected orders will be removed. This can&apos;t be undone.</>
          )}
        </p>
      </div>
    </ManageOrderModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const ManageOrder = () => {
  const nowRef = useRef(Date.now())
  const [orders, setOrders] = useState(() => buildOrders(nowRef.current))
  const [range, setRange] = useState('30')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [payment, setPayment] = useState('All Payment Method')
  const [time, setTime] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])
  const selectAllRef = useRef(null)

  const toast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  /* orders inside the chosen dashboard period */
  const inRange = useMemo(() => {
    const cutoff = nowRef.current - Number(range) * DAY
    return orders.filter((o) => o.ts >= cutoff)
  }, [orders, range])

  const stats = useMemo(() => {
    const count = (s) => inRange.filter((o) => o.status === s).length
    return {
      total: inRange.length,
      delivered: count('Delivered'),
      processing: count('Processing'),
      pending: count('Pending'),
    }
  }, [inRange])

  /* table filters */
  const filtered = useMemo(() => {
    const now = nowRef.current
    const todayStart = new Date(now).setHours(0, 0, 0, 0)
    const q = search.trim().toLowerCase().replace(/^#/, '')
    return inRange.filter((o) => {
      if (status !== 'All Status' && o.status !== status) return false
      if (payment !== 'All Payment Method' && o.pay !== payment) return false
      if (time === 'today' && o.ts < todayStart) return false
      if (time === 'yesterday' && !(o.ts >= todayStart - DAY && o.ts < todayStart)) return false
      if ((time === '7' || time === '30') && o.ts < now - Number(time) * DAY) return false
      if (q) {
        const hay = `${orderCode(o.id)} ${o.customer.name} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [inRange, search, status, payment, time])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

  useEffect(() => {
    setPage(1)
  }, [search, status, payment, time, range, pageSize])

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
  const bulkStatus = (next) => {
    setOrders((list) => list.map((o) => (selected.has(o.id) ? { ...o, status: next } : o)))
    toast(`${selected.size} order${selected.size > 1 ? 's' : ''} marked ${next.toLowerCase()}`)
    setSelected(new Set())
  }

  const saveOrder = (id, patch) => {
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)))
    toast(`${orderCode(id)} updated`)
    setModal(null)
  }

  const confirmDelete = () => {
    const ids = new Set(modal.items.map((i) => i.id))
    setOrders((list) => list.filter((o) => !ids.has(o.id)))
    setSelected((s) => {
      const n = new Set(s)
      ids.forEach((id) => n.delete(id))
      return n
    })
    toast(ids.size === 1 ? `${orderCode(modal.items[0].id)} deleted` : `${ids.size} orders deleted`, 'danger')
    setModal(null)
  }

  const exportOrders = () => {
    const list = selected.size ? orders.filter((o) => selected.has(o.id)) : filtered
    if (!list.length) {
      toast('There are no orders to export', 'info')
      return
    }
    downloadCsv(list)
    toast(`Exported ${formatNumber(list.length)} order${list.length > 1 ? 's' : ''} to CSV`)
  }

  const hasFilter = search || status !== 'All Status' || payment !== 'All Payment Method' || time !== 'all'
  const resetFilters = () => {
    setSearch('')
    setStatus('All Status')
    setPayment('All Payment Method')
    setTime('all')
    toast('Filters cleared', 'info')
  }

  const closeModal = useCallback(() => setModal(null), [])
  const trend = TREND[range]

  const STAT_CARDS = [
    { key: 'total', label: 'Total Orders', value: stats.total, trend: trend.total, icon: 'cart', filter: 'All Status' },
    { key: 'delivered', label: 'Delivered', value: stats.delivered, trend: trend.delivered, icon: 'checkCircle', filter: 'Delivered' },
    { key: 'processing', label: 'Processing', value: stats.processing, trend: trend.processing, icon: 'clock', filter: 'Processing' },
    { key: 'pending', label: 'Pending', value: stats.pending, trend: trend.pending, icon: 'hourglass', filter: 'Pending' },
  ]

  return (
    <section className="ManageOrder">
      {/* Header */}
      <header className="ManageOrder-header">
        <div className="ManageOrder-brand">
          <ManageOrderLotus />
          <div>
            <h1 className="ManageOrder-title">Manage Orders</h1>
            <p className="ManageOrder-subtitle">View and manage all customer orders.</p>
          </div>
        </div>
        <ManageOrderDropdown
          className="is-range"
          value={range}
          onChange={setRange}
          options={RANGE_OPTIONS}
          ariaLabel="Date range"
          icon="calendar"
          align="right"
        />
      </header>

      {/* Stats */}
      <div className="ManageOrder-stats">
        {STAT_CARDS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`ManageOrder-statCard is-${s.key} ${status === s.filter ? 'is-active' : ''}`}
            onClick={() => setStatus(s.filter)}
            aria-pressed={status === s.filter}
            title={`Show ${s.label.toLowerCase()}`}
          >
            <span className="ManageOrder-statIcon">
              <ManageOrderIcon name={s.icon} size={26} />
            </span>
            <span className="ManageOrder-statBody">
              <span className="ManageOrder-statLabel">{s.label}</span>
              <span className="ManageOrder-statRow">
                <strong className="ManageOrder-statValue">{formatNumber(s.value)}</strong>
                <span className="ManageOrder-trend">↑ {s.trend}%</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="ManageOrder-toolbar">
        <div className="ManageOrder-search">
          <ManageOrderIcon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name..."
            aria-label="Search orders"
          />
        </div>
        <ManageOrderDropdown className="is-toolbar" value={status} onChange={setStatus} options={STATUS_OPTIONS} ariaLabel="Filter by status" />
        <ManageOrderDropdown className="is-toolbar is-wide" value={payment} onChange={setPayment} options={PAYMENT_OPTIONS} ariaLabel="Filter by payment method" />
        <ManageOrderDropdown className="is-toolbar" value={time} onChange={setTime} options={TIME_OPTIONS} ariaLabel="Filter by time" />
        {hasFilter && (
          <button type="button" className="ManageOrder-btn is-ghost" onClick={resetFilters}>
            Reset
          </button>
        )}
        <button type="button" className="ManageOrder-btn is-purple is-export" onClick={exportOrders}>
          <ManageOrderIcon name="download" size={17} />
          Export
        </button>
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="ManageOrder-bulk" role="status">
          <span className="ManageOrder-bulkCount">{selected.size} selected</span>
          <div className="ManageOrder-bulkActions">
            <button type="button" className="ManageOrder-btn is-ghost is-sm" onClick={() => bulkStatus('Delivered')}>
              Mark delivered
            </button>
            <button type="button" className="ManageOrder-btn is-ghost is-sm" onClick={() => bulkStatus('Processing')}>
              Mark processing
            </button>
            <button type="button" className="ManageOrder-btn is-ghost is-sm" onClick={() => bulkStatus('Pending')}>
              Mark pending
            </button>
            <button
              type="button"
              className="ManageOrder-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: orders.filter((o) => selected.has(o.id)) })}
            >
              <ManageOrderIcon name="trash" size={15} />
              Delete
            </button>
            <button type="button" className="ManageOrder-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="ManageOrder-card">
        <div className="ManageOrder-tableWrap">
          <table className="ManageOrder-table">
            <thead>
              <tr>
                <th className="ManageOrder-colCheck">
                  <label className="ManageOrder-check">
                    <input ref={selectAllRef} type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all on this page" />
                    <span className="ManageOrder-checkBox" />
                  </label>
                </th>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Products</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Order Date</th>
                <th className="ManageOrder-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const first = o.items[0]
                return (
                  <tr key={o.id} className={selected.has(o.id) ? 'is-selected' : ''}>
                    <td className="ManageOrder-colCheck">
                      <label className="ManageOrder-check">
                        <input type="checkbox" checked={selected.has(o.id)} onChange={() => toggleRow(o.id)} aria-label={`Select ${orderCode(o.id)}`} />
                        <span className="ManageOrder-checkBox" />
                      </label>
                    </td>
                    <td className="ManageOrder-cellId">
                      <span className="ManageOrder-orderId">{orderCode(o.id)}</span>
                    </td>
                    <td className="ManageOrder-cellCustomer">
                      <div className="ManageOrder-customer">
                        <ManageOrderAvatar name={o.customer.name} />
                        <strong className="ManageOrder-customerName">{o.customer.name}</strong>
                      </div>
                    </td>
                    <td className="ManageOrder-cellProducts">
                      <div className="ManageOrder-product">
                        <ManageOrderThumb name={first.name} />
                        <div className="ManageOrder-productText">
                          <strong className="ManageOrder-productName">
                            {first.name}
                            {o.items.length > 1 && <em className="ManageOrder-more">+{o.items.length - 1} more</em>}
                          </strong>
                          <span className="ManageOrder-productItems">
                            ({itemCount(o)} {itemCount(o) === 1 ? 'Item' : 'Items'})
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Amount" className="ManageOrder-amount">
                      {formatPrice(o.amount)}
                    </td>
                    <td data-label="Payment">
                      <ManageOrderPayment method={o.pay} />
                    </td>
                    <td data-label="Status">
                      <ManageOrderStatus status={o.status} />
                    </td>
                    <td data-label="Order date" className="ManageOrder-date">
                      <span>{formatDate(o.ts)}</span>
                      <small>{formatTime(o.ts)}</small>
                    </td>
                    <td className="ManageOrder-cellActions">
                      <div className="ManageOrder-actions">
                        <button type="button" className="ManageOrder-action is-view" title="View" aria-label={`View ${orderCode(o.id)}`} onClick={() => setModal({ type: 'view', order: o })}>
                          <ManageOrderIcon name="eye" size={16} />
                        </button>
                        <button type="button" className="ManageOrder-action is-edit" title="Edit" aria-label={`Edit ${orderCode(o.id)}`} onClick={() => setModal({ type: 'edit', order: o })}>
                          <ManageOrderIcon name="edit" size={16} />
                        </button>
                        <button type="button" className="ManageOrder-action is-delete" title="Delete" aria-label={`Delete ${orderCode(o.id)}`} onClick={() => setModal({ type: 'delete', items: [o] })}>
                          <ManageOrderIcon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="ManageOrder-empty">
              <div className="ManageOrder-emptyIcon">
                <ManageOrderIcon name="search" size={28} />
              </div>
              <h3>No orders found</h3>
              <p>Try a different search or clear your filters.</p>
              <button type="button" className="ManageOrder-btn is-outline" onClick={resetFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>

        <footer className="ManageOrder-footer">
          <p className="ManageOrder-showing">
            {filtered.length === 0
              ? 'Showing 0 orders'
              : `Showing ${formatNumber(startIdx + 1)} to ${formatNumber(Math.min(startIdx + pageSize, filtered.length))} of ${formatNumber(filtered.length)} orders`}
          </p>
          <div className="ManageOrder-footerRight">
            <ManageOrderDropdown
              className="is-mini"
              value={pageSize}
              onChange={setPageSize}
              options={PAGE_SIZE_OPTIONS}
              ariaLabel="Rows per page"
              align="right"
              openUp
            />
            <nav className="ManageOrder-pagination" aria-label="Pagination">
              <button type="button" className="ManageOrder-page is-arrow" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
                <ManageOrderIcon name="left" size={16} />
              </button>
              {pageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="ManageOrder-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`ManageOrder-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? 'page' : undefined}
                  >
                    {n}
                  </button>
                )
              )}
              <button type="button" className="ManageOrder-page is-arrow" onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">
                <ManageOrderIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {modal && modal.type === 'view' && (
        <ManageOrderView order={modal.order} onClose={closeModal} onEdit={(o) => setModal({ type: 'edit', order: o })} />
      )}
      {modal && modal.type === 'edit' && <ManageOrderEdit order={modal.order} onSave={saveOrder} onClose={closeModal} />}
      {modal && modal.type === 'delete' && <ManageOrderConfirm items={modal.items} onCancel={closeModal} onConfirm={confirmDelete} />}

      {/* Toasts */}
      <div className="ManageOrder-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`ManageOrder-toast is-${t.tone}`}>
            <ManageOrderIcon name={t.tone === 'danger' ? 'trash' : t.tone === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default ManageOrder