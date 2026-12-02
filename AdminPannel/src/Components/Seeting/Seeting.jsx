import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import './Seeting.css'

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */
const ICON_PATHS = {
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
      <circle cx="12" cy="12" r="6.5" />
    </>
  ),
  store: (
    <>
      <path d="M3 9.5 4.8 4h14.4L21 9.5" />
      <path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      <path d="M5 12.5V20h14v-7.5" />
      <path d="M10 20v-4.5h4V20" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.5-1-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
  ),
  upload: (
    <>
      <path d="M12 16V5M7 10l5-5 5 5" />
      <path d="M4 20h16" />
    </>
  ),
  save: (
    <>
      <path d="M5 4h11l3 3v13H5z" />
      <path d="M8 4v5h7V4M8 20v-6h8v6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.3 6.4A16.6 16.6 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.2-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  check: <path d="m5 12 5 5 9-10" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  wrench: <path d="M14.5 6.5a4 4 0 0 0-5 5L3.5 17.5a2 2 0 0 0 3 3l6-6a4 4 0 0 0 5-5l-2.5 2.5-2-.5-.5-2z" />,
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M6 6l1 14h10l1-14" />
    </>
  ),
  reset: (
    <>
      <path d="M20 11a8 8 0 0 0-14-4L4 9" />
      <path d="M4 4v5h5" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
}

const SeetingIcon = ({ name, size = 18 }) => (
  <svg
    className="Seeting-icon"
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

const SeetingBadge = () => (
  <svg className="Seeting-badge" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="Seeting-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7b2f93" />
        <stop offset="1" stopColor="#3a1049" />
      </linearGradient>
    </defs>
    <path
      d="M28 4h8l2 7a21 21 0 0 1 5 2l6.5-3.6 5.7 5.7L51 21.5a21 21 0 0 1 2 5l7 2v8l-7 2a21 21 0 0 1-2 5l3.6 6.5-5.7 5.7L43 51a21 21 0 0 1-5 2l-2 7h-8l-2-7a21 21 0 0 1-5-2l-6.5 3.6-5.7-5.7L13 42.5a21 21 0 0 1-2-5l-7-2v-8l7-2a21 21 0 0 1 2-5l-3.6-6.5 5.7-5.7L21 13a21 21 0 0 1 5-2z"
      fill="url(#Seeting-grad)"
    />
    <circle cx="32" cy="32" r="10" fill="none" stroke="#fff" strokeWidth="4" />
    <circle cx="32" cy="32" r="3.2" fill="#f3c969" />
  </svg>
)

const SeetingLotus = ({ className }) => (
  <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">
      <path d="M32 54C16 54 6 46 4 35c12 0 22 6 28 19z" />
      <path d="M32 54c16 0 26-8 28-19-12 0-22 6-28 19z" />
      <path d="M32 53C20 49 12 39 12 26c10 2 18 12 20 27z" />
      <path d="M32 53c12-4 20-14 20-27-10 2-18 12-20 27z" />
      <path d="M32 53C24 44 24 30 32 14c8 16 8 30 0 39z" />
    </g>
  </svg>
)

/* default logo shown until a logo is uploaded */
const SeetingDefaultLogo = () => (
  <svg className="Seeting-defaultLogo" viewBox="0 0 120 100" aria-label="Devguru logo">
    <g fill="none" stroke="#e08a1e" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M60 14c-10 12-10 28 0 40 10-12 10-28 0-40z" />
      <path d="M60 54C44 52 32 42 30 28c14 0 26 8 30 26z" />
      <path d="M60 54c16-2 28-12 30-26-14 0-26 8-30 26z" />
      <path d="M60 54C40 56 26 50 18 38c14-4 30 0 42 16z" />
      <path d="M60 54c20 2 34-4 42-16-14-4-30 0-42 16z" />
    </g>
    <text x="60" y="84" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontSize="22" fontWeight="700" fontStyle="italic" fill="#5b1f6e">
      Devguru
    </text>
  </svg>
)

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = 'seeting-settings'
const MAX_LOGO_BYTES = 2 * 1024 * 1024

const THEMES = [
  { key: 'plum', label: 'Plum', swatch: '#7b2f93', vars: { '--st-plum-900': '#3a1049', '--st-plum-700': '#5b1f6e', '--st-plum-500': '#7b2f93', '--st-plum-100': '#f1e4f7' } },
  { key: 'gold', label: 'Gold', swatch: '#e9b441', vars: { '--st-plum-900': '#5c3f06', '--st-plum-700': '#855d0c', '--st-plum-500': '#b98a1a', '--st-plum-100': '#fbf1d6' } },
  { key: 'forest', label: 'Forest', swatch: '#1f5a4e', vars: { '--st-plum-900': '#0f3b37', '--st-plum-700': '#1b5a54', '--st-plum-500': '#2a7d75', '--st-plum-100': '#dcf1ee' } },
  { key: 'indigo', label: 'Indigo', swatch: '#4f55c9', vars: { '--st-plum-900': '#1f2466', '--st-plum-700': '#2f3799', '--st-plum-500': '#4f55c9', '--st-plum-100': '#e4e6fb' } },
  { key: 'rose', label: 'Rose', swatch: '#f4a3b5', vars: { '--st-plum-900': '#7a1f3d', '--st-plum-700': '#a82f58', '--st-plum-500': '#d9577f', '--st-plum-100': '#fde4ec' } },
]

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी (Hindi)' },
  { value: 'or', label: 'ଓଡ଼ିଆ (Odia)' },
]

const BACKUPS = [
  { value: 'off', label: 'Off' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

const NOTIFICATIONS = [
  { key: 'orders', label: 'New Order Notifications' },
  { key: 'enquiries', label: 'New Enquiry Alerts' },
  { key: 'stock', label: 'Low Stock Alerts' },
  { key: 'marketing', label: 'Marketing Updates' },
]

const DEFAULTS = {
  logo: '',
  storeName: 'Devguru Agarbatti',
  tagline: 'Divine Fragrance, Divine Experience',
  email: 'info@devguru.com',
  phone: '9876543210',
  theme: 'plum',
  sidebar: 'default',
  logoPosition: 'left',
  language: 'en',
  notify: { orders: true, enquiries: true, stock: false, marketing: true },
  maintenance: false,
  twoFactor: true,
  backup: 'weekly',
}

const loadSettings = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const saved = JSON.parse(raw)
    return { ...DEFAULTS, ...saved, notify: { ...DEFAULTS.notify, ...(saved.notify || {}) } }
  } catch {
    return DEFAULTS
  }
}

const persistSettings = (data) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

const formatPhone = (digits) => (digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const validateStore = (f) => {
  const er = {}
  if (f.storeName.trim().length < 2) er.storeName = 'Enter your store name.'
  if (!EMAIL_RE.test(f.email.trim())) er.email = 'Enter a valid email address.'
  if (!/^[6-9]\d{9}$/.test(f.phone)) er.phone = 'Enter a valid 10-digit mobile number.'
  return er
}

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
const SeetingCard = ({ icon, title, hint, tone = 'light', children, className = '' }) => (
  <section className={`Seeting-card ${className}`}>
    <header className={`Seeting-cardHead is-${tone}`}>
      <h2 className="Seeting-cardTitle">
        <span className="Seeting-cardIcon">
          <SeetingIcon name={icon} size={20} />
        </span>
        {title}
      </h2>
      <span className="Seeting-cardHint">{hint}</span>
    </header>
    <div className="Seeting-cardBody">{children}</div>
  </section>
)

const SeetingSwitch = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`Seeting-switch ${checked ? 'is-on' : ''}`}
    onClick={() => onChange(!checked)}
  >
    <i className="Seeting-switchKnob" />
  </button>
)

const SeetingField = ({ label, required, error, htmlFor, children, className = '' }) => (
  <div className={`Seeting-field ${className}`}>
    <label className="Seeting-label" htmlFor={htmlFor}>
      {label}
      {required && <span className="Seeting-req"> *</span>}
    </label>
    {children}
    {error && <p className="Seeting-error">{error}</p>}
  </div>
)

const SeetingPasswordInput = ({ id, value, onChange, placeholder, invalid, autoComplete }) => {
  const [show, setShow] = useState(false)
  return (
    <div className={`Seeting-inputWrap ${invalid ? 'is-invalid' : ''}`}>
      <span className="Seeting-inputIcon is-pink">
        <SeetingIcon name="lock" size={16} />
      </span>
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      <button type="button" className="Seeting-eye" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
        <SeetingIcon name={show ? 'eyeOff' : 'eye'} size={16} />
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
const Seeting = () => {
  const [saved, setSaved] = useState(loadSettings)
  const [form, setForm] = useState(saved)
  const [errors, setErrors] = useState({})
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState({})
  const [toasts, setToasts] = useState([])
  const fileRef = useRef(null)

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved])
  const theme = THEMES.find((t) => t.key === form.theme) || THEMES[0]

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  /* warn before leaving with unsaved changes */
  useEffect(() => {
    if (!dirty) return undefined
    const onBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const setNotify = (key, value) => setForm((f) => ({ ...f, notify: { ...f.notify, [key]: value } }))

  /* logo */
  const onLogoPick = (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      toast('Please choose a JPG or PNG image', 'danger')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      toast('Logo must be 2MB or smaller', 'danger')
      return
    }
    const reader = new FileReader()
    reader.onload = () => set('logo', String(reader.result))
    reader.onerror = () => toast('Could not read that image', 'danger')
    reader.readAsDataURL(file)
  }

  /* save / discard */
  const saveAll = () => {
    const er = validateStore(form)
    setErrors(er)
    if (Object.keys(er).length) {
      toast('Please fix the highlighted fields', 'danger')
      return
    }
    const clean = { ...form, storeName: form.storeName.trim(), tagline: form.tagline.trim(), email: form.email.trim() }
    // TODO: send `clean` to your API here
    const stored = persistSettings(clean)
    setSaved(clean)
    setForm(clean)
    toast(stored ? 'Settings saved' : 'Settings saved for this session only', stored ? 'success' : 'info')
  }

  const discard = () => {
    setForm(saved)
    setErrors({})
    toast('Changes discarded', 'info')
  }

  /* password */
  const setPass = (key, value) => {
    setPw((p) => ({ ...p, [key]: value }))
    setPwErrors((e) => ({ ...e, [key]: undefined }))
  }

  const changePassword = (e) => {
    e.preventDefault()
    const er = {}
    if (!pw.current) er.current = 'Enter your current password.'
    if (pw.next.length < 8 || !/[A-Za-z]/.test(pw.next) || !/\d/.test(pw.next)) er.next = 'Use 8+ characters with a letter and a number.'
    else if (pw.next === pw.current) er.next = 'New password must be different.'
    if (!pw.confirm) er.confirm = 'Confirm your new password.'
    else if (pw.confirm !== pw.next) er.confirm = 'Passwords do not match.'
    setPwErrors(er)
    if (Object.keys(er).length) return
    // TODO: call your change-password API here
    setPw({ current: '', next: '', confirm: '' })
    toast('Password changed successfully')
  }

  return (
    <section className="Seeting" style={theme.vars}>
      {/* Header */}
      <header className="Seeting-header">
        <SeetingLotus className="Seeting-lotus is-center" />
        <SeetingLotus className="Seeting-lotus is-right" />
        <div className="Seeting-brand">
          <SeetingBadge />
          <div>
            <h1 className="Seeting-title">Settings</h1>
            <p className="Seeting-subtitle">Configure your store settings and preferences.</p>
          </div>
        </div>
        {dirty && (
          <span className="Seeting-unsaved" role="status">
            <i /> Unsaved changes
          </span>
        )}
      </header>

      <div className="Seeting-grid is-top">
        {/* Store information */}
        <SeetingCard icon="store" title="Store Information" hint="Update your store details" tone="purple">
          <div className="Seeting-store">
            <div className="Seeting-logoCol">
              <div className="Seeting-logoBox">
                {form.logo ? <img src={form.logo} alt="Store logo" /> : <SeetingDefaultLogo />}
              </div>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="Seeting-fileInput" onChange={onLogoPick} />
              <button type="button" className="Seeting-btn is-purple is-block" onClick={() => fileRef.current && fileRef.current.click()}>
                <SeetingIcon name="upload" size={16} />
                Change Logo
              </button>
              {form.logo ? (
                <button type="button" className="Seeting-linkBtn" onClick={() => set('logo', '')}>
                  <SeetingIcon name="trash" size={14} />
                  Remove logo
                </button>
              ) : (
                <p className="Seeting-fileHint">JPG, PNG (Max 2MB)</p>
              )}
            </div>

            <div className="Seeting-storeFields">
              <SeetingField label="Store Name" required error={errors.storeName} htmlFor="Seeting-name">
                <input
                  id="Seeting-name"
                  className={`Seeting-input ${errors.storeName ? 'is-invalid' : ''}`}
                  value={form.storeName}
                  onChange={(e) => set('storeName', e.target.value)}
                  maxLength={60}
                />
              </SeetingField>

              <SeetingField label="Tagline" htmlFor="Seeting-tagline">
                <input id="Seeting-tagline" className="Seeting-input" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={80} />
              </SeetingField>

              <div className="Seeting-row2">
                <SeetingField label="Email Address" required error={errors.email} htmlFor="Seeting-email">
                  <div className={`Seeting-inputWrap ${errors.email ? 'is-invalid' : ''}`}>
                    <span className="Seeting-inputIcon is-gold">
                      <SeetingIcon name="mail" size={16} />
                    </span>
                    <input id="Seeting-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
                  </div>
                </SeetingField>

                <SeetingField label="Phone Number" required error={errors.phone} htmlFor="Seeting-phone">
                  <div className={`Seeting-inputWrap ${errors.phone ? 'is-invalid' : ''}`}>
                    <span className="Seeting-inputIcon is-gold">
                      <SeetingIcon name="phone" size={16} />
                    </span>
                    <span className="Seeting-prefix">+91</span>
                    <input
                      id="Seeting-phone"
                      type="tel"
                      inputMode="numeric"
                      value={formatPhone(form.phone)}
                      onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                      autoComplete="tel-national"
                    />
                  </div>
                </SeetingField>
              </div>
            </div>
          </div>
        </SeetingCard>

        {/* Appearance */}
        <SeetingCard icon="palette" title="Appearance" hint="Customize your panel look" tone="purple">
          <div className="Seeting-appearance">
            <div className="Seeting-block">
              <p className="Seeting-label">Theme Colour</p>
              <div className="Seeting-swatches" role="radiogroup" aria-label="Theme colour">
                {THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="radio"
                    aria-checked={form.theme === t.key}
                    aria-label={t.label}
                    title={t.label}
                    className={`Seeting-swatch ${form.theme === t.key ? 'is-on' : ''}`}
                    onClick={() => set('theme', t.key)}
                  >
                    <i style={{ background: t.swatch }}>{form.theme === t.key && <SeetingIcon name="check" size={16} />}</i>
                  </button>
                ))}
              </div>
            </div>

            <div className="Seeting-block">
              <p className="Seeting-label">Sidebar Style</p>
              <div className="Seeting-sidebars" role="radiogroup" aria-label="Sidebar style">
                {[
                  { key: 'default', label: 'Default' },
                  { key: 'compact', label: 'Compact' },
                ].map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    role="radio"
                    aria-checked={form.sidebar === s.key}
                    className={`Seeting-sidebarCard ${form.sidebar === s.key ? 'is-on' : ''}`}
                    onClick={() => set('sidebar', s.key)}
                  >
                    {form.sidebar === s.key && (
                      <span className="Seeting-tick">
                        <SeetingIcon name="check" size={12} />
                      </span>
                    )}
                    <span className={`Seeting-sidebarPreview is-${s.key}`}>
                      <i />
                      <b />
                    </span>
                    <span className="Seeting-sidebarName">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="Seeting-block">
              <p className="Seeting-label">Logo Position</p>
              <div className="Seeting-radios" role="radiogroup" aria-label="Logo position">
                {[
                  { key: 'left', label: 'Left' },
                  { key: 'center', label: 'Center' },
                ].map((o) => (
                  <label key={o.key} className="Seeting-radio">
                    <input type="radio" name="Seeting-logoPos" checked={form.logoPosition === o.key} onChange={() => set('logoPosition', o.key)} />
                    <span className="Seeting-radioDot" />
                    {o.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="Seeting-block">
              <label className="Seeting-label" htmlFor="Seeting-lang">Language</label>
              <div className="Seeting-select is-icon">
                <SeetingIcon name="globe" size={16} />
                <select id="Seeting-lang" value={form.language} onChange={(e) => set('language', e.target.value)}>
                  {LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>{l.label}</option>
                  ))}
                </select>
                <SeetingIcon name="chevron" size={16} />
              </div>
            </div>
          </div>
        </SeetingCard>
      </div>

      <div className="Seeting-grid is-bottom">
        {/* Notifications */}
        <SeetingCard icon="bell" title="Notifications" hint="Manage notifications">
          <ul className="Seeting-list">
            {NOTIFICATIONS.map((n) => (
              <li key={n.key} className="Seeting-listRow">
                <SeetingSwitch checked={form.notify[n.key]} onChange={(v) => setNotify(n.key, v)} label={n.label} />
                <span className="Seeting-listText">{n.label}</span>
              </li>
            ))}
          </ul>
        </SeetingCard>

        {/* Security */}
        <SeetingCard icon="shield" title="Security" hint="Keep your account secure">
          <form className="Seeting-pwForm" onSubmit={changePassword} noValidate>
            <SeetingField label="Current Password" required error={pwErrors.current} htmlFor="Seeting-pw-current">
              <SeetingPasswordInput id="Seeting-pw-current" value={pw.current} onChange={(v) => setPass('current', v)} placeholder="Enter current password" invalid={Boolean(pwErrors.current)} autoComplete="current-password" />
            </SeetingField>
            <SeetingField label="New Password" required error={pwErrors.next} htmlFor="Seeting-pw-new">
              <SeetingPasswordInput id="Seeting-pw-new" value={pw.next} onChange={(v) => setPass('next', v)} placeholder="Enter new password" invalid={Boolean(pwErrors.next)} autoComplete="new-password" />
            </SeetingField>
            <SeetingField label="Confirm Password" required error={pwErrors.confirm} htmlFor="Seeting-pw-confirm">
              <SeetingPasswordInput id="Seeting-pw-confirm" value={pw.confirm} onChange={(v) => setPass('confirm', v)} placeholder="Confirm new password" invalid={Boolean(pwErrors.confirm)} autoComplete="new-password" />
            </SeetingField>
            <div className="Seeting-pwAction">
              <button type="submit" className="Seeting-btn is-purple">
                <SeetingIcon name="lock" size={16} />
                Change Password
              </button>
            </div>
          </form>
        </SeetingCard>

        {/* System options */}
        <SeetingCard icon="gear" title="System Options" hint="Manage system settings">
          <ul className="Seeting-list is-system">
            <li className="Seeting-listRow">
              <span className="Seeting-sysIcon"><SeetingIcon name="wrench" size={18} /></span>
              <span className="Seeting-listText">
                <strong>Enable Maintenance Mode</strong>
                <small>Temporarily disable access</small>
              </span>
              <SeetingSwitch checked={form.maintenance} onChange={(v) => set('maintenance', v)} label="Maintenance mode" />
            </li>
            <li className="Seeting-listRow">
              <span className="Seeting-sysIcon"><SeetingIcon name="shield" size={18} /></span>
              <span className="Seeting-listText">
                <strong>Enable Two-Factor Auth</strong>
                <small>Add extra security layer</small>
              </span>
              <SeetingSwitch checked={form.twoFactor} onChange={(v) => set('twoFactor', v)} label="Two-factor authentication" />
            </li>
            <li className="Seeting-listRow">
              <span className="Seeting-sysIcon"><SeetingIcon name="database" size={18} /></span>
              <span className="Seeting-listText">
                <strong>Auto Backup</strong>
                <small>Backup data automatically</small>
              </span>
              <div className="Seeting-select is-mini">
                <select value={form.backup} onChange={(e) => set('backup', e.target.value)} aria-label="Auto backup frequency">
                  {BACKUPS.map((b) => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
                <SeetingIcon name="chevron" size={15} />
              </div>
            </li>
          </ul>
        </SeetingCard>
      </div>

      {/* Save bar */}
      <div className="Seeting-saveBar">
        {dirty && (
          <button type="button" className="Seeting-btn is-outline" onClick={discard}>
            <SeetingIcon name="reset" size={16} />
            Discard
          </button>
        )}
        <button type="button" className="Seeting-btn is-dark" onClick={saveAll} disabled={!dirty}>
          <SeetingIcon name="save" size={16} />
          Save Changes
        </button>
      </div>

      {/* Toasts */}
      <div className="Seeting-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`Seeting-toast is-${t.type}`}>
            <SeetingIcon name={t.type === 'danger' ? 'info' : t.type === 'info' ? 'info' : 'check'} size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Seeting