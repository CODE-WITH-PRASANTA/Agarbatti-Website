import React, { useEffect, useRef } from 'react'
import './AboutTwo.css'
import historyImg from '../../assets/about-2.png'

/* ---------- Inline SVG icons (no extra packages needed) ---------- */
const Lotus = ({ size = 26, color }) => (
  <svg width={size} height={size * 0.68} viewBox="0 0 48 32" aria-hidden="true" className="AboutTwo__lotus">
    <defs>
      <linearGradient id="AboutTwoGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6d77a" />
        <stop offset="1" stopColor="#c9962e" />
      </linearGradient>
    </defs>
    <g fill={color || 'url(#AboutTwoGold)'}>
      <path d="M24 2c4 5 6 10 0 22-6-12-4-17 0-22z" />
      <path d="M13 8c5 2 9 7 11 16C14 22 9 16 13 8z" />
      <path d="M35 8c-5 2-9 7-11 16 10-2 15-8 11-16z" />
      <path d="M3 14c6 0 12 4 21 10C12 28 4 24 3 14z" />
      <path d="M45 14c-6 0-12 4-21 10 12 4 20 0 21-10z" />
    </g>
  </svg>
)

const SproutIcon = () => (
  <svg width="30" height="30" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 42V24" />
    <path d="M24 26C14 26 9 20 9 11c9 0 15 5 15 15z" fill="#fff" fillOpacity=".25" />
    <path d="M24 22c0-8 5-13 14-13 0 9-5 14-14 14z" fill="#fff" fillOpacity=".25" />
    <path d="M14 42h20" />
  </svg>
)

const PeopleIcon = () => (
  <svg width="32" height="30" viewBox="0 0 48 44" aria-hidden="true" fill="#fff">
    <circle cx="24" cy="12" r="6.5" />
    <path d="M12 36c0-7 5-12 12-12s12 5 12 12v2H12v-2z" />
    <circle cx="9" cy="17" r="4.5" opacity=".8" />
    <path d="M0 35c0-5 3-9 9-9 2 0 3.5.5 4.5 1.2-2 2.5-3 5-3.2 8H0v-.2z" opacity=".8" />
    <circle cx="39" cy="17" r="4.5" opacity=".8" />
    <path d="M48 35c0-5-3-9-9-9-2 0-3.5.5-4.5 1.2 2 2.5 3 5 3.2 8H48v-.2z" opacity=".8" />
  </svg>
)

const GrowthIcon = () => (
  <svg width="32" height="30" viewBox="0 0 48 44" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="28" width="7" height="12" fill="#fff" stroke="none" />
    <rect x="17" y="21" width="7" height="19" fill="#fff" stroke="none" />
    <rect x="29" y="14" width="7" height="26" fill="#fff" stroke="none" />
    <path d="M5 18 17 9l8 5 15-11" />
    <path d="M32 3h8v8" />
  </svg>
)

const TrophyIcon = () => (
  <svg width="30" height="32" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 6h20v12a10 10 0 0 1-20 0V6z" fill="#fff" fillOpacity=".25" />
    <path d="M14 10H6c0 8 3 12 9 13M34 10h8c0 8-3 12-9 13" />
    <path d="M24 28v8" />
    <path d="M16 42h16M18 36h12v6H18z" fill="#fff" fillOpacity=".25" />
  </svg>
)

/* Purple decorative leaf around the image */
const Leaf = ({ className = '' }) => (
  <svg viewBox="0 0 60 40" className={`AboutTwo__leaf ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="AboutTwoLeaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b57fd6" />
        <stop offset="1" stopColor="#6a1f84" />
      </linearGradient>
    </defs>
    <path d="M2 20C10 4 34 0 58 12 50 32 26 40 2 20z" fill="url(#AboutTwoLeaf)" />
    <path d="M6 20C22 17 38 15 54 13" stroke="#f1dcff" strokeWidth="1" fill="none" opacity=".7" />
  </svg>
)

/* ---------- Data ---------- */
const timeline = [
  {
    icon: <SproutIcon />,
    title: 'Our Humble Beginning',
    text: 'Devguru Agarbatti was born from a simple belief – that fragrance has the power to bring peace, positivity and happiness into life.',
  },
  {
    icon: <PeopleIcon />,
    title: 'Growing with Devotion',
    text: 'With the blessings of our customers and the strength of tradition, we started crafting premium quality agarbatti using natural ingredients.',
  },
  {
    icon: <GrowthIcon />,
    title: 'Expanding Our Reach',
    text: 'Today, Devguru Agarbatti is a trusted name across India, known for its long-lasting fragrance, purity and spiritual essence.',
  },
  {
    icon: <TrophyIcon />,
    title: 'Our Vision for Tomorrow',
    text: 'We continue to grow, bringing divine fragrance to every home, spreading positivity and making life more peaceful.',
  },
]

/* ---------- Component ---------- */
const AboutTwo = () => {
  const rootRef = useRef(null)

  /* Smooth reveal-on-scroll animation */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const items = root.querySelectorAll('.AboutTwo__reveal')
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    root.classList.add('AboutTwo--ready')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    items.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return (
    <section className="AboutTwo" ref={rootRef} aria-labelledby="AboutTwoHeading">
      <div className="AboutTwo__card">

        {/* ---------- Heading ---------- */}
        <header className="AboutTwo__header AboutTwo__reveal">
          <span className="AboutTwo__eyebrow">Devguru Agarbatti</span>
          <h2 className="AboutTwo__title" id="AboutTwoHeading">
            Our <span className="AboutTwo__titleAccent">History</span>
          </h2>
          <div className="AboutTwo__divider" aria-hidden="true">
            <span className="AboutTwo__dividerLine" />
            <Lotus size={28} />
            <span className="AboutTwo__dividerLine" />
          </div>
          <p className="AboutTwo__intro">
            A story of faith, fragrance and family – how one simple belief grew into a name that fills homes with
            peace and positivity.
          </p>
        </header>

        {/* ---------- Body ---------- */}
        <div className="AboutTwo__body">
          {/* Timeline */}
          <ol className="AboutTwo__timeline">
            {timeline.map((item, i) => (
              <li
                className="AboutTwo__item AboutTwo__reveal AboutTwo__reveal--left"
                style={{ '--d': `${i * 120}ms` }}
                key={item.title}
              >
                <span className="AboutTwo__icon">
                  {item.icon}
                  <span className="AboutTwo__step">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <div className="AboutTwo__content">
                  <h3 className="AboutTwo__itemTitle">{item.title}</h3>
                  <p className="AboutTwo__itemText">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Image */}
          <div className="AboutTwo__imageWrap AboutTwo__reveal AboutTwo__reveal--right" style={{ '--d': '200ms' }}>
            <Leaf className="AboutTwo__leaf--top" />
            <Leaf className="AboutTwo__leaf--bottom" />
            <div className="AboutTwo__imageRing" aria-hidden="true" />
            <div className="AboutTwo__imageFrame">
              <div className="AboutTwo__imageInner">
                <img src={historyImg} alt="Lord Ganesha with incense – Devguru Agarbatti" className="AboutTwo__image" />
              </div>
              <span className="AboutTwo__dot AboutTwo__dot--left" aria-hidden="true" />
              <span className="AboutTwo__dot AboutTwo__dot--right" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* ---------- Closing quote ---------- */}
        <div className="AboutTwo__quote AboutTwo__reveal" style={{ '--d': '120ms' }}>
          <Lotus size={34} color="#7a2a96" />
          <p className="AboutTwo__quoteText">
            From a small belief to a trusted brand – our journey is all about spreading positivity.
          </p>
        </div>

      </div>
    </section>
  )
}

export default AboutTwo