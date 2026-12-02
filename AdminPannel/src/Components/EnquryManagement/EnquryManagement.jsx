import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './EnquryManagement.css'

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
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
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
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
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
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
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
  reset: (
    <>
      <path d="M20 11a8 8 0 0 0-14-4L4 9" />
      <path d="M4 4v5h5" />
    </>
  ),
}

const EnquryManagementIcon = ({ name, size = 18 }) => (
  <svg
    className="EnquryManagement-icon"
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

const EnquryManagementLotus = () => (
  <svg className="EnquryManagement-lotus" viewBox="0 0 64 64" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 54C16 54 6 46 4 35c12 0 22 6 28 19z" />
      <path d="M32 54c16 0 26-8 28-19-12 0-22 6-28 19z" />
      <path d="M32 53C20 49 12 39 12 26c10 2 18 12 20 27z" />
      <path d="M32 53c12-4 20-14 20-27-10 2-18 12-20 27z" />
      <path d="M32 53C24 44 24 30 32 14c8 16 8 30 0 39z" />
    </g>
  </svg>
)

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const STATUSES = ['Resolved', 'Pending', 'In Progress']
const CATEGORIES = ['Product', 'Discount', 'Shipping', 'Return', 'Payment', 'Other']

const ALL_STATUS = 'All Status'
const ALL_CATEGORY = 'All Categories'

const STATUS_OPTIONS = [{ value: ALL_STATUS, label: ALL_STATUS }, ...STATUSES.map((s) => ({ value: s, label: s }))]
const CATEGORY_OPTIONS = [{ value: ALL_CATEGORY, label: ALL_CATEGORY }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]
const FORM_CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: c }))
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
const DATE_PRESETS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
]
const DEFAULT_DATE = { preset: 'all', from: '', to: '' }
const DEFAULT_FILTERS = { search: '', status: ALL_STATUS, category: ALL_CATEGORY, date: DEFAULT_DATE }

const TREND = {
  7: { total: 10.2, resolved: 9.1, pending: 5.6, today: 14.0 },
  30: { total: 14.6, resolved: 12.1, pending: 8.3, today: 20.0 },
  90: { total: 17.9, resolved: 15.4, pending: 10.7, today: 22.5 },
}

const SUBJECTS = {
  Product: ['Product availability for Sandalwood Premium', 'Ingredients in Rose Fragrance sticks', 'Is Lavender Premium sold in 100g packs?', 'Product information for Nag Champa', 'Difference between Chandan and Oud'],
  Discount: ['Bulk order discount?', 'Festival offer eligibility', 'Coupon code is not applying', 'Wholesale pricing for 50 packs'],
  Shipping: ['Shipping details for my order', 'Delivery time to Cuttack', 'Can I change my delivery address?', 'Tracking has not updated'],
  Return: ['Return policy?', 'Damaged pack received', 'Wrong fragrance delivered', 'Refund status for my order'],
  Payment: ['Payment deducted but order failed', 'UPI payment did not go through', 'GST invoice needed', 'Is cash on delivery available?'],
  Other: ['Become a distributor', 'Feedback on the website', 'Collaboration request', 'Store visit timings'],
}

const MESSAGES = {
  Product: 'Hello, I would like to know more about this product, including stock, pack sizes and how long a pack usually lasts. Please share the details.',
  Discount: 'Hi team, I plan to place a larger order for a family function. Could you tell me if any discount or offer applies and how I can claim it?',
  Shipping: 'Hello, I need help with the delivery of my order. Please let me know the expected date and whether the address can still be updated.',
  Return: 'Hi, I have an issue with my recent order and would like to know the return or replacement steps and how long the refund takes.',
  Payment: 'Hello, I ran into a problem while paying for my order. Please check the payment and confirm the status of the order.',
  Other: 'Hello, I would like to get in touch with the team about a general question. Please let me know who I can speak to.',
}

const FIRST_NAMES = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Rohit', 'Ananya', 'Vikram', 'Neha', 'Arjun', 'Pooja', 'Sanjay', 'Kavya', 'Manish', 'Divya', 'Suresh', 'Ritu', 'Deepak', 'Meera', 'Nikhil', 'Isha', 'Soumya', 'Biswajit', 'Smruti', 'Debasis']
const LAST_NAMES = ['Sharma', 'Das', 'Kumar', 'Patel', 'Kapoor', 'Mishra', 'Singh', 'Nayak', 'Gupta', 'Mohanty', 'Verma', 'Panda', 'Reddy', 'Joshi', 'Behera', 'Rao']

const DAY = 86400000
const MIN = 60000
const TOTAL = 482
const TODAY_COUNT = 24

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

const replyFor = (name) =>
  `<p>Hi ${name.split(' ')[0]},</p><p>Thank you for contacting us. We have looked into your enquiry and sorted it out. Please write back if you need anything else.</p>`

/* 482 enquiries: 356 resolved · 98 pending · 28 in progress · 24 today */
const buildEnquiries = (now) => {
  const rand = seededRandom(23)
  const todayStart = new Date(now).setHours(0, 0, 0, 0)
  const span = Math.max(now - todayStart, 30 * MIN)
  const fixed = [
    { name: 'Rahul Sharma', email: 'rahul@gmail.com', category: 'Product', subject: SUBJECTS.Product[0], status: 'Resolved' },
    { name: 'Priya Das', email: 'priya@gmail.com', category: 'Discount', subject: SUBJECTS.Discount[0], status: 'Pending' },
    { name: 'Amit Kumar', email: 'amit@gmail.com', category: 'Shipping', subject: SUBJECTS.Shipping[0], status: 'Resolved' },
    { name: 'Sneha Patel', email: 'sneha@gmail.com', category: 'Return', subject: SUBJECTS.Return[0], status: 'In Progress' },
    { name: 'Deepak Mishra', email: 'deepak@gmail.com', category: 'Product', subject: SUBJECTS.Product[3], status: 'Pending' },
  ]
  const pool = shuffle([...Array(354).fill('Resolved'), ...Array(96).fill('Pending'), ...Array(27).fill('In Progress')], rand)
  const gap = (29 * DAY) / (TOTAL - TODAY_COUNT + 1)

  const list = []
  for (let i = 0; i < TOTAL; i++) {
    const ts =
      i < TODAY_COUNT
        ? Math.max(todayStart, now - ((i + rand() * 0.6) / TODAY_COUNT) * span)
        : todayStart - (i - TODAY_COUNT + 1) * gap + (rand() - 0.5) * gap * 0.6
    const base = fixed[i]
    let item
    if (base) {
      item = { ...base, mobile: String(9000000000 + Math.floor(rand() * 99999999)) }
    } else {
      const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)]
      const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)]
      const roll = rand()
      const category = roll < 0.3 ? 'Product' : roll < 0.48 ? 'Discount' : roll < 0.68 ? 'Shipping' : roll < 0.82 ? 'Return' : roll < 0.94 ? 'Payment' : 'Other'
      const subjects = SUBJECTS[category]
      item = {
        name: `${first} ${last}`,
        email: `${first}.${last}${i + 1}@gmail.com`.toLowerCase(),
        mobile: String(6 + Math.floor(rand() * 4)) + String(Math.floor(rand() * 1e9)).padStart(9, '0'),
        category,
        subject: subjects[Math.floor(rand() * subjects.length)],
        status: pool[i - fixed.length],
      }
    }
    list.push({
      ...item,
      ts,
      message: MESSAGES[item.category],
      reply: item.status === 'Resolved' ? replyFor(item.name) : '',
    })
  }
  return list.sort((a, b) => b.ts - a.ts).map((e, i) => ({ ...e, id: TOTAL - i }))
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (n) => String(n).padStart(2, '0')
const formatNumber = (n) => Number(n).toLocaleString('en-IN')
const slug = (s) => String(s).toLowerCase().replace(/\s+/g, '-')
const formatPhone = (m) => `+91 ${m.slice(0, 5)} ${m.slice(5)}`
const enquiryCode = (id) => `ENQ-${String(id).padStart(4, '0')}`
const localIso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const formatDate = (ts) => {
  const d = new Date(ts)
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

const formatTime = (ts) => {
  const d = new Date(ts)
  const h = d.getHours()
  return `${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`
}

const timeAgo = (ts, now) => {
  const diff = Math.max(0, now - ts)
  const mins = Math.floor(diff / MIN)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min${mins > 1 ? 's' : ''} ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`
  return formatTime(ts)
}

const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
const tone = (name) => [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 6

const parseInputDate = (v, end = false) => new Date(`${v}T${end ? '23:59:59.999' : '00:00:00'}`).getTime()
const shortDate = (v) => {
  const d = new Date(`${v}T00:00:00`)
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}`
}

const dateBounds = (date, now) => {
  const todayStart = new Date(now).setHours(0, 0, 0, 0)
  switch (date.preset) {
    case 'today':
      return [todayStart, Infinity]
    case 'yesterday':
      return [todayStart - DAY, todayStart]
    case '7':
    case '30':
      return [now - Number(date.preset) * DAY, Infinity]
    case 'custom': {
      let lo = date.from ? parseInputDate(date.from) : 0
      let hi = date.to ? parseInputDate(date.to, true) : Infinity
      if (date.from && date.to && lo > hi) [lo, hi] = [parseInputDate(date.to), parseInputDate(date.from, true)]
      return [lo, hi]
    }
    default:
      return [0, Infinity]
  }
}

const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, '…', total]
  if (current >= total - 3) return [1, '…', total - 4, total - 3, total - 2, total - 1, total]
  return [1, '…', current - 1, current, current + 1, '…', total]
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
  const head = ['Enquiry ID', 'Name', 'Email', 'Mobile', 'Subject', 'Category', 'Status', 'Date', 'Time']
  const rows = list.map((e) => [enquiryCode(e.id), e.name, e.email, formatPhone(e.mobile), e.subject, e.category, e.status, formatDate(e.ts), formatTime(e.ts)])
  const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `enquiries-${localIso()}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/* ------------------------------------------------------------------ */
/*  Custom dropdown                                                    */
/* ------------------------------------------------------------------ */
const EnquryManagementDropdown = ({ value, options, onChange, className = '', ariaLabel, align = 'left', icon, openUp = false }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)
  const current = options.find((o) => o.value === value)

  return (
    <div className={`EnquryManagement-dropdown ${className}`} ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={`EnquryManagement-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {icon && <EnquryManagementIcon name={icon} size={17} />}
        <span className="EnquryManagement-dropdownValue">{current ? current.label : 'Select'}</span>
        <EnquryManagementIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`EnquryManagement-dropdownMenu is-${align} ${openUp ? 'is-up' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`EnquryManagement-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <EnquryManagementIcon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Date range picker                                                  */
/* ------------------------------------------------------------------ */
const EnquryManagementDateRange = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)

  let label = 'All Time'
  if (value.preset === 'custom' && (value.from || value.to)) {
    label = `${value.from ? shortDate(value.from) : 'Start'} – ${value.to ? shortDate(value.to) : 'Today'}`
  } else if (value.preset !== 'all' && value.preset !== 'custom') {
    label = DATE_PRESETS.find((p) => p.value === value.preset).label
  }
  const todayIso = localIso()

  return (
    <div className="EnquryManagement-dropdown is-toolbar is-date" ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={`EnquryManagement-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Select date range"
      >
        <EnquryManagementIcon name="calendar" size={17} />
        <span className="EnquryManagement-dropdownValue">{label}</span>
        <EnquryManagementIcon name="chevron" size={16} />
      </button>

      {open && (
        <div className="EnquryManagement-datePanel" role="dialog" aria-label="Date range">
          <ul className="EnquryManagement-datePresets">
            {DATE_PRESETS.map((p) => (
              <li key={p.value}>
                <button
                  type="button"
                  className={`EnquryManagement-dropdownOption ${value.preset === p.value ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange({ preset: p.value, from: '', to: '' })
                    setOpen(false)
                  }}
                >
                  <span>{p.label}</span>
                  {value.preset === p.value && <EnquryManagementIcon name="check" size={15} />}
                </button>
              </li>
            ))}
          </ul>
          <div className="EnquryManagement-dateCustom">
            <p className="EnquryManagement-dateTitle">Custom range</p>
            <div className="EnquryManagement-dateInputs">
              <label className="EnquryManagement-dateField">
                <span>From</span>
                <input type="date" max={todayIso} value={value.from} onChange={(e) => onChange({ preset: 'custom', from: e.target.value, to: value.to })} />
              </label>
              <label className="EnquryManagement-dateField">
                <span>To</span>
                <input type="date" max={todayIso} value={value.to} onChange={(e) => onChange({ preset: 'custom', from: value.from, to: e.target.value })} />
              </label>
            </div>
            <div className="EnquryManagement-dateActions">
              <button type="button" className="EnquryManagement-btn is-ghost is-sm" onClick={() => onChange(DEFAULT_DATE)}>
                Clear
              </button>
              <button type="button" className="EnquryManagement-btn is-purple is-sm" onClick={() => setOpen(false)}>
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
/*  Rich text editor (reply)                                           */
/* ------------------------------------------------------------------ */
const EDITOR_TOOLS = [
  { cmd: 'bold', label: <b>B</b>, title: 'Bold' },
  { cmd: 'italic', label: <i>I</i>, title: 'Italic' },
  { cmd: 'underline', label: <u>U</u>, title: 'Underline' },
  { sep: true },
  { cmd: 'insertUnorderedList', label: '• List', title: 'Bullet list' },
  { cmd: 'insertOrderedList', label: '1. List', title: 'Numbered list' },
  { sep: true },
  { cmd: 'undo', label: 'Undo', title: 'Undo' },
  { cmd: 'redo', label: 'Redo', title: 'Redo' },
  { cmd: 'removeFormat', label: 'Clear', title: 'Clear formatting' },
]

const EnquryManagementEditor = ({ value, onChange }) => {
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
    <div className="EnquryManagement-editor">
      <div className="EnquryManagement-editorToolbar" role="toolbar" aria-label="Text formatting">
        {EDITOR_TOOLS.map((t, i) =>
          t.sep ? (
            <span key={`sep-${i}`} className="EnquryManagement-editorSep" />
          ) : (
            <button
              key={t.cmd}
              type="button"
              className="EnquryManagement-editorBtn"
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
        className="EnquryManagement-editorBody"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Reply to the customer"
        data-placeholder="Write your reply to the customer..."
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
const EnquryManagementModal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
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
    <div className="EnquryManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`EnquryManagement-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="EnquryManagement-modalHeader">
          <div>
            <h2 className="EnquryManagement-modalTitle">{title}</h2>
            {subtitle && <p className="EnquryManagement-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="EnquryManagement-modalClose" onClick={onClose} aria-label="Close">
            <EnquryManagementIcon name="close" />
          </button>
        </header>
        <div className="EnquryManagement-modalBody">{children}</div>
        {footer && <footer className="EnquryManagement-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

const EnquryManagementAvatar = ({ name, large = false }) => (
  <span className={`EnquryManagement-avatar is-tone${tone(name)} ${large ? 'is-large' : ''}`}>{initials(name)}</span>
)

const EnquryManagementStatus = ({ status }) => (
  <span className={`EnquryManagement-status is-${slug(status)}`}>
    <i className="EnquryManagement-statusDot" />
    {status}
  </span>
)

const EnquryManagementCategory = ({ category }) => (
  <span className={`EnquryManagement-category is-${slug(category)}`}>{category}</span>
)

/* ------------------------------------------------------------------ */
/*  View modal                                                         */
/* ------------------------------------------------------------------ */
const EnquryManagementView = ({ enquiry, onClose, onEdit, onResolve }) => {
  const replyHtml = sanitizeHtml(enquiry.reply)
  return (
    <EnquryManagementModal
      size="lg"
      title={`Enquiry ${enquiryCode(enquiry.id)}`}
      subtitle={`Received on ${formatDate(enquiry.ts)} at ${formatTime(enquiry.ts)}`}
      onClose={onClose}
      footer={
        <>
          {enquiry.status !== 'Resolved' && (
            <button type="button" className="EnquryManagement-btn is-outline" onClick={() => onResolve(enquiry)}>
              <EnquryManagementIcon name="checkCircle" size={16} />
              Mark resolved
            </button>
          )}
          <button type="button" className="EnquryManagement-btn is-purple" onClick={() => onEdit(enquiry)}>
            <EnquryManagementIcon name="edit" size={16} />
            Reply / Edit
          </button>
        </>
      }
    >
      <div className="EnquryManagement-detail">
        <div className="EnquryManagement-detailTop">
          <EnquryManagementStatus status={enquiry.status} />
          <EnquryManagementCategory category={enquiry.category} />
        </div>

        <section className="EnquryManagement-panel">
          <h4 className="EnquryManagement-panelTitle">Customer</h4>
          <div className="EnquryManagement-person">
            <EnquryManagementAvatar name={enquiry.name} large />
            <strong>{enquiry.name}</strong>
          </div>
          <ul className="EnquryManagement-contact">
            <li>
              <EnquryManagementIcon name="mail" size={16} />
              {enquiry.email}
            </li>
            <li>
              <EnquryManagementIcon name="phone" size={16} />
              {formatPhone(enquiry.mobile)}
            </li>
          </ul>
        </section>

        <section className="EnquryManagement-panel">
          <h4 className="EnquryManagement-panelTitle">Enquiry</h4>
          <p className="EnquryManagement-subjectLine">{enquiry.subject}</p>
          <p className="EnquryManagement-message">{enquiry.message}</p>
        </section>

        <section className="EnquryManagement-panel">
          <h4 className="EnquryManagement-panelTitle">Our reply</h4>
          {replyHtml ? (
            <div className="EnquryManagement-richText" dangerouslySetInnerHTML={{ __html: replyHtml }} />
          ) : (
            <p className="EnquryManagement-muted">No reply sent yet. Use Reply / Edit to respond.</p>
          )}
        </section>
      </div>
    </EnquryManagementModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Edit modal                                                         */
/* ------------------------------------------------------------------ */
const EnquryManagementEdit = ({ enquiry, onSave, onClose }) => {
  const [form, setForm] = useState({
    subject: enquiry.subject,
    category: enquiry.category,
    status: enquiry.status,
    reply: enquiry.reply,
  })
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (form.subject.trim().length < 3) er.subject = 'Enter a subject.'
    setErrors(er)
    if (Object.keys(er).length) return
    onSave(enquiry.id, {
      subject: form.subject.trim(),
      category: form.category,
      status: form.status,
      reply: sanitizeHtml(form.reply),
    })
  }

  return (
    <EnquryManagementModal
      size="lg"
      title={`Reply to ${enquiry.name}`}
      subtitle={`${enquiryCode(enquiry.id)} · ${enquiry.email}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="EnquryManagement-btn is-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="EnquryManagement-form" className="EnquryManagement-btn is-purple">
            Save changes
          </button>
        </>
      }
    >
      <form id="EnquryManagement-form" className="EnquryManagement-form" onSubmit={submit} noValidate>
        <div className="EnquryManagement-field is-full">
          <label className="EnquryManagement-label">Status</label>
          <div className="EnquryManagement-choiceGrid" role="group" aria-label="Status">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                className={`EnquryManagement-choice is-${slug(s)} ${form.status === s ? 'is-on' : ''}`}
                aria-pressed={form.status === s}
                onClick={() => set('status', s)}
              >
                <i className="EnquryManagement-statusDot" />
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="EnquryManagement-field">
          <label className="EnquryManagement-label" htmlFor="EnquryManagement-subject">Subject</label>
          <input
            id="EnquryManagement-subject"
            className={`EnquryManagement-input ${errors.subject ? 'is-invalid' : ''}`}
            value={form.subject}
            onChange={(e) => set('subject', e.target.value)}
            maxLength={90}
          />
          {errors.subject && <p className="EnquryManagement-error">{errors.subject}</p>}
        </div>

        <div className="EnquryManagement-field">
          <label className="EnquryManagement-label">Category</label>
          <EnquryManagementDropdown
            className="is-form"
            value={form.category}
            onChange={(v) => set('category', v)}
            options={FORM_CATEGORY_OPTIONS}
            ariaLabel="Category"
          />
        </div>

        <div className="EnquryManagement-field is-full">
          <label className="EnquryManagement-label">Customer message</label>
          <p className="EnquryManagement-quote">{enquiry.message}</p>
        </div>

        <div className="EnquryManagement-field is-full">
          <label className="EnquryManagement-label">Your reply</label>
          <EnquryManagementEditor value={form.reply} onChange={(html) => set('reply', html)} />
        </div>
      </form>
    </EnquryManagementModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Delete confirm                                                     */
/* ------------------------------------------------------------------ */
const EnquryManagementConfirm = ({ items, onCancel, onConfirm }) => {
  const single = items.length === 1
  return (
    <EnquryManagementModal
      size="sm"
      title={single ? 'Delete enquiry?' : `Delete ${formatNumber(items.length)} enquiries?`}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="EnquryManagement-btn is-outline" onClick={onCancel}>
            Keep {single ? 'enquiry' : 'enquiries'}
          </button>
          <button type="button" className="EnquryManagement-btn is-danger" onClick={onConfirm}>
            <EnquryManagementIcon name="trash" size={16} />
            Delete
          </button>
        </>
      }
    >
      <div className="EnquryManagement-confirm">
        <div className="EnquryManagement-confirmIcon">
          <EnquryManagementIcon name="warning" size={30} />
        </div>
        <p className="EnquryManagement-confirmText">
          {single ? (
            <>
              The enquiry from <strong>{items[0].name}</strong> will be removed. This can&apos;t be undone.
            </>
          ) : (
            <>The selected enquiries will be removed. This can&apos;t be undone.</>
          )}
        </p>
      </div>
    </EnquryManagementModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const EnquryManagement = () => {
  const nowRef = useRef(Date.now())
  const [enquiries, setEnquiries] = useState(() => buildEnquiries(nowRef.current))
  const [range, setRange] = useState('30')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [selected, setSelected] = useState(() => new Set())
  const [modal, setModal] = useState(null)
  const [toasts, setToasts] = useState([])
  const selectAllRef = useRef(null)

  const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch }))

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  /* enquiries inside the chosen dashboard period */
  const inRange = useMemo(() => {
    const cutoff = nowRef.current - Number(range) * DAY
    return enquiries.filter((e) => e.ts >= cutoff)
  }, [enquiries, range])

  const stats = useMemo(() => {
    const todayStart = new Date(nowRef.current).setHours(0, 0, 0, 0)
    return {
      total: inRange.length,
      resolved: inRange.filter((e) => e.status === 'Resolved').length,
      pending: inRange.filter((e) => e.status === 'Pending').length,
      today: inRange.filter((e) => e.ts >= todayStart).length,
    }
  }, [inRange])

  /* table filters – applied live */
  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase()
    const [lo, hi] = dateBounds(filters.date, nowRef.current)
    return inRange.filter((e) => {
      if (filters.status !== ALL_STATUS && e.status !== filters.status) return false
      if (filters.category !== ALL_CATEGORY && e.category !== filters.category) return false
      if (e.ts < lo || e.ts >= hi) return false
      if (q && !`${e.name} ${e.email} ${e.mobile} ${e.subject}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [inRange, filters])

  const isDirty =
    filters.search !== '' || filters.status !== ALL_STATUS || filters.category !== ALL_CATEGORY || filters.date.preset !== 'all'

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

  useEffect(() => {
    setPage(1)
    setSelected(new Set())
  }, [filters, range, pageSize])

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
  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
    toast('Filters cleared', 'info')
  }

  const applyCard = (patch) => setFilters((f) => ({ ...f, status: ALL_STATUS, date: DEFAULT_DATE, ...patch }))

  /* actions */
  const closeModal = useCallback(() => setModal(null), [])

  const saveEnquiry = (id, patch) => {
    setEnquiries((list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e)))
    setModal(null)
    toast(`${enquiryCode(id)} updated`)
  }

  const resolveOne = (enquiry) => {
    setEnquiries((list) => list.map((e) => (e.id === enquiry.id ? { ...e, status: 'Resolved' } : e)))
    setModal({ type: 'view', enquiry: { ...enquiry, status: 'Resolved' } })
    toast(`${enquiryCode(enquiry.id)} marked resolved`)
  }

  const bulkStatus = (next) => {
    setEnquiries((list) => list.map((e) => (selected.has(e.id) ? { ...e, status: next } : e)))
    toast(`${formatNumber(selected.size)} enquir${selected.size > 1 ? 'ies' : 'y'} marked ${next.toLowerCase()}`)
    setSelected(new Set())
  }

  const confirmDelete = () => {
    const ids = new Set(modal.items.map((i) => i.id))
    setEnquiries((list) => list.filter((e) => !ids.has(e.id)))
    setSelected((s) => {
      const n = new Set(s)
      ids.forEach((id) => n.delete(id))
      return n
    })
    toast(ids.size === 1 ? `${enquiryCode(modal.items[0].id)} deleted` : `${formatNumber(ids.size)} enquiries deleted`, 'danger')
    setModal(null)
  }

  const exportEnquiries = () => {
    const list = selected.size ? enquiries.filter((e) => selected.has(e.id)) : filtered
    if (!list.length) {
      toast('There are no enquiries to export', 'info')
      return
    }
    downloadCsv(list)
    toast(`Exported ${formatNumber(list.length)} enquir${list.length > 1 ? 'ies' : 'y'} to CSV`)
  }

  const trend = TREND[range]
  const noDate = filters.date.preset === 'all'
  const STAT_CARDS = [
    { key: 'total', label: 'Total Enquiries', value: stats.total, trend: trend.total, icon: 'mail', active: filters.status === ALL_STATUS && noDate, apply: () => applyCard({}) },
    { key: 'resolved', label: 'Resolved', value: stats.resolved, trend: trend.resolved, icon: 'checkCircle', active: filters.status === 'Resolved' && noDate, apply: () => applyCard({ status: 'Resolved' }) },
    { key: 'pending', label: 'Pending', value: stats.pending, trend: trend.pending, icon: 'clock', active: filters.status === 'Pending' && noDate, apply: () => applyCard({ status: 'Pending' }) },
    { key: 'today', label: "Today's Enquiries", value: stats.today, trend: trend.today, icon: 'star', active: filters.date.preset === 'today' && filters.status === ALL_STATUS, apply: () => applyCard({ date: { preset: 'today', from: '', to: '' } }) },
  ]

  return (
    <section className="EnquryManagement">
      {/* Header */}
      <header className="EnquryManagement-header">
        <div className="EnquryManagement-brand">
          <EnquryManagementLotus />
          <div>
            <h1 className="EnquryManagement-title">Enquiry Management</h1>
            <p className="EnquryManagement-subtitle">View and manage all customer enquiries.</p>
          </div>
        </div>
        <EnquryManagementDropdown
          className="is-range"
          value={range}
          onChange={setRange}
          options={RANGE_OPTIONS}
          ariaLabel="Dashboard period"
          icon="calendar"
          align="right"
        />
      </header>

      {/* Stats */}
      <div className="EnquryManagement-stats">
        {STAT_CARDS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`EnquryManagement-statCard is-${s.key} ${s.active ? 'is-current' : ''}`}
            onClick={s.apply}
            aria-pressed={s.active}
            title={`Show ${s.label.toLowerCase()}`}
          >
            <span className="EnquryManagement-statIcon">
              <EnquryManagementIcon name={s.icon} size={26} />
            </span>
            <span className="EnquryManagement-statBody">
              <span className="EnquryManagement-statLabel">{s.label}</span>
              <span className="EnquryManagement-statRow">
                <strong className="EnquryManagement-statValue">{formatNumber(s.value)}</strong>
                <span className="EnquryManagement-trend">↑ {s.trend}%</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="EnquryManagement-toolbar">
        <div className="EnquryManagement-search">
          <EnquryManagementIcon name="search" size={18} />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilter({ search: e.target.value })}
            placeholder="Search by name, email or subject..."
            aria-label="Search enquiries"
          />
        </div>
        <EnquryManagementDropdown className="is-toolbar" value={filters.status} onChange={(v) => setFilter({ status: v })} options={STATUS_OPTIONS} ariaLabel="Filter by status" />
        <EnquryManagementDropdown className="is-toolbar" value={filters.category} onChange={(v) => setFilter({ category: v })} options={CATEGORY_OPTIONS} ariaLabel="Filter by category" />
        <EnquryManagementDateRange value={filters.date} onChange={(date) => setFilter({ date })} />
        {isDirty && (
          <button type="button" className="EnquryManagement-btn is-ghost is-reset" onClick={resetFilters}>
            <EnquryManagementIcon name="reset" size={16} />
            Reset
          </button>
        )}
        <button type="button" className="EnquryManagement-btn is-purple is-export" onClick={exportEnquiries}>
          <EnquryManagementIcon name="download" size={17} />
          Export
        </button>
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="EnquryManagement-bulk" role="status">
          <span className="EnquryManagement-bulkCount">{formatNumber(selected.size)} selected</span>
          <div className="EnquryManagement-bulkActions">
            <button type="button" className="EnquryManagement-btn is-ghost is-sm" onClick={() => bulkStatus('Resolved')}>
              Mark resolved
            </button>
            <button type="button" className="EnquryManagement-btn is-ghost is-sm" onClick={() => bulkStatus('In Progress')}>
              Mark in progress
            </button>
            <button type="button" className="EnquryManagement-btn is-ghost is-sm" onClick={() => bulkStatus('Pending')}>
              Mark pending
            </button>
            <button
              type="button"
              className="EnquryManagement-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: enquiries.filter((e) => selected.has(e.id)) })}
            >
              <EnquryManagementIcon name="trash" size={15} />
              Delete
            </button>
            <button type="button" className="EnquryManagement-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="EnquryManagement-card">
        <div className="EnquryManagement-tableWrap">
          <table className="EnquryManagement-table">
            <thead>
              <tr>
                <th className="EnquryManagement-colCheck">
                  <label className="EnquryManagement-check">
                    <input ref={selectAllRef} type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all on this page" />
                    <span className="EnquryManagement-checkBox" />
                  </label>
                </th>
                <th>Customer</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Status</th>
                <th>Received</th>
                <th className="EnquryManagement-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className={selected.has(e.id) ? 'is-selected' : ''}>
                  <td className="EnquryManagement-colCheck">
                    <label className="EnquryManagement-check">
                      <input type="checkbox" checked={selected.has(e.id)} onChange={() => toggleRow(e.id)} aria-label={`Select enquiry from ${e.name}`} />
                      <span className="EnquryManagement-checkBox" />
                    </label>
                  </td>
                  <td className="EnquryManagement-cellName">
                    <div className="EnquryManagement-person is-row">
                      <EnquryManagementAvatar name={e.name} />
                      <div className="EnquryManagement-personText">
                        <strong className="EnquryManagement-personName">{e.name}</strong>
                        <small>{formatPhone(e.mobile)}</small>
                      </div>
                    </div>
                  </td>
                  <td data-label="Email" className="EnquryManagement-email">
                    {e.email}
                  </td>
                  <td data-label="Subject" className="EnquryManagement-cellSubject">
                    <span className="EnquryManagement-subject" title={e.subject}>
                      {e.subject}
                    </span>
                  </td>
                  <td data-label="Category">
                    <EnquryManagementCategory category={e.category} />
                  </td>
                  <td data-label="Status">
                    <EnquryManagementStatus status={e.status} />
                  </td>
                  <td data-label="Received" className="EnquryManagement-date">
                    <span>{formatDate(e.ts)}</span>
                    <small>{timeAgo(e.ts, nowRef.current)}</small>
                  </td>
                  <td className="EnquryManagement-cellActions">
                    <div className="EnquryManagement-actions">
                      <button type="button" className="EnquryManagement-action is-view" title="View" aria-label={`View enquiry from ${e.name}`} onClick={() => setModal({ type: 'view', enquiry: e })}>
                        <EnquryManagementIcon name="eye" size={16} />
                      </button>
                      <button type="button" className="EnquryManagement-action is-edit" title="Reply / Edit" aria-label={`Edit enquiry from ${e.name}`} onClick={() => setModal({ type: 'edit', enquiry: e })}>
                        <EnquryManagementIcon name="edit" size={16} />
                      </button>
                      <button type="button" className="EnquryManagement-action is-delete" title="Delete" aria-label={`Delete enquiry from ${e.name}`} onClick={() => setModal({ type: 'delete', items: [e] })}>
                        <EnquryManagementIcon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="EnquryManagement-empty">
              <div className="EnquryManagement-emptyIcon">
                <EnquryManagementIcon name="search" size={28} />
              </div>
              <h3>No enquiries found</h3>
              <p>Try a different search or clear your filters.</p>
              <button type="button" className="EnquryManagement-btn is-outline" onClick={resetFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>

        <footer className="EnquryManagement-footer">
          <p className="EnquryManagement-showing">
            {filtered.length === 0
              ? 'Showing 0 enquiries'
              : `Showing ${formatNumber(startIdx + 1)} to ${formatNumber(Math.min(startIdx + pageSize, filtered.length))} of ${formatNumber(filtered.length)} enquiries`}
          </p>
          <div className="EnquryManagement-footerRight">
            <EnquryManagementDropdown
              className="is-mini"
              value={pageSize}
              onChange={setPageSize}
              options={PAGE_SIZE_OPTIONS}
              ariaLabel="Rows per page"
              align="right"
              openUp
            />
            <nav className="EnquryManagement-pagination" aria-label="Pagination">
              <button type="button" className="EnquryManagement-page is-arrow" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
                <EnquryManagementIcon name="left" size={16} />
              </button>
              {pageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="EnquryManagement-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`EnquryManagement-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? 'page' : undefined}
                  >
                    {formatNumber(n)}
                  </button>
                )
              )}
              <button type="button" className="EnquryManagement-page is-arrow" onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">
                <EnquryManagementIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {modal && modal.type === 'view' && (
        <EnquryManagementView
          enquiry={modal.enquiry}
          onClose={closeModal}
          onEdit={(e) => setModal({ type: 'edit', enquiry: e })}
          onResolve={resolveOne}
        />
      )}
      {modal && modal.type === 'edit' && <EnquryManagementEdit enquiry={modal.enquiry} onSave={saveEnquiry} onClose={closeModal} />}
      {modal && modal.type === 'delete' && <EnquryManagementConfirm items={modal.items} onCancel={closeModal} onConfirm={confirmDelete} />}

      {/* Toasts */}
      <div className="EnquryManagement-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`EnquryManagement-toast is-${t.type}`}>
            <EnquryManagementIcon name={t.type === 'danger' ? 'trash' : t.type === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default EnquryManagement