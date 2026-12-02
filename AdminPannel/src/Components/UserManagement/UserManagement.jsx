import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './UserManagement.css'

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
  plus: <path d="M12 5v14M5 12h14" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
      <path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8" />
    </>
  ),
  userCheck: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="m16 11 2 2 4-4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m5.6 5.6 12.8 12.8" />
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
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16a3 3 0 0 1 6 0M14.5 10h3.5M14.5 14h3.5" />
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
  sortUp: <path d="m7 14 5-5 5 5" />,
  sortDown: <path d="m7 10 5 5 5-5" />,
}

const UserManagementIcon = ({ name, size = 18 }) => (
  <svg
    className="UserManagement-icon"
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

const UserManagementLotus = () => (
  <svg className="UserManagement-lotus" viewBox="0 0 64 64" aria-hidden="true">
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
const ROLES = ['Customer', 'Manager', 'Admin']
const STATUSES = ['Active', 'Inactive', 'Blocked']

const ROLE_OPTIONS = [{ value: 'All Roles', label: 'All Roles' }, ...ROLES.map((r) => ({ value: r, label: r }))]
const STATUS_OPTIONS = [{ value: 'All Status', label: 'All Status' }, ...STATUSES.map((s) => ({ value: s, label: s }))]
const TIME_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: '7', label: 'Last 7 Days' },
  { value: '30', label: 'Last 30 Days' },
  { value: '90', label: 'Last 90 Days' },
]
const PAGE_SIZE_OPTIONS = [
  { value: 5, label: '5 / page' },
  { value: 10, label: '10 / page' },
  { value: 20, label: '20 / page' },
]

const FIRST_NAMES = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Rohit', 'Ananya', 'Vikram', 'Neha', 'Arjun', 'Pooja', 'Sanjay', 'Kavya', 'Manish', 'Divya', 'Suresh', 'Ritu', 'Deepak', 'Meera', 'Nikhil', 'Isha', 'Soumya', 'Biswajit', 'Smruti', 'Debasis']
const LAST_NAMES = ['Sharma', 'Das', 'Kumar', 'Patel', 'Kapoor', 'Mishra', 'Singh', 'Nayak', 'Gupta', 'Mohanty', 'Verma', 'Panda', 'Reddy', 'Joshi', 'Behera', 'Rao']

const DAY = 86400000
const MIN = 60000
const TOTAL_USERS = 8549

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

/* 8,549 users: 8,120 active · 12 admins · 417 blocked (same as the design) */
const buildUsers = (now) => {
  const rand = seededRandom(11)
  const fixed = [
    { name: 'Rahul Sharma', email: 'rahul@gmail.com', mobile: '9876543210', role: 'Customer', joined: 1 * DAY, login: 2 * MIN },
    { name: 'Priya Das', email: 'priya@gmail.com', mobile: '8765432109', role: 'Customer', joined: 2 * DAY, login: 60 * MIN },
    { name: 'Amit Kumar', email: 'amit@gmail.com', mobile: '7654321098', role: 'Customer', joined: 3 * DAY, login: 180 * MIN },
    { name: 'Sneha Patel', email: 'sneha@gmail.com', mobile: '6543210987', role: 'Customer', joined: 4 * DAY, login: 300 * MIN },
    { name: 'Deepak Mishra', email: 'deepak@gmail.com', mobile: '5432109876', role: 'Admin', joined: 5 * DAY, login: 1 * DAY },
  ]
  const rest = TOTAL_USERS - fixed.length
  const statusPool = shuffle(
    [...Array(rest - 12 - 417).fill('Active'), ...Array(12).fill('Inactive'), ...Array(417).fill('Blocked')],
    rand
  )
  const rolePool = shuffle([...Array(11).fill('Admin'), ...Array(70).fill('Manager'), ...Array(rest - 81).fill('Customer')], rand)

  const list = []
  let cursor = now - 5 * DAY - 40 * MIN
  for (let i = 0; i < TOTAL_USERS; i++) {
    const base = fixed[i]
    const id = TOTAL_USERS - i
    if (base) {
      list.push({
        id,
        name: base.name,
        email: base.email,
        mobile: base.mobile,
        role: base.role,
        status: 'Active',
        joinedAt: now - base.joined,
        lastLogin: now - base.login,
      })
      continue
    }
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)]
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)]
    const age = Math.min(now - cursor, 30 * DAY)
    list.push({
      id,
      name: `${first} ${last}`,
      email: `${first}.${last}${id}@gmail.com`.toLowerCase(),
      mobile: String(6 + Math.floor(rand() * 4)) + String(Math.floor(rand() * 1e9)).padStart(9, '0'),
      role: rolePool[i - fixed.length],
      status: statusPool[i - fixed.length],
      joinedAt: cursor,
      lastLogin: rand() < 0.03 ? null : now - Math.floor(rand() * age),
    })
    cursor -= Math.round((30 + rand() * 60) * MIN)
  }
  return list
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (n) => String(n).padStart(2, '0')
const formatNumber = (n) => Number(n).toLocaleString('en-IN')
const slug = (s) => String(s).toLowerCase()
const formatPhone = (m) => `+91 ${m.slice(0, 5)} ${m.slice(5)}`
const userCode = (id) => `USR-${String(id).padStart(4, '0')}`

const formatDate = (ts) => {
  const d = new Date(ts)
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

const timeAgo = (ts) => {
  if (!ts) return 'Never'
  const mins = Math.floor((Date.now() - ts) / MIN)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`
  return formatDate(ts)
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
  const head = ['User ID', 'Name', 'Email', 'Mobile', 'Role', 'Status', 'Joined On', 'Last Login']
  const rows = list.map((u) => [userCode(u.id), u.name, u.email, formatPhone(u.mobile), u.role, u.status, formatDate(u.joinedAt), timeAgo(u.lastLogin)])
  const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const d = new Date()
  a.href = url
  a.download = `users-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/* ------------------------------------------------------------------ */
/*  Custom dropdown                                                    */
/* ------------------------------------------------------------------ */
const UserManagementDropdown = ({ value, options, onChange, className = '', ariaLabel, align = 'left', icon, openUp = false }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useOutsideClick(ref, close, open)
  const current = options.find((o) => o.value === value)

  return (
    <div className={`UserManagement-dropdown ${className}`} ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className={`UserManagement-dropdownTrigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {icon && <UserManagementIcon name={icon} size={17} />}
        <span className="UserManagement-dropdownValue">{current ? current.label : 'Select'}</span>
        <UserManagementIcon name="chevron" size={16} />
      </button>
      {open && (
        <ul className={`UserManagement-dropdownMenu is-${align} ${openUp ? 'is-up' : ''}`} role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                className={`UserManagement-dropdownOption ${o.value === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                <span>{o.label}</span>
                {o.value === value && <UserManagementIcon name="check" size={15} />}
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
const UserManagementModal = ({ title, subtitle, onClose, children, footer, size = 'md' }) => {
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
    <div className="UserManagement-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`UserManagement-modal is-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="UserManagement-modalHeader">
          <div>
            <h2 className="UserManagement-modalTitle">{title}</h2>
            {subtitle && <p className="UserManagement-modalSubtitle">{subtitle}</p>}
          </div>
          <button type="button" className="UserManagement-modalClose" onClick={onClose} aria-label="Close">
            <UserManagementIcon name="close" />
          </button>
        </header>
        <div className="UserManagement-modalBody">{children}</div>
        {footer && <footer className="UserManagement-modalFooter">{footer}</footer>}
      </div>
    </div>
  )
}

const UserManagementAvatar = ({ name, large = false }) => (
  <span className={`UserManagement-avatar is-tone${tone(name)} ${large ? 'is-large' : ''}`}>{initials(name)}</span>
)

const UserManagementStatus = ({ status }) => (
  <span className={`UserManagement-status is-${slug(status)}`}>
    <i className="UserManagement-statusDot" />
    {status}
  </span>
)

const UserManagementRole = ({ role }) => <span className={`UserManagement-role is-${slug(role)}`}>{role}</span>

/* ------------------------------------------------------------------ */
/*  Add / Edit modal                                                   */
/* ------------------------------------------------------------------ */
const UserManagementForm = ({ mode, user, users, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: user ? user.name : '',
    email: user ? user.email : '',
    mobile: user ? user.mobile : '',
    role: user ? user.role : 'Customer',
    status: user ? user.status : 'Active',
  })
  const [errors, setErrors] = useState({})

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    const email = form.email.trim().toLowerCase()
    if (form.name.trim().length < 2) er.name = 'Enter the full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) er.email = 'Enter a valid email address.'
    else if (users.some((u) => u.email === email && (!user || u.id !== user.id))) er.email = 'This email is already in use.'
    if (!/^\d{10}$/.test(form.mobile)) er.mobile = 'Enter a 10-digit mobile number.'
    setErrors(er)
    if (Object.keys(er).length) return
    onSave({ ...form, name: form.name.trim(), email })
  }

  const isAdd = mode === 'add'

  return (
    <UserManagementModal
      size="md"
      title={isAdd ? 'Add New User' : `Edit ${user.name}`}
      subtitle={isAdd ? 'Create an account and set their access.' : 'Update the user details and save your changes.'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="UserManagement-btn is-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="UserManagement-form" className="UserManagement-btn is-gold">
            {isAdd ? 'Add user' : 'Save changes'}
          </button>
        </>
      }
    >
      <form id="UserManagement-form" className="UserManagement-form" onSubmit={submit} noValidate>
        <div className="UserManagement-field is-full">
          <label className="UserManagement-label" htmlFor="UserManagement-name">Full name</label>
          <input
            id="UserManagement-name"
            className={`UserManagement-input ${errors.name ? 'is-invalid' : ''}`}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Rahul Sharma"
            maxLength={50}
            autoFocus
          />
          {errors.name && <p className="UserManagement-error">{errors.name}</p>}
        </div>

        <div className="UserManagement-field">
          <label className="UserManagement-label" htmlFor="UserManagement-email">Email address</label>
          <input
            id="UserManagement-email"
            type="email"
            className={`UserManagement-input ${errors.email ? 'is-invalid' : ''}`}
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="name@example.com"
          />
          {errors.email && <p className="UserManagement-error">{errors.email}</p>}
        </div>

        <div className="UserManagement-field">
          <label className="UserManagement-label" htmlFor="UserManagement-mobile">Mobile number</label>
          <input
            id="UserManagement-mobile"
            inputMode="numeric"
            className={`UserManagement-input ${errors.mobile ? 'is-invalid' : ''}`}
            value={form.mobile}
            onChange={(e) => set('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit number"
          />
          {errors.mobile && <p className="UserManagement-error">{errors.mobile}</p>}
        </div>

        <div className="UserManagement-field is-full">
          <label className="UserManagement-label">Role</label>
          <div className="UserManagement-choiceGrid is-three" role="group" aria-label="Role">
            {ROLES.map((r) => (
              <button
                key={r}
                type="button"
                className={`UserManagement-choice ${form.role === r ? 'is-on' : ''}`}
                aria-pressed={form.role === r}
                onClick={() => set('role', r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="UserManagement-field is-full">
          <label className="UserManagement-label">Status</label>
          <div className="UserManagement-choiceGrid is-three" role="group" aria-label="Status">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                className={`UserManagement-choice is-${slug(s)} ${form.status === s ? 'is-on' : ''}`}
                aria-pressed={form.status === s}
                onClick={() => set('status', s)}
              >
                <i className="UserManagement-statusDot" />
                {s}
              </button>
            ))}
          </div>
        </div>
      </form>
    </UserManagementModal>
  )
}

/* ------------------------------------------------------------------ */
/*  View modal                                                         */
/* ------------------------------------------------------------------ */
const UserManagementView = ({ user, onClose, onEdit, onToggleBlock }) => {
  const blocked = user.status === 'Blocked'
  const rows = [
    ['mail', 'Email', user.email],
    ['phone', 'Mobile', formatPhone(user.mobile)],
    ['calendar', 'Joined on', formatDate(user.joinedAt)],
    ['clock', 'Last login', timeAgo(user.lastLogin)],
    ['id', 'User ID', userCode(user.id)],
  ]

  return (
    <UserManagementModal
      size="md"
      title="User Details"
      subtitle="Profile and account information."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="UserManagement-btn is-ghost" onClick={() => onEdit(user)}>
            <UserManagementIcon name="edit" size={16} />
            Edit user
          </button>
          <button type="button" className={`UserManagement-btn ${blocked ? 'is-purple' : 'is-danger'}`} onClick={() => onToggleBlock(user)}>
            <UserManagementIcon name={blocked ? 'userCheck' : 'ban'} size={16} />
            {blocked ? 'Activate user' : 'Block user'}
          </button>
        </>
      }
    >
      <div className="UserManagement-profile">
        <UserManagementAvatar name={user.name} large />
        <h3 className="UserManagement-profileName">{user.name}</h3>
        <div className="UserManagement-profileTags">
          <UserManagementRole role={user.role} />
          <UserManagementStatus status={user.status} />
        </div>
      </div>

      <ul className="UserManagement-detailList">
        {rows.map(([icon, label, value]) => (
          <li key={label} className="UserManagement-detailRow">
            <span className="UserManagement-detailLabel">
              <UserManagementIcon name={icon} size={16} />
              {label}
            </span>
            <strong className="UserManagement-detailValue">{value}</strong>
          </li>
        ))}
      </ul>
    </UserManagementModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Delete confirm                                                     */
/* ------------------------------------------------------------------ */
const UserManagementConfirm = ({ items, onCancel, onConfirm }) => {
  const single = items.length === 1
  return (
    <UserManagementModal
      size="sm"
      title={single ? 'Delete user?' : `Delete ${formatNumber(items.length)} users?`}
      onClose={onCancel}
      footer={
        <>
          <button type="button" className="UserManagement-btn is-ghost" onClick={onCancel}>
            Keep {single ? 'user' : 'users'}
          </button>
          <button type="button" className="UserManagement-btn is-danger" onClick={onConfirm}>
            <UserManagementIcon name="trash" size={16} />
            Delete
          </button>
        </>
      }
    >
      <div className="UserManagement-confirm">
        <div className="UserManagement-confirmIcon">
          <UserManagementIcon name="warning" size={30} />
        </div>
        <p className="UserManagement-confirmText">
          {single ? (
            <>
              <strong>{items[0].name}</strong> will be removed along with their access. This can&apos;t be undone.
            </>
          ) : (
            <>The selected users will be removed along with their access. This can&apos;t be undone.</>
          )}
        </p>
      </div>
    </UserManagementModal>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const UserManagement = () => {
  const nowRef = useRef(Date.now())
  const [users, setUsers] = useState(() => buildUsers(nowRef.current))
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All Roles')
  const [status, setStatus] = useState('All Status')
  const [time, setTime] = useState('all')
  const [sort, setSort] = useState({ key: 'joinedAt', dir: 'desc' })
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

  /* stats always reflect every user */
  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === 'Active').length,
      admins: users.filter((u) => u.role === 'Admin').length,
      blocked: users.filter((u) => u.status === 'Blocked').length,
    }),
    [users]
  )

  /* table filters */
  const filtered = useMemo(() => {
    const now = nowRef.current
    const todayStart = new Date(now).setHours(0, 0, 0, 0)
    const q = search.trim().toLowerCase()
    const digits = q.replace(/\D/g, '')
    let cutoff = 0
    if (time === 'today') cutoff = todayStart
    else if (time !== 'all') cutoff = now - Number(time) * DAY

    const dir = sort.dir === 'asc' ? 1 : -1
    return users
      .filter((u) => {
        if (role !== 'All Roles' && u.role !== role) return false
        if (status !== 'All Status' && u.status !== status) return false
        if (u.joinedAt < cutoff) return false
        if (q) {
          const hit = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (digits.length > 0 && u.mobile.includes(digits))
          if (!hit) return false
        }
        return true
      })
      .sort((a, b) => ((a[sort.key] || 0) - (b[sort.key] || 0)) * dir)
  }, [users, search, role, status, time, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const startIdx = (currentPage - 1) * pageSize
  const rows = filtered.slice(startIdx, startIdx + pageSize)

  useEffect(() => {
    setPage(1)
    setSelected(new Set())
  }, [search, role, status, time, pageSize])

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

  const toggleSort = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))

  /* actions */
  const closeModal = useCallback(() => setModal(null), [])

  const addUser = (data) => {
    const id = users.reduce((m, u) => Math.max(m, u.id), 0) + 1
    setUsers((list) => [{ ...data, id, joinedAt: Date.now(), lastLogin: null }, ...list])
    setSort({ key: 'joinedAt', dir: 'desc' })
    setPage(1)
    setModal(null)
    toast(`${data.name} was added`)
  }

  const saveUser = (id, data) => {
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, ...data } : u)))
    setModal(null)
    toast('User details updated')
  }

  const bulkStatus = (next) => {
    setUsers((list) => list.map((u) => (selected.has(u.id) ? { ...u, status: next } : u)))
    toast(`${formatNumber(selected.size)} user${selected.size > 1 ? 's' : ''} ${next === 'Blocked' ? 'blocked' : 'activated'}`, next === 'Blocked' ? 'info' : 'success')
    setSelected(new Set())
  }

  const toggleBlock = (user) => {
    const next = user.status === 'Blocked' ? 'Active' : 'Blocked'
    setUsers((list) => list.map((u) => (u.id === user.id ? { ...u, status: next } : u)))
    setModal({ type: 'view', user: { ...user, status: next } })
    toast(next === 'Blocked' ? `${user.name} was blocked` : `${user.name} was activated`, next === 'Blocked' ? 'info' : 'success')
  }

  const confirmDelete = () => {
    const ids = new Set(modal.items.map((i) => i.id))
    setUsers((list) => list.filter((u) => !ids.has(u.id)))
    setSelected((s) => {
      const n = new Set(s)
      ids.forEach((id) => n.delete(id))
      return n
    })
    toast(ids.size === 1 ? `${modal.items[0].name} was deleted` : `${formatNumber(ids.size)} users deleted`, 'danger')
    setModal(null)
  }

  const exportUsers = () => {
    const list = selected.size ? users.filter((u) => selected.has(u.id)) : filtered
    if (!list.length) {
      toast('There are no users to export', 'info')
      return
    }
    downloadCsv(list)
    toast(`Exported ${formatNumber(list.length)} user${list.length > 1 ? 's' : ''} to CSV`)
  }

  const hasFilter = search || role !== 'All Roles' || status !== 'All Status' || time !== 'all'
  const resetFilters = () => {
    setSearch('')
    setRole('All Roles')
    setStatus('All Status')
    setTime('all')
    toast('Filters cleared', 'info')
  }

  const STAT_CARDS = [
    { key: 'total', label: 'Total Users', value: stats.total, trend: 12.5, icon: 'users', active: role === 'All Roles' && status === 'All Status', apply: () => { setRole('All Roles'); setStatus('All Status') } },
    { key: 'active', label: 'Active Users', value: stats.active, trend: 14.2, icon: 'userCheck', active: status === 'Active' && role === 'All Roles', apply: () => { setRole('All Roles'); setStatus('Active') } },
    { key: 'admins', label: 'Admins', value: stats.admins, trend: 0, icon: 'shield', active: role === 'Admin' && status === 'All Status', apply: () => { setStatus('All Status'); setRole('Admin') } },
    { key: 'blocked', label: 'Blocked Users', value: stats.blocked, trend: -3.1, icon: 'ban', active: status === 'Blocked' && role === 'All Roles', apply: () => { setRole('All Roles'); setStatus('Blocked') } },
  ]

  const SortIcon = ({ k }) => (
    <span className={`UserManagement-sortIcon ${sort.key === k ? 'is-active' : ''}`}>
      <UserManagementIcon name={sort.key === k && sort.dir === 'asc' ? 'sortUp' : 'sortDown'} size={15} />
    </span>
  )

  return (
    <section className="UserManagement">
      {/* Header */}
      <header className="UserManagement-header">
        <div className="UserManagement-brand">
          <UserManagementLotus />
          <div>
            <h1 className="UserManagement-title">User Management</h1>
            <p className="UserManagement-subtitle">Manage your platform users and their permissions.</p>
          </div>
        </div>
        <button type="button" className="UserManagement-btn is-gold" onClick={() => setModal({ type: 'add' })}>
          <UserManagementIcon name="plus" size={18} />
          Add New User
        </button>
      </header>

      {/* Stats */}
      <div className="UserManagement-stats">
        {STAT_CARDS.map((s) => (
          <button
            key={s.key}
            type="button"
            className={`UserManagement-statCard is-${s.key} ${s.active ? 'is-current' : ''}`}
            onClick={s.apply}
            aria-pressed={s.active}
            title={`Show ${s.label.toLowerCase()}`}
          >
            <span className="UserManagement-statIcon">
              <UserManagementIcon name={s.icon} size={26} />
            </span>
            <span className="UserManagement-statBody">
              <span className="UserManagement-statLabel">{s.label}</span>
              <span className="UserManagement-statRow">
                <strong className="UserManagement-statValue">{formatNumber(s.value)}</strong>
                <span className={`UserManagement-trend ${s.trend < 0 ? 'is-down' : s.trend === 0 ? 'is-flat' : ''}`}>
                  {s.trend < 0 ? '↓' : s.trend === 0 ? '→' : '↑'} {Math.abs(s.trend)}%
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="UserManagement-toolbar">
        <div className="UserManagement-search">
          <UserManagementIcon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or mobile..."
            aria-label="Search users"
          />
        </div>
        <UserManagementDropdown className="is-toolbar" value={role} onChange={setRole} options={ROLE_OPTIONS} ariaLabel="Filter by role" />
        <UserManagementDropdown className="is-toolbar" value={status} onChange={setStatus} options={STATUS_OPTIONS} ariaLabel="Filter by status" />
        <UserManagementDropdown className="is-toolbar is-wide" value={time} onChange={setTime} options={TIME_OPTIONS} ariaLabel="Filter by joined date" icon="calendar" />
        {hasFilter && (
          <button type="button" className="UserManagement-btn is-ghost" onClick={resetFilters}>
            Reset
          </button>
        )}
        <button type="button" className="UserManagement-btn is-purple is-export" onClick={exportUsers}>
          <UserManagementIcon name="download" size={17} />
          Export
        </button>
      </div>

      {/* Bulk bar */}
      {selected.size > 0 && (
        <div className="UserManagement-bulk" role="status">
          <span className="UserManagement-bulkCount">{formatNumber(selected.size)} selected</span>
          <div className="UserManagement-bulkActions">
            <button type="button" className="UserManagement-btn is-ghost is-sm" onClick={() => bulkStatus('Active')}>
              Activate
            </button>
            <button type="button" className="UserManagement-btn is-ghost is-sm" onClick={() => bulkStatus('Blocked')}>
              Block
            </button>
            <button
              type="button"
              className="UserManagement-btn is-danger is-sm"
              onClick={() => setModal({ type: 'delete', items: users.filter((u) => selected.has(u.id)) })}
            >
              <UserManagementIcon name="trash" size={15} />
              Delete
            </button>
            <button type="button" className="UserManagement-btn is-ghost is-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="UserManagement-card">
        <div className="UserManagement-tableWrap">
          <table className="UserManagement-table">
            <thead>
              <tr>
                <th className="UserManagement-colCheck">
                  <label className="UserManagement-check">
                    <input ref={selectAllRef} type="checkbox" checked={allOnPage} onChange={toggleAll} aria-label="Select all on this page" />
                    <span className="UserManagement-checkBox" />
                  </label>
                </th>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>
                  <button type="button" className="UserManagement-sortBtn" onClick={() => toggleSort('joinedAt')}>
                    Joined On <SortIcon k="joinedAt" />
                  </button>
                </th>
                <th>
                  <button type="button" className="UserManagement-sortBtn" onClick={() => toggleSort('lastLogin')}>
                    Last Login <SortIcon k="lastLogin" />
                  </button>
                </th>
                <th className="UserManagement-colActions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className={selected.has(u.id) ? 'is-selected' : ''}>
                  <td className="UserManagement-colCheck">
                    <label className="UserManagement-check">
                      <input type="checkbox" checked={selected.has(u.id)} onChange={() => toggleRow(u.id)} aria-label={`Select ${u.name}`} />
                      <span className="UserManagement-checkBox" />
                    </label>
                  </td>
                  <td className="UserManagement-cellUser">
                    <div className="UserManagement-user">
                      <UserManagementAvatar name={u.name} />
                      <div className="UserManagement-userText">
                        <strong className="UserManagement-userName">{u.name}</strong>
                        <span className="UserManagement-userPhone">{formatPhone(u.mobile)}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Email" className="UserManagement-email">
                    {u.email}
                  </td>
                  <td data-label="Role">
                    <UserManagementRole role={u.role} />
                  </td>
                  <td data-label="Status">
                    <UserManagementStatus status={u.status} />
                  </td>
                  <td data-label="Joined on" className="UserManagement-date">
                    {formatDate(u.joinedAt)}
                  </td>
                  <td data-label="Last login" className="UserManagement-date">
                    {timeAgo(u.lastLogin)}
                  </td>
                  <td className="UserManagement-cellActions">
                    <div className="UserManagement-actions">
                      <button type="button" className="UserManagement-action is-view" title="View" aria-label={`View ${u.name}`} onClick={() => setModal({ type: 'view', user: u })}>
                        <UserManagementIcon name="eye" size={16} />
                      </button>
                      <button type="button" className="UserManagement-action is-edit" title="Edit" aria-label={`Edit ${u.name}`} onClick={() => setModal({ type: 'edit', user: u })}>
                        <UserManagementIcon name="edit" size={16} />
                      </button>
                      <button type="button" className="UserManagement-action is-delete" title="Delete" aria-label={`Delete ${u.name}`} onClick={() => setModal({ type: 'delete', items: [u] })}>
                        <UserManagementIcon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="UserManagement-empty">
              <div className="UserManagement-emptyIcon">
                <UserManagementIcon name="search" size={28} />
              </div>
              <h3>No users found</h3>
              <p>Try a different search or clear your filters.</p>
              <button type="button" className="UserManagement-btn is-outline" onClick={resetFilters}>
                Clear filters
              </button>
            </div>
          )}
        </div>

        <footer className="UserManagement-footer">
          <p className="UserManagement-showing">
            {filtered.length === 0
              ? 'Showing 0 users'
              : `Showing ${formatNumber(startIdx + 1)} to ${formatNumber(Math.min(startIdx + pageSize, filtered.length))} of ${formatNumber(filtered.length)} users`}
          </p>
          <div className="UserManagement-footerRight">
            <UserManagementDropdown
              className="is-mini"
              value={pageSize}
              onChange={setPageSize}
              options={PAGE_SIZE_OPTIONS}
              ariaLabel="Rows per page"
              align="right"
              openUp
            />
            <nav className="UserManagement-pagination" aria-label="Pagination">
              <button type="button" className="UserManagement-page is-arrow" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page">
                <UserManagementIcon name="left" size={16} />
              </button>
              {pageList(currentPage, totalPages).map((n, i) =>
                n === '…' ? (
                  <span key={`dots-${i}`} className="UserManagement-dots">…</span>
                ) : (
                  <button
                    key={n}
                    type="button"
                    className={`UserManagement-page ${n === currentPage ? 'is-current' : ''}`}
                    onClick={() => setPage(n)}
                    aria-current={n === currentPage ? 'page' : undefined}
                  >
                    {formatNumber(n)}
                  </button>
                )
              )}
              <button type="button" className="UserManagement-page is-arrow" onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">
                <UserManagementIcon name="right" size={16} />
              </button>
            </nav>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {modal && modal.type === 'add' && <UserManagementForm mode="add" users={users} onSave={addUser} onClose={closeModal} />}
      {modal && modal.type === 'edit' && (
        <UserManagementForm mode="edit" user={modal.user} users={users} onSave={(data) => saveUser(modal.user.id, data)} onClose={closeModal} />
      )}
      {modal && modal.type === 'view' && (
        <UserManagementView user={modal.user} onClose={closeModal} onEdit={(u) => setModal({ type: 'edit', user: u })} onToggleBlock={toggleBlock} />
      )}
      {modal && modal.type === 'delete' && <UserManagementConfirm items={modal.items} onCancel={closeModal} onConfirm={confirmDelete} />}

      {/* Toasts */}
      <div className="UserManagement-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`UserManagement-toast is-${t.type}`}>
            <UserManagementIcon name={t.type === 'danger' ? 'trash' : t.type === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default UserManagement