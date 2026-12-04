import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './ManageOrder.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/, '')
const ORDERS_URL = `${API_URL}/orders`

const parseJsonResponse = async (res, fallbackMessage) => {
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || fallbackMessage)
  }
  return data
}

const resolveImageSrc = (img) => {
  if (!img || typeof img !== 'string') return ''
  if (/^(https?:|data:|blob:)/i.test(img)) return img
  if (img.startsWith('/uploads')) return `${BACKEND_ORIGIN}${img}`
  return ''
}

const normalizeHubs = (list) => {
  if (!Array.isArray(list)) return []
  return list
    .map((h) => {
      if (typeof h === 'string') {
        const location = h.trim()
        return location ? { location, date: '' } : null
      }
      if (h && typeof h === 'object') {
        const location = String(h.location || h.hub || h.name || '').trim()
        const date = String(h.date || '').trim()
        return location ? { location, date } : null
      }
      return null
    })
    .filter(Boolean)
}

const formatHubDate = (dateStr) => {
  if (!dateStr) return ''
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (m) return `${m[3]}/${m[2]}/${m[1].slice(2)}`
  return dateStr
}

const formatHubText = (h) => {
  if (!h) return ''
  if (typeof h === 'string') return h
  const loc = String(h.location || '').trim()
  const d = formatHubDate(h.date)
  return d ? `${loc} · ${d}` : loc
}

const mapApiOrder = (o) => {
  const addr = o.shippingAddress || {}
  const parts = [addr.line, addr.city, addr.state].filter(Boolean)
  const fullAddress = addr.pin
    ? `${parts.join(', ')}${parts.length ? ' - ' : ''}${addr.pin}`
    : parts.join(', ')

  return {
    id: o._id,
    orderNo: o.orderNo,
    ts: o.createdAt ? new Date(o.createdAt).getTime() : Date.now(),
    customer: {
      name: o.customerName || 'Customer',
      phone: o.customerPhone ? `+91 ${o.customerPhone}` : '—',
      email: o.customerEmail || '—',
      city: addr.city || '—',
      fullAddress: fullAddress || addr.city || '—',
    },
    items: Array.isArray(o.items)
      ? o.items.map((it) => ({
          name: it.name || 'Devguru Fragrance',
          qty: Number(it.qty) || 1,
          price: Number(it.price) || 0,
          total: Number(it.total) || 0,
          image: it.image || '',
          fragrance: it.fragrance || 'Incense',
        }))
      : [],
    subtotal: Number(o.subtotal) || 0,
    discount: Number(o.discount) || 0,
    shippingFee: Number(o.shippingFee) || 0,
    couponCode: o.couponCode || '',
    amount: Number(o.totalAmount) || 0,
    pay: o.paymentMethod || 'COD',
    paymentStatus: o.paymentStatus || 'Pending',
    razorpayOrderId: o.razorpayOrderId || '',
    razorpayPaymentId: o.razorpayPaymentId || '',
    shippedDate: o.shippedDate || '',
    expectedDeliveryDate: o.expectedDeliveryDate || '',
    currentCourierHub: o.currentCourierHub || '',
    postalId: o.postalId || '',
    nearestHubs: normalizeHubs(o.nearestHubs),
    deliveryDate: o.deliveryDate || '',
    agentNo: o.agentNo || '',
    agentNumber: o.agentNumber || '',
    status: o.status || 'Pending',
    notes: o.notes || '',
  }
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
/*  Options                                                            */
/* ------------------------------------------------------------------ */
const STATUSES = ['Pending', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled']
const PAYMENTS = ['Razorpay', 'UPI', 'Card', 'COD']

const STATUS_OPTIONS = [
  { value: 'All Status', label: 'All Status' },
  ...STATUSES.map((s) => ({ value: s, label: s })),
]
const PAYMENT_OPTIONS = [
  { value: 'All Payment Method', label: 'All Payment Method' },
  ...PAYMENTS.map((p) => ({
    value: p,
    label: p === 'COD' ? 'Cash on Delivery' : p,
  })),
]
const TIME_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
]
const RANGE_OPTIONS = [
  { value: 'all', label: 'All Orders' },
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
  { value: '90', label: 'Last 90 Days' },
]
const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5 / page' },
  { value: 10, label: '10 / page' },
  { value: 20, label: '20 / page' },
]
const STATUS_STEP = {
  Pending: 0,
  Shipped: 1,
  'Out for Delivery': 2,
  Delivered: 3,
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const DAY = 86400000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const formatPrice = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`
const formatNumber = (n) => Number(n || 0).toLocaleString('en-IN')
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

const orderCode = (o) =>
  o?.orderNo
    ? `#ORD-${String(o.orderNo).padStart(4, '0')}`
    : `#${String(o?.id || '').slice(-6).toUpperCase()}`

const itemCount = (o) => (o.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0)
const slug = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, '-')
const initials = (name) =>
  String(name || 'C')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
const tone = (name) => [...String(name || '')].reduce((s, c) => s + c.charCodeAt(0), 0) % 6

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
  const head = [
    'Order ID',
    'Customer',
    'Phone',
    'Email',
    'Delivery Address',
    'Products',
    'Items',
    'Amount (INR)',
    'Payment Method',
    'Payment Status',
    'Razorpay Payment ID',
    'Status',
    'Shipped Date',
    'Expected Delivery',
    'Current Courier Hub',
    'Delivery Tracking ID',
    'Nearest Hubs',
    'Delivery Date',
    'Agent No',
    'Agent Number',
    'Order Date',
    'Order Time',
  ]
  const rows = list.map((o) => [
    orderCode(o),
    o.customer.name,
    o.customer.phone,
    o.customer.email,
    o.customer.fullAddress,
    o.items.map((i) => `${i.name} x${i.qty}`).join('; '),
    itemCount(o),
    o.amount,
    o.pay,
    o.paymentStatus,
    o.razorpayPaymentId || '-',
    o.status,
    o.shippedDate || '-',
    o.expectedDeliveryDate || '-',
    o.currentCourierHub || '-',
    o.postalId || '-',
    (o.nearestHubs || []).map(formatHubText).join(' -> ') || '-',
    o.deliveryDate || '-',
    o.agentNo || '-',
    o.agentNumber || '-',
    formatDate(o.ts),
    formatTime(o.ts),
  ])
  const csv = [head, ...rows]
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n')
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

const ManageOrderThumb = ({ name, image = '', small = false }) => {
  const [imgFailed, setImgFailed] = useState(false)
  const src = !imgFailed ? resolveImageSrc(image) : ''

  return (
    <div className={`ManageOrder-thumb is-premium ${small ? 'is-small' : ''}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className="ManageOrder-thumbImg"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="ManageOrder-thumbEmoji" aria-hidden="true">
          🪔
        </span>
      )}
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

const ManageOrderPayment = ({ method, paymentStatus }) => (
  <div className="ManageOrder-payCell">
    <span className="ManageOrder-payment">
      {method === 'Razorpay' && (
        <span className="ManageOrder-paymentIcon is-razorpay" aria-hidden="true">
          R
        </span>
      )}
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
    {paymentStatus && (
      <span className={`ManageOrder-payBadge is-${slug(paymentStatus)}`}>
        {paymentStatus}
      </span>
    )}
  </div>
)

/* ------------------------------------------------------------------ */
/*  View modal                                                         */
/* ------------------------------------------------------------------ */
const TIMELINE = [
  { key: 'Pending', label: 'Order Placed', sub: 'We received the order' },
  { key: 'Shipped', label: 'Shipped', sub: 'Dispatched via post' },
  { key: 'Out for Delivery', label: 'Out for Delivery', sub: 'With delivery agent' },
  { key: 'Delivered', label: 'Delivered', sub: 'Handed to customer' },
]

const formatShortDate = (dateStr) => {
  if (!dateStr) return ''
  if (dateStr === 'Today' || dateStr === 'Tomorrow') return dateStr
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return formatDate(d.getTime())
}

const ManageOrderView = ({ order, onClose, onEdit }) => {
  const step = STATUS_STEP[order.status] ?? 0
  const cancelled = order.status === 'Cancelled'
  const hasTracking = Boolean(
    !cancelled &&
      (order.shippedDate ||
        order.expectedDeliveryDate ||
        order.currentCourierHub ||
        order.postalId ||
        (order.nearestHubs && order.nearestHubs.length > 0) ||
        order.deliveryDate ||
        order.agentNo ||
        order.agentNumber ||
        order.status === 'Shipped' ||
        order.status === 'Out for Delivery')
  )

  return (
    <ManageOrderModal
      size="lg"
      title={`Order ${orderCode(order)}`}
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
            {TIMELINE.map((t, i) => {
              let subText = t.sub
              if (i === 0) subText = formatDate(order.ts)
              if (t.key === 'Shipped' && order.shippedDate) subText = formatShortDate(order.shippedDate)
              if (t.key === 'Out for Delivery' && order.agentNo) subText = `Agent ${order.agentNo}`
              return (
                <li key={t.label} className={`ManageOrder-timelineStep ${i <= step ? 'is-done' : ''} ${i === step ? 'is-current' : ''}`}>
                  <span className="ManageOrder-timelineDot">{i <= step ? <ManageOrderIcon name="check" size={14} /> : null}</span>
                  <strong>{t.label}</strong>
                  <small>{subText}</small>
                </li>
              )
            })}
          </ol>
        )}

        {hasTracking && (
          <section className="ManageOrder-panel ManageOrder-trackingPanel">
            <h4 className="ManageOrder-panelTitle">Shipment &amp; Delivery Tracking</h4>
            <div className="ManageOrder-trackingMeta">
              <div>
                <span>Shipped Date</span>
                <strong>{order.shippedDate ? formatShortDate(order.shippedDate) : '—'}</strong>
              </div>
              <div>
                <span>Expected Delivery</span>
                <strong>{order.expectedDeliveryDate ? formatShortDate(order.expectedDeliveryDate) : '—'}</strong>
              </div>
              <div>
                <span>Current Courier Hub</span>
                <strong>{order.currentCourierHub || '—'}</strong>
              </div>
              <div>
                <span>Delivery Tracking ID</span>
                <strong className="ManageOrder-mono">{order.postalId || '—'}</strong>
              </div>
              <div>
                <span>Delivery Date</span>
                <strong>{order.deliveryDate ? formatShortDate(order.deliveryDate) : '—'}</strong>
              </div>
              <div>
                <span>Agent No.</span>
                <strong>{order.agentNo || '—'}</strong>
              </div>
              <div>
                <span>Agent Mobile</span>
                <strong>{order.agentNumber || '—'}</strong>
              </div>
            </div>
            {order.nearestHubs && order.nearestHubs.length > 0 && (
              <div className="ManageOrder-hubView">
                <span>Nearest Hubs Route</span>
                <div className="ManageOrder-hubChips">
                  {order.nearestHubs.map((hub, idx) => (
                    <span key={`${formatHubText(hub)}-${idx}`} className="ManageOrder-hubChip is-readonly">
                      <b>{idx + 1}.</b> {formatHubText(hub)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        <div className="ManageOrder-detailCols">
          <section className="ManageOrder-panel">
            <h4 className="ManageOrder-panelTitle">Customer & Delivery Address</h4>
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
                {order.customer.fullAddress}
              </li>
            </ul>
          </section>

          <section className="ManageOrder-panel">
            <h4 className="ManageOrder-panelTitle">Payment</h4>
            <div className="ManageOrder-payRow">
              <ManageOrderPayment method={order.pay} paymentStatus={order.paymentStatus} />
            </div>
            <dl className="ManageOrder-payList">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal || order.amount)}</dd>
              </div>
              {order.discount > 0 && (
                <div>
                  <dt>Discount {order.couponCode ? `(${order.couponCode})` : ''}</dt>
                  <dd>− {formatPrice(order.discount)}</dd>
                </div>
              )}
              <div>
                <dt>Shipping</dt>
                <dd>{order.shippingFee > 0 ? formatPrice(order.shippingFee) : 'Free'}</dd>
              </div>
              <div>
                <dt>Order total</dt>
                <dd>{formatPrice(order.amount)}</dd>
              </div>
              {order.razorpayPaymentId && (
                <div>
                  <dt>Razorpay Payment ID</dt>
                  <dd className="ManageOrder-mono">{order.razorpayPaymentId}</dd>
                </div>
              )}
              {order.razorpayOrderId && (
                <div>
                  <dt>Razorpay Order ID</dt>
                  <dd className="ManageOrder-mono">{order.razorpayOrderId}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <section className="ManageOrder-panel">
          <h4 className="ManageOrder-panelTitle">Products ({itemCount(order)})</h4>
          <ul className="ManageOrder-itemList">
            {order.items.map((it, idx) => (
              <li key={`${it.name}-${idx}`} className="ManageOrder-item">
                <ManageOrderThumb name={it.name} image={it.image} small />
                <div className="ManageOrder-itemText">
                  <strong>{it.name}</strong>
                  <span>{it.fragrance || 'Incense'} · {formatPrice(it.price)} each</span>
                </div>
                <span className="ManageOrder-itemQty">× {it.qty}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ManageOrderModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Edit modal                                                         */
/* ------------------------------------------------------------------ */
const ManageOrderEdit = ({ order, onSave, onClose, saving }) => {
  const todayIso = () => new Date().toISOString().slice(0, 10)
  const [form, setForm] = useState({
    status: order.status,
    shippedDate: order.shippedDate || '',
    expectedDeliveryDate: order.expectedDeliveryDate || '',
    currentCourierHub: order.currentCourierHub || '',
    postalId: order.postalId || '',
    nearestHubs: normalizeHubs(order.nearestHubs),
    deliveryDate: order.deliveryDate || '',
    agentNo: order.agentNo || '',
    agentNumber: order.agentNumber || '',
  })
  const [hubInput, setHubInput] = useState('')
  const [hubDateInput, setHubDateInput] = useState(todayIso)
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm((f) => {
      const next = { ...f, [key]: val }
      if (key === 'status' && val === 'Shipped' && !f.shippedDate) {
        next.shippedDate = todayIso()
      }
      if (key === 'status' && val === 'Out for Delivery' && !f.deliveryDate) {
        next.deliveryDate = 'Today'
      }
      return next
    })
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const addHub = () => {
    const cleanLoc = hubInput.trim()
    if (!cleanLoc) return
    const entry = { location: cleanLoc, date: hubDateInput.trim() }
    setForm((f) => ({
      ...f,
      nearestHubs: [...f.nearestHubs, entry],
      currentCourierHub: f.currentCourierHub || cleanLoc,
    }))
    setHubInput('')
    setErrors((e) => ({ ...e, nearestHubs: undefined }))
  }

  const removeHub = (idx) => {
    setForm((f) => ({
      ...f,
      nearestHubs: f.nearestHubs.filter((_, i) => i !== idx),
    }))
  }

  const showShipSection = form.status === 'Shipped'
  const showAgentSection = form.status === 'Out for Delivery'

  const submit = (e) => {
    e.preventDefault()
    const pendingLoc = hubInput.trim()
    const finalHubs = pendingLoc
      ? [...form.nearestHubs, { location: pendingLoc, date: hubDateInput.trim() }]
      : form.nearestHubs

    const er = {}
    if (form.status === 'Shipped') {
      if (!form.shippedDate.trim()) er.shippedDate = 'Select shipped date.'
      if (!form.postalId.trim()) er.postalId = 'Enter delivery tracking ID.'
    }
    if (form.status === 'Out for Delivery') {
      if (!form.agentNo.trim()) er.agentNo = 'Enter agent no.'
      if (!form.agentNumber.trim()) er.agentNumber = 'Enter agent mobile number.'
    }
    setErrors(er)
    if (Object.keys(er).length) return

    onSave(order.id, {
      status: form.status,
      shippedDate: form.shippedDate.trim(),
      expectedDeliveryDate: form.expectedDeliveryDate.trim(),
      currentCourierHub: form.currentCourierHub.trim(),
      postalId: form.postalId.trim(),
      nearestHubs: finalHubs,
      deliveryDate: form.deliveryDate.trim(),
      agentNo: form.agentNo.trim(),
      agentNumber: form.agentNumber.trim(),
    })
  }

  return (
    <ManageOrderModal
      size="lg"
      title={`Edit ${orderCode(order)}`}
      subtitle="Update the order details and save to database."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ManageOrder-btn is-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="ManageOrder-form" className="ManageOrder-btn is-gold" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id="ManageOrder-form" className="ManageOrder-form" onSubmit={submit} noValidate>
        <div className="ManageOrder-field is-full">
          <label className="ManageOrder-label">Order status</label>
          <div className="ManageOrder-choiceGrid is-five" role="group" aria-label="Order status">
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

        <div className="ManageOrder-readonlySummary is-full" aria-label="Order details">
          <div>
            <span>Customer</span>
            <strong>{order.customer.name}</strong>
          </div>
          <div>
            <span>Amount</span>
            <strong>{formatPrice(order.amount)}</strong>
          </div>
          <div>
            <span>Payment Method</span>
            <strong>{order.pay}</strong>
          </div>
          <div>
            <span>Payment Status</span>
            <span className={`ManageOrder-payBadge is-${slug(order.paymentStatus)}`}>{order.paymentStatus}</span>
          </div>
        </div>

        {showShipSection && (
          <div className="ManageOrder-trackingBox is-shipped is-full">
            <div className="ManageOrder-trackingHead">
              <div>
                <span className="ManageOrder-trackingBadge is-shipped">Shipment Dispatch</span>
                <h4 className="ManageOrder-trackingTitle">Courier Hub &amp; Tracking Details</h4>
              </div>
              <small className="ManageOrder-trackingHint">Visible to customer on order page</small>
            </div>
            <div className="ManageOrder-trackingGrid">
              <div className="ManageOrder-field">
                <label className="ManageOrder-label" htmlFor="ManageOrder-currentHub">Current Courier Hub</label>
                <input
                  id="ManageOrder-currentHub"
                  className="ManageOrder-input"
                  value={form.currentCourierHub}
                  onChange={(e) => set('currentCourierHub', e.target.value)}
                  placeholder="e.g. Bhubaneswar Central Hub"
                />
              </div>

              <div className="ManageOrder-field">
                <label className="ManageOrder-label" htmlFor="ManageOrder-postalId">Delivery Tracking ID</label>
                <input
                  id="ManageOrder-postalId"
                  className={`ManageOrder-input ${errors.postalId ? 'is-invalid' : ''}`}
                  value={form.postalId}
                  onChange={(e) => set('postalId', e.target.value)}
                  placeholder="e.g. IND-TRK-892410"
                />
                {errors.postalId && <p className="ManageOrder-error">{errors.postalId}</p>}
              </div>

              <div className="ManageOrder-field">
                <label className="ManageOrder-label" htmlFor="ManageOrder-shippedDate">Shipped Date</label>
                <input
                  id="ManageOrder-shippedDate"
                  type="date"
                  className={`ManageOrder-input ${errors.shippedDate ? 'is-invalid' : ''}`}
                  value={form.shippedDate}
                  onChange={(e) => set('shippedDate', e.target.value)}
                />
                {errors.shippedDate && <p className="ManageOrder-error">{errors.shippedDate}</p>}
              </div>

              <div className="ManageOrder-field">
                <label className="ManageOrder-label" htmlFor="ManageOrder-expectedDate">Expected Delivery Date</label>
                <input
                  id="ManageOrder-expectedDate"
                  type="date"
                  className="ManageOrder-input"
                  value={form.expectedDeliveryDate}
                  onChange={(e) => set('expectedDeliveryDate', e.target.value)}
                />
              </div>

              <div className="ManageOrder-field is-full">
                <label className="ManageOrder-label" htmlFor="ManageOrder-hubInput">Nearest Hubs Route (Location &amp; Date)</label>
                <div className="ManageOrder-hubRow">
                  <input
                    id="ManageOrder-hubInput"
                    className="ManageOrder-input"
                    value={hubInput}
                    onChange={(e) => setHubInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addHub()
                      }
                    }}
                    placeholder="Location (e.g. BBSR, Katak)"
                  />
                  <input
                    type="date"
                    className="ManageOrder-input ManageOrder-hubDateInput"
                    value={hubDateInput}
                    onChange={(e) => setHubDateInput(e.target.value)}
                    aria-label="Hub arrival date"
                  />
                  <button type="button" className="ManageOrder-btn is-purple" onClick={addHub}>
                    + Add Hub
                  </button>
                </div>
                {form.nearestHubs.length > 0 && (
                  <div className="ManageOrder-hubChips">
                    {form.nearestHubs.map((hub, idx) => (
                      <span key={`${formatHubText(hub)}-${idx}`} className="ManageOrder-hubChip">
                        <b>{idx + 1}.</b> {formatHubText(hub)}
                        <button
                          type="button"
                          aria-label={`Remove hub ${hub.location}`}
                          onClick={() => removeHub(idx)}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {showAgentSection && (
          <div className="ManageOrder-trackingBox is-agent is-full">
            <div className="ManageOrder-trackingHead">
              <div>
                <span className="ManageOrder-trackingBadge is-agent">Out for Delivery</span>
                <h4 className="ManageOrder-trackingTitle">Delivery Date &amp; Agent Details</h4>
              </div>
              <small className="ManageOrder-trackingHint">Shared live with customer</small>
            </div>
            <div className="ManageOrder-trackingGrid">
              <div className="ManageOrder-field is-full">
                <label className="ManageOrder-label" htmlFor="ManageOrder-deliveryDate">Date of Delivery</label>
                <div className="ManageOrder-dateQuickRow">
                  {['Today', 'Tomorrow'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`ManageOrder-datePill ${form.deliveryDate === preset ? 'is-on' : ''}`}
                      onClick={() => set('deliveryDate', preset)}
                    >
                      {preset}
                    </button>
                  ))}
                  <input
                    id="ManageOrder-deliveryDate"
                    type="date"
                    className="ManageOrder-input ManageOrder-dateCustom"
                    value={form.deliveryDate && !['Today', 'Tomorrow'].includes(form.deliveryDate) ? form.deliveryDate : ''}
                    onChange={(e) => set('deliveryDate', e.target.value)}
                    aria-label="Custom delivery date"
                  />
                </div>
              </div>

              <div className="ManageOrder-field">
                <label className="ManageOrder-label" htmlFor="ManageOrder-agentNo">Agent No.</label>
                <input
                  id="ManageOrder-agentNo"
                  className={`ManageOrder-input ${errors.agentNo ? 'is-invalid' : ''}`}
                  value={form.agentNo}
                  onChange={(e) => set('agentNo', e.target.value)}
                  placeholder="e.g. AGT-104"
                />
                {errors.agentNo && <p className="ManageOrder-error">{errors.agentNo}</p>}
              </div>

              <div className="ManageOrder-field">
                <label className="ManageOrder-label" htmlFor="ManageOrder-agentNumber">Agent Mobile Number</label>
                <input
                  id="ManageOrder-agentNumber"
                  type="tel"
                  maxLength={15}
                  className={`ManageOrder-input ${errors.agentNumber ? 'is-invalid' : ''}`}
                  value={form.agentNumber}
                  onChange={(e) => set('agentNumber', e.target.value.replace(/[^\d+\-\s]/g, ''))}
                  placeholder="e.g. 9876543210"
                />
                {errors.agentNumber && <p className="ManageOrder-error">{errors.agentNumber}</p>}
              </div>
            </div>
          </div>
        )}

      </form>
    </ManageOrderModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Delete confirm                                                     */
/* ------------------------------------------------------------------ */
const ManageOrderConfirm = ({ items, onCancel, onConfirm, deleting }) => {
  const single = items.length === 1
  return (
    <ManageOrderModal
      size="sm"
      title={single ? 'Delete order?' : `Delete ${items.length} orders?`}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="ManageOrder-btn is-ghost" onClick={onCancel} disabled={deleting}>
            Keep {single ? 'order' : 'orders'}
          </button>
          <button type="button" className="ManageOrder-btn is-danger" onClick={onConfirm} disabled={deleting}>
            <ManageOrderIcon name="trash" size={16} />
            {deleting ? 'Deleting...' : 'Delete'}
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
              Order <strong>{orderCode(items[0])}</strong> by {items[0].customer.name} will be permanently removed from the database.
            </>
          ) : (
            <>The {items.length} selected orders will be permanently removed from the database.</>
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
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [range, setRange] = useState('all')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All Status')
  const [payment, setPayment] = useState('All Payment Method')
  const [time, setTime] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])
  const [nowTs, setNowTs] = useState(() => Date.now())
  const selectAllRef = useRef(null)

  const toast = useCallback((message, toneType = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, tone: toneType }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  const fetchOrders = useCallback(async () => {
    if (!API_URL) {
      setLoading(false)
      setLoadError('VITE_API_URL is not configured')
      return
    }
    try {
      setLoading(true)
      setLoadError('')
      const res = await fetch(ORDERS_URL)
      const result = await parseJsonResponse(res, 'Failed to fetch orders')
      const mapped = Array.isArray(result.data) ? result.data.map(mapApiOrder) : []
      setOrders(mapped)
      setNowTs(Date.now())
    } catch (err) {
      setLoadError(err?.message || 'Unable to load orders from server')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true
    fetch(ORDERS_URL)
      .then((res) => parseJsonResponse(res, 'Failed to fetch orders'))
      .then((result) => {
        if (!active) return
        const mapped = Array.isArray(result.data) ? result.data.map(mapApiOrder) : []
        setOrders(mapped)
        setNowTs(Date.now())
        setLoadError('')
      })
      .catch((err) => {
        if (active) setLoadError(err?.message || 'Unable to load orders from server')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  /* orders inside the chosen dashboard period */
  const inRange = useMemo(() => {
    if (range === 'all') return orders
    const cutoff = nowTs - Number(range) * DAY
    return orders.filter((o) => o.ts >= cutoff)
  }, [orders, range, nowTs])

  const stats = useMemo(() => {
    const count = (s) => inRange.filter((o) => o.status === s).length
    return {
      total: inRange.length,
      delivered: count('Delivered'),
      shipped: count('Shipped') + count('Out for Delivery'),
      pending: count('Pending'),
    }
  }, [inRange])

  /* table filters */
  const filtered = useMemo(() => {
    const todayStart = new Date(nowTs).setHours(0, 0, 0, 0)
    const q = search.trim().toLowerCase().replace(/^#/, '')
    return inRange.filter((o) => {
      if (status !== 'All Status' && o.status !== status) return false
      if (payment !== 'All Payment Method' && o.pay !== payment) return false
      if (time === 'today' && o.ts < todayStart) return false
      if (time === 'yesterday' && !(o.ts >= todayStart - DAY && o.ts < todayStart)) return false
      if ((time === '7' || time === '30') && o.ts < nowTs - Number(time) * DAY) return false
      if (q) {
        const hay = `${orderCode(o)} ${o.customer.name} ${o.customer.email} ${o.customer.phone} ${o.razorpayPaymentId} ${o.postalId} ${o.currentCourierHub} ${(o.nearestHubs || []).map(formatHubText).join(' ')} ${o.agentNo} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [inRange, search, status, payment, time, nowTs])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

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

  /* actions wired to backend API */
  const bulkStatus = async (nextStatus) => {
    const ids = [...selected]
    if (!ids.length) return
    try {
      setSaving(true)
      const res = await fetch(`${ORDERS_URL}/bulk/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status: nextStatus }),
      })
      await parseJsonResponse(res, 'Failed to update status')
      toast(`${ids.length} order${ids.length > 1 ? 's' : ''} marked ${nextStatus.toLowerCase()}`)
      setSelected(new Set())
      await fetchOrders()
    } catch (err) {
      toast(err?.message || 'Unable to update selected orders', 'danger')
    } finally {
      setSaving(false)
    }
  }

  const saveOrder = async (id, patch) => {
    try {
      setSaving(true)
      const res = await fetch(`${ORDERS_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      const result = await parseJsonResponse(res, 'Failed to update order')
      const updated = mapApiOrder(result.data)
      setOrders((list) => list.map((o) => (o.id === id ? updated : o)))
      toast(`${orderCode(updated)} updated`)
      setModal(null)
    } catch (err) {
      toast(err?.message || 'Unable to save changes', 'danger')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    const targetItems = modal?.items || []
    const ids = targetItems.map((i) => i.id)
    if (!ids.length) return

    try {
      setSaving(true)
      if (ids.length === 1) {
        const res = await fetch(`${ORDERS_URL}/${ids[0]}`, { method: 'DELETE' })
        await parseJsonResponse(res, 'Failed to delete order')
      } else {
        const res = await fetch(`${ORDERS_URL}/bulk/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })
        await parseJsonResponse(res, 'Failed to delete orders')
      }
      const idSet = new Set(ids)
      setOrders((list) => list.filter((o) => !idSet.has(o.id)))
      setSelected((s) => {
        const n = new Set(s)
        ids.forEach((id) => n.delete(id))
        return n
      })
      toast(
        ids.length === 1
          ? `${orderCode(targetItems[0])} deleted`
          : `${ids.length} orders deleted`,
        'danger'
      )
      setModal(null)
    } catch (err) {
      toast(err?.message || 'Failed to delete order(s)', 'danger')
    } finally {
      setSaving(false)
    }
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
    setPage(1)
    toast('Filters cleared', 'info')
  }

  const closeModal = useCallback(() => setModal(null), [])

  const STAT_CARDS = [
    { key: 'total', label: 'Total Orders', value: stats.total, icon: 'cart', filter: 'All Status' },
    { key: 'delivered', label: 'Delivered', value: stats.delivered, icon: 'checkCircle', filter: 'Delivered' },
    { key: 'shipped', label: 'Shipped', value: stats.shipped, icon: 'clock', filter: 'Shipped' },
    { key: 'pending', label: 'Pending', value: stats.pending, icon: 'hourglass', filter: 'Pending' },
  ]

  return (
    <section className="ManageOrder">
      {/* Header */}
      <header className="ManageOrder-header">
        <div className="ManageOrder-brand">
          <ManageOrderLotus />
          <div>
            <h1 className="ManageOrder-title">Manage Orders</h1>
            <p className="ManageOrder-subtitle">View and manage all customer &amp; Razorpay orders from the database.</p>
          </div>
        </div>
        <div className="ManageOrder-headerRight">
          <ManageOrderDropdown
            className="is-range"
            value={range}
            onChange={(val) => {
              setRange(val)
              setPage(1)
            }}
            options={RANGE_OPTIONS}
            ariaLabel="Date range"
            icon="calendar"
            align="right"
          />
        </div>
      </header>

      {/* Stats */}
      <div className="ManageOrder-stats">
        {STAT_CARDS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`ManageOrder-statCard is-${s.key} ${status === s.filter ? 'is-active' : ''}`}
            onClick={() => {
              setStatus(s.filter)
              setPage(1)
            }}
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
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by order ID, customer, email, payment ID..."
            aria-label="Search orders"
          />
        </div>
        <ManageOrderDropdown
          className="is-toolbar"
          value={status}
          onChange={(val) => {
            setStatus(val)
            setPage(1)
          }}
          options={STATUS_OPTIONS}
          ariaLabel="Filter by status"
        />
        <ManageOrderDropdown
          className="is-toolbar is-wide"
          value={payment}
          onChange={(val) => {
            setPayment(val)
            setPage(1)
          }}
          options={PAYMENT_OPTIONS}
          ariaLabel="Filter by payment method"
        />
        <ManageOrderDropdown
          className="is-toolbar"
          value={time}
          onChange={(val) => {
            setTime(val)
            setPage(1)
          }}
          options={TIME_OPTIONS}
          ariaLabel="Filter by time"
        />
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
            <button type="button" className="ManageOrder-btn is-ghost is-sm" disabled={saving} onClick={() => bulkStatus('Delivered')}>
              Mark delivered
            </button>
            <button type="button" className="ManageOrder-btn is-ghost is-sm" disabled={saving} onClick={() => bulkStatus('Shipped')}>
              Mark shipped
            </button>
            <button type="button" className="ManageOrder-btn is-ghost is-sm" disabled={saving} onClick={() => bulkStatus('Pending')}>
              Mark pending
            </button>
            <button
              type="button"
              className="ManageOrder-btn is-danger is-sm"
              disabled={saving}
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

      {loadError && (
        <div className="ManageOrder-cancelBanner" style={{ marginBottom: 14 }}>
          <ManageOrderIcon name="warning" size={20} />
          <span>{loadError}</span>
          <button type="button" className="ManageOrder-btn is-ghost is-sm" onClick={fetchOrders} style={{ marginLeft: 'auto' }}>
            Retry
          </button>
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
                <th>Payment</th>
                <th>Status</th>
                <th>Order Date</th>
                <th className="ManageOrder-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const first = o.items[0] || { name: 'Devguru Order', image: '' }
                return (
                  <tr key={o.id} className={selected.has(o.id) ? 'is-selected' : ''}>
                    <td className="ManageOrder-colCheck">
                      <label className="ManageOrder-check">
                        <input type="checkbox" checked={selected.has(o.id)} onChange={() => toggleRow(o.id)} aria-label={`Select ${orderCode(o)}`} />
                        <span className="ManageOrder-checkBox" />
                      </label>
                    </td>
                    <td className="ManageOrder-cellId">
                      <span className="ManageOrder-orderId">{orderCode(o)}</span>
                    </td>
                    <td className="ManageOrder-cellCustomer">
                      <div className="ManageOrder-customer">
                        <ManageOrderAvatar name={o.customer.name} />
                        <div className="ManageOrder-customerMeta">
                          <strong className="ManageOrder-customerName">{o.customer.name}</strong>
                          <small className="ManageOrder-customerPhone">{o.customer.phone}</small>
                        </div>
                      </div>
                    </td>
                    <td className="ManageOrder-cellProducts">
                      <div className="ManageOrder-product">
                        <ManageOrderThumb name={first.name} image={first.image} />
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
                      <ManageOrderPayment method={o.pay} paymentStatus={o.paymentStatus} />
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
                        <button type="button" className="ManageOrder-action is-view" title="View" aria-label={`View ${orderCode(o)}`} onClick={() => setModal({ type: 'view', order: o })}>
                          <ManageOrderIcon name="eye" size={16} />
                        </button>
                        <button type="button" className="ManageOrder-action is-edit" title="Edit" aria-label={`Edit ${orderCode(o)}`} onClick={() => setModal({ type: 'edit', order: o })}>
                          <ManageOrderIcon name="edit" size={16} />
                        </button>
                        <button type="button" className="ManageOrder-action is-delete" title="Delete" aria-label={`Delete ${orderCode(o)}`} onClick={() => setModal({ type: 'delete', items: [o] })}>
                          <ManageOrderIcon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {loading ? (
            <div className="ManageOrder-empty">
              <div className="ManageOrder-emptyIcon">
                <ManageOrderIcon name="clock" size={28} />
              </div>
              <h3>Loading orders...</h3>
              <p>Fetching customer orders from database.</p>
            </div>
          ) : (
            rows.length === 0 && (
              <div className="ManageOrder-empty">
                <div className="ManageOrder-emptyIcon">
                  <ManageOrderIcon name="search" size={28} />
                </div>
                <h3>No orders found</h3>
                <p>
                  {orders.length === 0
                    ? 'Customer orders placed on the store will appear here.'
                    : 'Try a different search or clear your filters.'}
                </p>
                {hasFilter && (
                  <button type="button" className="ManageOrder-btn is-outline" onClick={resetFilters}>
                    Clear filters
                  </button>
                )}
              </div>
            )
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
              onChange={(val) => {
                setPageSize(val)
                setPage(1)
              }}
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
      {modal && modal.type === 'edit' && (
        <ManageOrderEdit order={modal.order} onSave={saveOrder} onClose={closeModal} saving={saving} />
      )}
      {modal && modal.type === 'delete' && (
        <ManageOrderConfirm items={modal.items} onCancel={closeModal} onConfirm={confirmDelete} deleting={saving} />
      )}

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
