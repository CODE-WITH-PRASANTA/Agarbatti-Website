import React, { useEffect, useRef } from 'react'
import './AboutMain.css'
import aboutImg from '../../assets/about.png'

/* ---------- Inline SVG icons (no extra packages needed) ---------- */
const Lotus = ({ size = 26 }) => (
  <svg width={size} height={size * 0.68} viewBox="0 0 48 32" aria-hidden="true" className="AboutMain__lotus">
    <defs>
      <linearGradient id="AboutMainGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6d77a" />
        <stop offset="1" stopColor="#c9962e" />
      </linearGradient>
    </defs>
    <g fill="url(#AboutMainGold)">
      <path d="M24 2c4 5 6 10 0 22-6-12-4-17 0-22z" />
      <path d="M13 8c5 2 9 7 11 16C14 22 9 16 13 8z" />
      <path d="M35 8c-5 2-9 7-11 16 10-2 15-8 11-16z" />
      <path d="M3 14c6 0 12 4 21 10C12 28 4 24 3 14z" />
      <path d="M45 14c-6 0-12 4-21 10 12 4 20 0 21-10z" />
    </g>
  </svg>
)

const LeafIcon = () => (
  <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 44V26" stroke="#2f7d3b" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M24 28C12 28 6 20 6 10c11 0 18 6 18 18z" fill="#3f9a4a" />
    <path d="M24 24C24 12 31 6 42 6c0 11-7 18-18 18z" fill="#2f7d3b" />
    <path d="M10 14c6 2 11 7 14 14" stroke="#bfe6c4" strokeWidth="1.2" fill="none" />
  </svg>
)

const DiyaIcon = () => (
  <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M24 3c4 5 5 9 0 14-5-5-4-9 0-14z" fill="#e8a317" />
    <path d="M24 9c2 2.5 2 4.5 0 7-2-2.5-2-4.5 0-7z" fill="#fff3c4" />
    <path d="M10 22c8 0 18 0 28 0 0 8-6 14-14 14S10 30 10 22z" fill="#c9962e" />
    <path d="M14 22h20" stroke="#f6d77a" strokeWidth="2" />
    <path d="M20 36h8l2 6H18z" fill="#a8741a" />
    <path d="M13 42h22" stroke="#c9962e" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
)

const ShieldIcon = () => (
  <svg width="38" height="40" viewBox="0 0 48 48" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 4 8 10v12c0 10 6.5 18 16 22 9.5-4 16-12 16-22V10L24 4z" fill="#5b1a76" />
    <path d="m16 24 6 6 11-12" stroke="#fff" strokeWidth="3.2" />
  </svg>
)

const LotusBigIcon = () => (
  <svg width="46" height="38" viewBox="0 0 48 32" aria-hidden="true">
    <defs>
      <linearGradient id="AboutMainOrange" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffb347" />
        <stop offset="1" stopColor="#e8801a" />
      </linearGradient>
    </defs>
    <g fill="url(#AboutMainOrange)">
      <path d="M24 1c4 5 6 10 0 22-6-12-4-17 0-22z" />
      <path d="M13 7c5 2 9 7 11 16C14 21 9 15 13 7z" />
      <path d="M35 7c-5 2-9 7-11 16 10-2 15-8 11-16z" />
      <path d="M3 13c6 0 12 4 21 10C12 27 4 23 3 13z" />
      <path d="M45 13c-6 0-12 4-21 10 12 4 20 0 21-10z" />
    </g>
  </svg>
)

const HandsIcon = () => (
  <svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">
    <path d="M24 3c4 6 5 12 4 19l-4 12-4-12c-1-7 0-13 4-19z" />
    <path d="M14 14c4 3 6 8 6 15l-1 8c-5-2-9-6-10-12-1-4 0-8 5-11z" opacity=".85" />
    <path d="M34 14c-4 3-6 8-6 15l1 8c5-2 9-6 10-12 1-4 0-8-5-11z" opacity=".85" />
    <path d="M18 40h12l-2 5H20z" />
  </svg>
)

const HeartIcon = () => (
  <svg width="38" height="34" viewBox="0 0 48 44" aria-hidden="true">
    <defs>
      <linearGradient id="AboutMainHeart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8a2fb0" />
        <stop offset="1" stopColor="#3f1a9a" />
      </linearGradient>
    </defs>
    <path d="M24 42C8 30 2 21 2 13 2 7 7 2 13 2c4.5 0 8.5 2.5 11 6.5C26.5 4.5 30.5 2 35 2c6 0 11 5 11 11 0 8-6 17-22 29z" fill="url(#AboutMainHeart)" />
  </svg>
)

const AwardIcon = () => (
  <svg width="34" height="38" viewBox="0 0 48 52" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="24" cy="20" r="15" />
    <circle cx="24" cy="20" r="9" />
    <path d="m19 20 4 4 7-8" />
    <path d="M14 32 10 48l14-6 14 6-4-16" />
  </svg>
)

const SmileIcon = () => (
  <svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
    <circle cx="24" cy="24" r="19" />
    <circle cx="17" cy="19" r="1.8" fill="currentColor" stroke="none" />
    <circle cx="31" cy="19" r="1.8" fill="currentColor" stroke="none" />
    <path d="M14 28c2.5 6 17.5 6 20 0" />
  </svg>
)

/* ---------- Data ---------- */
const reasons = [
  { icon: <LeafIcon />, title: '100% Natural', text: 'Ingredients' },
  { icon: <DiyaIcon />, title: 'Long Lasting', text: 'Fragrance' },
  { icon: <ShieldIcon />, title: 'Premium Quality', text: 'Crafted with care' },
  { icon: <LotusBigIcon />, title: 'Spreads Positivity', text: 'In every home' },
]

const values = [
  { icon: <HandsIcon />, label: 'Spiritual Wellbeing' },
  { icon: <HeartIcon />, label: 'Customer Trust' },
  { icon: <AwardIcon />, label: 'Uncompromising Quality' },
  { icon: <SmileIcon />, label: 'Happiness in Every Home' },
]

/* ---------- Component ---------- */
const AboutMain = () => {
  const rootRef = useRef(null)

  /* Smooth reveal-on-scroll animation */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const items = root.querySelectorAll('.AboutMain__reveal')
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    root.classList.add('AboutMain--ready')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    items.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return (
    <section className="AboutMain" ref={rootRef} aria-labelledby="AboutMainHeading">
      <div className="AboutMain__card">

        <div className="AboutMain__body">
          {/* ---------- Image ---------- */}
          <div className="AboutMain__imageWrap AboutMain__reveal AboutMain__reveal--left">
            <div className="AboutMain__imageGlow" aria-hidden="true" />
            <div className="AboutMain__imageFrame">
              <div className="AboutMain__imageInner">
                <img src={aboutImg} alt="Devguru Agarbatti incense range" className="AboutMain__image" />
              </div>
            </div>

            <div className="AboutMain__badge">
              <Lotus size={30} />
              <div>
                <span className="AboutMain__badgeTop">Devguru Agarbatti</span>
                <span className="AboutMain__badgeText">Fragrance for a Better Life</span>
              </div>
            </div>
          </div>

          {/* ---------- Story ---------- */}
          <div className="AboutMain__story AboutMain__reveal" style={{ '--d': '120ms' }}>
            <span className="AboutMain__eyebrow">About Us</span>

            <h2 className="AboutMain__title" id="AboutMainHeading">
              Our <span className="AboutMain__titleAccent">Journey</span>
            </h2>

            <div className="AboutMain__divider" aria-hidden="true">
              <span className="AboutMain__dividerLine" />
              <Lotus size={26} />
              <span className="AboutMain__dividerLine" />
            </div>

            <p className="AboutMain__text AboutMain__text--lead">
              <strong>Devguru Agarbatti</strong> was founded with a simple yet profound belief – that the fragrance of
              incense can bring peace, positivity and spiritual harmony into every home.
            </p>
            <p className="AboutMain__text">
              With this vision, we started our journey to bring you the finest quality agarbatti, crafted with natural
              ingredients and traditional care. Today, <strong>Devguru Agarbatti</strong> is a trusted name, spreading
              divinity and happiness across countless homes.
            </p>

            <p className="AboutMain__quote">
              Because a Fragrant Life is a Happy Life...
              <span className="AboutMain__quoteLine" aria-hidden="true" />
            </p>
          </div>

          {/* ---------- Why choose ---------- */}
          <aside className="AboutMain__why AboutMain__reveal AboutMain__reveal--right" style={{ '--d': '240ms' }}>
            <h2 className="AboutMain__ribbon">
              <Lotus size={32} />
              Why Choose Devguru?
            </h2>

            <div className="AboutMain__whyGrid">
              {reasons.map((r) => (
                <div className="AboutMain__whyCard" key={r.title}>
                  <span className="AboutMain__whyIcon">{r.icon}</span>
                  <h3 className="AboutMain__whyTitle">{r.title}</h3>
                  <p className="AboutMain__whyText">{r.text}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>

        {/* ---------- Our values ---------- */}
        <div className="AboutMain__values AboutMain__reveal" style={{ '--d': '120ms' }}>
          <h3 className="AboutMain__valuesTitle">
            Our Values
            <span className="AboutMain__valuesLine" aria-hidden="true" />
          </h3>

          <div className="AboutMain__valuesList">
            {values.map((v) => (
              <div className="AboutMain__value" key={v.label}>
                <span className="AboutMain__valueIcon">{v.icon}</span>
                <span className="AboutMain__valueLabel">{v.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}

export default AboutMain