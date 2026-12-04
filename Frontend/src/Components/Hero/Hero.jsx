import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import './Hero.css'

import home1 from '../../assets/Home-1.png'
import home2 from '../../assets/Product-1.jpeg'
import home3 from '../../assets/Product-2.jpeg'
import home4 from '../../assets/Product-3.jpeg'
import home5 from '../../assets/Product-4.jpeg'

const HOLD = 2000 // time each slide stays (ms)
const SPEED = 1400 // slide animation time (ms)

const slides = [
  { image: home1, alt: 'Devguru Agarbatti Black Friday Sale - 15% off sitewide', link: '/product' },
  { image: home2, alt: 'Devguru Agarbatti pure natural incense', link: '/product' },
  { image: home3, alt: 'Devguru Agarbatti - light a stick, take a moment', link: '/about' },
  { image: home4, alt: 'Devguru Premium Agarbatti and Dhoop', link: '/product' },
  { image: home5, alt: 'Devguru festive gift packs', link: '/product' },
]

const Hero = () => {
  const total = slides.length
  const extended = [...slides, slides[0]] // clone of first slide for a seamless loop

  const [index, setIndex] = useState(0)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)

  // auto slide (right to left)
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
          transition: animate
            ? `transform ${SPEED}ms cubic-bezier(0.77, 0, 0.175, 1)`
            : 'none',
        }}
      >
        {extended.map((slide, i) => (
          <div
            className={`hero__slide ${i % total === active ? 'hero__slide--active' : ''}`}
            key={i}
            aria-hidden={i % total !== active}
          >
            <Link
              to={slide.link}
              className="hero__link"
              tabIndex={i % total === active ? 0 : -1}
            >
              <img
                className="hero__img"
                src={slide.image}
                alt={slide.alt}
                draggable="false"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            </Link>
            <div className="hero__shade" aria-hidden="true" />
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

      {/* Counter */}
      <div className="hero__counter" aria-hidden="true">
        <span className="hero__counter-current">0{active + 1}</span>
        <span className="hero__counter-line" />
        <span className="hero__counter-total">0{total}</span>
      </div>

      {/* Gold edge accent */}
      <span className="hero__edge" aria-hidden="true" />
    </section>
  )
}

export default Hero
