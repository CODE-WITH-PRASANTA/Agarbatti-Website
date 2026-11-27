import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import './Hero.css'

import home1 from '../../assets/Home-1.jpeg'
import home2 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.02.jpeg'
import home3 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.06.jpeg'
import home4 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.09.jpeg'
import home5 from '../../assets/WhatsApp Image 2026-11-27 at 12.05.15.jpeg'

const HOLD = 3000 // time each slide stays (ms)
const SPEED = 2100 // slide animation time (ms)

const slides = [
  {
    image: home1,
    tag: 'Black Friday Sale',
    highlight: '15% OFF SITEWIDE',
    subtitle: ['Pure Fragrance', 'Divine Peace'],
    button: 'Shop Now',
    link: '/product',
  },
  {
    image: home2,
    tag: 'Handcrafted with Devotion',
    highlight: 'PURE NATURAL INCENSE',
    subtitle: ['Chandan', 'Gulab', 'Loban'],
    button: 'Explore Collection',
    link: '/product',
  },
  {
    image: home3,
    tag: 'Light a Stick',
    highlight: 'TAKE A MOMENT',
    subtitle: ['Calm', 'Prayer', 'Serenity'],
    button: 'Discover More',
    link: '/about',
  },
  {
    image: home4,
    tag: 'Fragrance for Every Prayer',
    highlight: 'PREMIUM AGARBATTI & DHOOP',
    subtitle: ['Daily Puja', 'Festivals', 'Meditation'],
    button: 'View Products',
    link: '/product',
  },
  {
    image: home5,
    tag: 'The Gift of Serenity',
    highlight: 'FESTIVE GIFT PACKS',
    subtitle: ['Tradition', 'Purity', 'Blessings'],
    button: 'Order Now',
    link: '/product',
  },
]

const Hero = () => {
  const total = slides.length
  const extended = [...slides, slides[0]] // clone of first slide for a seamless loop

  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)

  // auto slide
  useEffect(() => {
    if (paused || index >= total) return
    const timer = setTimeout(() => setIndex((i) => i + 1), HOLD)
    return () => clearTimeout(timer)
  }, [index, paused, total])

  // when the clone is reached, jump back to the real first slide silently
  useEffect(() => {
    if (index !== total) return
    const timer = setTimeout(() => {
      setAnimate(false)
      setIndex(0)
    }, SPEED + 30)
    return () => clearTimeout(timer)
  }, [index, total])

  // turn the animation back on after the silent jump
  useEffect(() => {
    if (animate) return
    const timer = setTimeout(() => setAnimate(true), 40)
    return () => clearTimeout(timer)
  }, [animate])

  const active = index % total

  const goTo = (i) => {
    setAnimate(true)
    setIndex(i)
  }

  const next = () => {
    if (index >= total) return
    setAnimate(true)
    setIndex((i) => i + 1)
  }

  const prev = () => {
    setAnimate(true)
    setIndex((i) => (i <= 0 ? total - 1 : i - 1))
  }

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Devguru Agarbatti featured offers"
    >
      <div
        className="hero__track"
        style={{
          transform: `translateX(-${index * 100}%)`,
          transition: animate ? `transform ${SPEED}ms cubic-bezier(0.65, 0, 0.25, 1)` : 'none',
        }}
      >
        {extended.map((slide, i) => (
          <div
            className={`hero__slide ${i % total === active ? 'hero__slide--active' : ''}`}
            key={i}
            aria-hidden={i % total !== active}
          >
            <div
              className="hero__bg"
              style={{ backgroundImage: `url(${slide.image})` }}
            />
            <div className="hero__overlay" />
            <div className="hero__vignette" />

            <div className="hero__inner">
              <div className="hero__content">
                {/* Brand name */}
                <div className="hero__brand">
                  <svg
                    className="hero__brand-lotus"
                    viewBox="0 0 64 40"
                    aria-hidden="true"
                  >
                    <path d="M32 2c5 7 8 13 0 26-8-13-5-19 0-26z" />
                    <path d="M18 10c6 3 10 9 11 20-9-2-14-9-11-20z" />
                    <path d="M46 10c-6 3-10 9-11 20 9-2 14-9 11-20z" />
                    <path d="M6 20c7 0 14 4 20 13-10 3-19 0-20-13z" />
                    <path d="M58 20c-7 0-14 4-20 13 10 3 19 0 20-13z" />
                  </svg>
                  <span className="hero__brand-name">Devguru</span>
                  <span className="hero__brand-sub">Agarbatti</span>
                </div>

                <h2 className="hero__tag">{slide.tag}</h2>
                <h1 className="hero__highlight">{slide.highlight}</h1>

                <div className="hero__divider" aria-hidden="true">
                  <span className="hero__divider-line" />
                  <span className="hero__divider-diamond" />
                  <span className="hero__divider-line" />
                </div>

                <p className="hero__subtitle">
                  {slide.subtitle.map((word, w) => (
                    <React.Fragment key={word}>
                      {w > 0 && <span className="hero__subtitle-bar" />}
                      <span>{word}</span>
                    </React.Fragment>
                  ))}
                </p>

                <Link to={slide.link} className="hero__btn">
                  {slide.button}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Arrows */}
      <button type="button" className="hero__arrow hero__arrow--prev" onClick={prev} aria-label="Previous slide">
        <FiChevronLeft />
      </button>
      <button type="button" className="hero__arrow hero__arrow--next" onClick={next} aria-label="Next slide">
        <FiChevronRight />
      </button>

      {/* Dots */}
      <div className="hero__dots" role="tablist" aria-label="Choose slide">
        {slides.map((_, i) => (
          <button
            type="button"
            key={i}
            role="tab"
            aria-selected={i === active}
            aria-label={`Go to slide ${i + 1}`}
            className={`hero__dot ${i === active ? 'hero__dot--active' : ''}`}
            onClick={() => goTo(i)}
          >
            {i === active && (
              <span
                key={index}
                className="hero__dot-fill"
                style={{
                  animationDuration: `${HOLD + SPEED}ms`,
                  animationPlayState: paused ? 'paused' : 'running',
                }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="hero__counter" aria-hidden="true">
        <span className="hero__counter-current">0{active + 1}</span>
        <span className="hero__counter-line" />
        <span className="hero__counter-total">0{total}</span>
      </div>
    </section>
  )
}

export default Hero