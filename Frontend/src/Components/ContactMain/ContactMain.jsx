import { useState } from 'react'
import './ContactMain.css'
import contactImg from '../../assets/contact.png'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

/* ---- Google Map settings: change the address here ---- */
const MAP_QUERY = 'Bhubaneswar, Odisha 751010, India'
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=14&output=embed`
const MAP_LINK = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`

/* ---------- Small inline SVG icons (no extra packages needed) ---------- */
const Icon = ({ children, size = 20, fill = 'none', ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
)

const PhoneIcon = (p) => (
  <Icon {...p}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </Icon>
)
const MailIcon = (p) => (
  <Icon {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-10 6L2 7" />
  </Icon>
)
const PinIcon = (p) => (
  <Icon {...p}>
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
    <circle cx="12" cy="10" r="3" />
  </Icon>
)
const ClockIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </Icon>
)
const SendIcon = (p) => (
  <Icon {...p}>
    <path d="M22 2 11 13" />
    <path d="M22 2 15 22l-4-9-9-4 20-7z" />
  </Icon>
)
const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
)
const TagIcon = (p) => (
  <Icon {...p}>
    <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" />
    <circle cx="7" cy="7" r="1.2" />
  </Icon>
)
const MessageIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z" />
  </Icon>
)
const ShieldIcon = (p) => (
  <Icon {...p}>
    <path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
)
const TruckIcon = (p) => (
  <Icon {...p}>
    <path d="M1 4h13v12H1zM14 8h4l4 4v4h-8z" />
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="18" r="2" />
  </Icon>
)
const HeadsetIcon = (p) => (
  <Icon {...p}>
    <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
    <rect x="2" y="14" width="4" height="6" rx="1.5" />
    <rect x="18" y="14" width="4" height="6" rx="1.5" />
    <path d="M20 20c0 1.5-2 2-5 2" />
  </Icon>
)
const ThumbIcon = (p) => (
  <Icon fill="currentColor" {...p}>
    <path d="M7 10v11H3V10h4zM7 10l4-8c1.7 0 3 1.3 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7" />
  </Icon>
)

/* Lotus (gold) used in headings and footer */
const Lotus = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 48 32" aria-hidden="true" className="ContactMain__lotus">
    <defs>
      <linearGradient id="ContactMainGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6d77a" />
        <stop offset="1" stopColor="#b8871f" />
      </linearGradient>
    </defs>
    <g fill="url(#ContactMainGold)">
      <path d="M24 2c4 5 6 10 0 22-6-12-4-17 0-22z" />
      <path d="M13 8c5 2 9 7 11 16C14 22 9 16 13 8z" />
      <path d="M35 8c-5 2-9 7-11 16 10-2 15-8 11-16z" />
      <path d="M3 14c6 0 12 4 21 10C12 28 4 24 3 14z" />
      <path d="M45 14c-6 0-12 4-21 10 12 4 20 0 21-10z" />
    </g>
  </svg>
)

/* Plumeria flower illustration */
const Flower = ({ className = '' }) => (
  <svg viewBox="-50 -50 100 100" className={`ContactMain__flower ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="ContactMainPetal" cx="50%" cy="80%" r="80%">
        <stop offset="0" stopColor="#ffe9a8" />
        <stop offset="0.35" stopColor="#ffffff" />
        <stop offset="1" stopColor="#f3e8f7" />
      </radialGradient>
    </defs>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse
        key={a}
        cx="0"
        cy="-22"
        rx="15"
        ry="26"
        transform={`rotate(${a})`}
        fill="url(#ContactMainPetal)"
        stroke="#e4d3ec"
        strokeWidth="0.8"
      />
    ))}
    <circle r="7" fill="#f7c948" />
    <circle r="3.5" fill="#e8a317" />
  </svg>
)

/* ---------- Social icons ---------- */
const socials = [
  {
    name: 'Facebook',
    href: '#',
    className: 'ContactMain__social--facebook',
    path: 'M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z',
  },
  {
    name: 'YouTube',
    href: '#',
    className: 'ContactMain__social--youtube',
    path: 'M10 8.5v7l6-3.5-6-3.5z',
  },
  {
    name: 'Instagram',
    href: '#',
    className: 'ContactMain__social--instagram',
    path: '',
  },
  {
    name: 'LinkedIn',
    href: '#',
    className: 'ContactMain__social--linkedin',
    path: 'M6.5 9h3v9h-3V9zm1.5-4.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM11 9h2.9v1.3c.5-.9 1.6-1.5 3-1.5 2.7 0 3.1 1.8 3.1 4V18h-3v-4.6c0-1.1 0-2.4-1.5-2.4S14 12.2 14 13.3V18h-3V9z',
  },
  {
    name: 'X',
    href: '#',
    className: 'ContactMain__social--x',
    path: 'M5 5h3.500l3.700 5L16.500 5H19l-5.700 6.500L19.500 19H16l-4.100-5.500L7.200 19H4.700l6.100-7L5 5z',
  },
  {
    name: 'Pinterest',
    href: '#',
    className: 'ContactMain__social--pinterest',
    path: 'M11 7h2.4a3.2 3.2 0 0 1 0 6.4H11.6L10.6 19',
  },
]

const SocialIcon = ({ item }) => (
  <a
    href={item.href}
    className={`ContactMain__social ${item.className}`}
    aria-label={item.name}
    target="_blank"
    rel="noreferrer"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      {item.name === 'Instagram' ? (
        <g fill="none" stroke="#fff" strokeWidth="2">
          <rect x="4" y="4" width="16" height="16" rx="5" />
          <circle cx="12" cy="12" r="3.6" />
          <circle cx="17" cy="7" r="0.8" fill="#fff" stroke="none" />
        </g>
      ) : item.name === 'Pinterest' ? (
        <path d={item.path} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={item.path} fill="#fff" />
      )}
    </svg>
  </a>
)

/* ---------- Main component ---------- */
const initialForm = { name: '', email: '', subject: '', message: '' }

const ContactMain = ({ onSubmit }) => {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ type: '', text: '' })
  const [sending, setSending] = useState(false)

  const validate = (values) => {
    const next = {}
    if (!values.name.trim()) next.name = 'Please enter your name'
    if (!values.email.trim()) next.email = 'Please enter your email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email'
    if (!values.subject.trim()) next.subject = 'Please enter a subject'
    if (!values.message.trim()) next.message = 'Please write your message'
    return next
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    if (status.text) setStatus({ type: '', text: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    try {
      setSending(true)
      if (onSubmit) {
        await onSubmit(form)
        setStatus({ type: 'success', text: 'Thank you! Your message has been sent.' })
      } else {
        const res = await fetch(`${API_URL}/enquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            subject: form.subject.trim(),
            message: form.message.trim(),
          }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Something went wrong. Please try again.')
        }
        setStatus({
          type: 'success',
          text: data.message || 'Thank you! Your message has been sent.',
        })
      }
      setForm(initialForm)
    } catch (err) {
      setStatus({
        type: 'error',
        text: err?.message || 'Something went wrong. Please try again.',
      })
    } finally {
      setSending(false)
    }
  }

  const infoCards = [
    {
      icon: <PhoneIcon />,
      title: 'Phone Number',
      lines: ['+91 98765 43210', '+91 87654 32109'],
      hrefs: ['tel:+919876543210', 'tel:+918765432109'],
    },
    {
      icon: <MailIcon />,
      title: 'Email Address',
      lines: ['info@devguruagarbatti.com', 'support@devguruagarbatti.com'],
      hrefs: ['mailto:info@devguruagarbatti.com', 'mailto:support@devguruagarbatti.com'],
    },
    {
      icon: <PinIcon />,
      title: 'Our Address',
      lines: ['Plot No. 123, Devguru Nagar,', 'Bhubaneswar, Odisha - 751010'],
    },
    {
      icon: <ClockIcon />,
      title: 'Working Hours',
      lines: ['Mon – Sat: 9:00 AM – 7:00 PM', 'Sunday: Closed'],
    },
  ]

  const features = [
    { icon: <ShieldIcon size={30} />, title: 'Pure & Premium Quality', text: 'Long Lasting Fragrance' },
    { icon: <TruckIcon size={32} />, title: 'Free Shipping', text: 'On orders above ₹499' },
    { icon: <HeadsetIcon size={30} />, title: '24/7 Support', text: 'We are here to help' },
    { icon: <ThumbIcon size={30} />, title: 'Trusted by Millions', text: 'Spreading Positivity' },
  ]

  return (
    <section className="ContactMain">
      <div className="ContactMain__card">
        <div className="ContactMain__top">
          {/* ---------- Left: contact information ---------- */}
          <div className="ContactMain__info">
            <h2 className="ContactMain__ribbon">
              <Lotus size={28} />
              Our Contact Information
            </h2>

            <div className="ContactMain__infoGrid">
              {infoCards.map((card) => (
                <div className="ContactMain__infoCard" key={card.title}>
                  <span className="ContactMain__infoIcon">{card.icon}</span>
                  <div className="ContactMain__infoText">
                    <h3 className="ContactMain__infoTitle">{card.title}</h3>
                    {card.lines.map((line, i) =>
                      card.hrefs ? (
                        <a key={line} href={card.hrefs[i]} className="ContactMain__infoLine">
                          {line}
                        </a>
                      ) : (
                        <p key={line} className="ContactMain__infoLine">
                          {line}
                        </p>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="ContactMain__follow">
              <h2 className="ContactMain__ribbon ContactMain__ribbon--small">
                <Lotus size={24} />
                Follow Us
              </h2>
              <div className="ContactMain__followRow">
                <div className="ContactMain__socials">
                  {socials.map((item) => (
                    <SocialIcon item={item} key={item.name} />
                  ))}
                </div>
                <p className="ContactMain__stay">
                  Stay Connected
                  <br />
                  with Devguru Agarbatti
                </p>
              </div>
            </div>
          </div>

          {/* ---------- Middle: form ---------- */}
          <div className="ContactMain__formWrap">
            <h2 className="ContactMain__formHead">
              <SendIcon size={20} />
              Send Us a Message
            </h2>

            <form className="ContactMain__form" onSubmit={handleSubmit} noValidate>
              <div className="ContactMain__row">
                <div className="ContactMain__field">
                  <label className={`ContactMain__input ${errors.name ? 'is-error' : ''}`}>
                    <UserIcon size={18} />
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your Name *"
                      autoComplete="name"
                    />
                  </label>
                  {errors.name && <span className="ContactMain__error">{errors.name}</span>}
                </div>

                <div className="ContactMain__field">
                  <label className={`ContactMain__input ${errors.email ? 'is-error' : ''}`}>
                    <MailIcon size={18} />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Your Email *"
                      autoComplete="email"
                    />
                  </label>
                  {errors.email && <span className="ContactMain__error">{errors.email}</span>}
                </div>
              </div>

              <div className="ContactMain__field">
                <label className={`ContactMain__input ${errors.subject ? 'is-error' : ''}`}>
                  <TagIcon size={18} />
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Subject *"
                  />
                </label>
                {errors.subject && <span className="ContactMain__error">{errors.subject}</span>}
              </div>

              <div className="ContactMain__field">
                <label className={`ContactMain__input ContactMain__input--area ${errors.message ? 'is-error' : ''}`}>
                  <MessageIcon size={18} />
                  <textarea
                    name="message"
                    rows="4"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Your Message *"
                  />
                </label>
                {errors.message && <span className="ContactMain__error">{errors.message}</span>}
              </div>

              {status.text && (
                <p className={`ContactMain__status ContactMain__status--${status.type}`} role="status">
                  {status.text}
                </p>
              )}

              <button type="submit" className="ContactMain__submit" disabled={sending}>
                <SendIcon size={17} />
                {sending ? 'Sending...' : 'Send Message'}
                {!sending && <span aria-hidden="true">→</span>}
              </button>
            </form>
          </div>

          {/* ---------- Right: hero art ---------- */}
          <div className="ContactMain__hero">
            <img src={contactImg} alt="Devguru Agarbatti incense and fragrance" className="ContactMain__heroImage" />
          </div>
        </div>

        {/* ---------- Features strip ---------- */}
        <div className="ContactMain__features">
          {features.map((f) => (
            <div className="ContactMain__feature" key={f.title}>
              <span className="ContactMain__featureIcon">{f.icon}</span>
              <div>
                <h4 className="ContactMain__featureTitle">{f.title}</h4>
                <p className="ContactMain__featureText">{f.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- Google Map ---------- */}
        <div className="ContactMain__mapSection">
          <h2 className="ContactMain__ribbon">
            <Lotus size={28} />
            Find Us on Map
          </h2>

          <div className="ContactMain__mapBox">
            <iframe
              className="ContactMain__mapFrame"
              title="Devguru Agarbatti location on Google Maps"
              src={MAP_EMBED}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />

            <div className="ContactMain__mapCard">
              <span className="ContactMain__infoIcon">
                <PinIcon />
              </span>
              <div className="ContactMain__mapText">
                <h3 className="ContactMain__infoTitle">Devguru Agarbatti</h3>
                <p className="ContactMain__infoLine">Plot No. 123, Devguru Nagar, Bhubaneswar, Odisha - 751010</p>
              </div>
              <a className="ContactMain__mapBtn" href={MAP_LINK} target="_blank" rel="noreferrer">
                Get Directions <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* ---------- Footer banner ---------- */}
        <footer className="ContactMain__footer">
          <Flower className="ContactMain__flower--left" />
          <Flower className="ContactMain__flower--right" />
          <div className="ContactMain__brand">
            <span className="ContactMain__brandLine" />
            <Lotus size={32} />
            <h3 className="ContactMain__brandName">Devguru Agarbatti</h3>
            <Lotus size={32} />
            <span className="ContactMain__brandLine" />
          </div>
          <p className="ContactMain__tagline">Fragrance for a Better Life</p>
        </footer>
      </div>
    </section>
  )
}

export default ContactMain