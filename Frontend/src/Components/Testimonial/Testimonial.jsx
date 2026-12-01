import React, { useState, useEffect, useRef } from 'react'
import {
  FiUser,
  FiMail,
  FiMapPin,
  FiMessageCircle,
  FiSend,
  FiArrowRight,
  FiCheckCircle,
} from 'react-icons/fi'
import { FaStar, FaRegStar, FaQuoteRight } from 'react-icons/fa'
import './Testimonial.css'

const STORAGE_KEY = 'devguru_testimonials'
const VISIBLE_COUNT = 3

const defaultReviews = [
  {
    id: 'd1',
    name: 'Priya Sharma',
    location: 'Bhubaneswar',
    rating: 5,
    message:
      'Absolutely loved the fragrance! The aroma is soothing and creates a peaceful atmosphere at home.',
  },
  {
    id: 'd2',
    name: 'Rahul Das',
    location: 'Cuttack',
    rating: 5,
    message:
      'Excellent quality agarbatti with a long-lasting fragrance. Packaging is also beautiful. Highly recommended!',
  },
  {
    id: 'd3',
    name: 'Ananya Patel',
    location: 'Puri',
    rating: 5,
    message:
      'A wonderful collection of fragrances. I especially loved the Mogra and Sandalwood varieties.',
  },
]

const initialForm = { name: '', email: '', location: '', rating: 0, message: '' }

const loadReviews = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(saved)) return [...saved, ...defaultReviews]
  } catch (e) {
    /* ignore */
  }
  return defaultReviews
}

const getInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('')

const Lotus = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 64 40"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M32 3c5 7 8 13 0 26-8-13-5-19 0-26z" />
    <path d="M18 10c6 3 10 9 11 20-9-2-14-9-11-20z" />
    <path d="M46 10c-6 3-10 9-11 20 9-2 14-9 11-20z" />
    <path d="M6 20c7 0 14 4 20 13-10 3-19 0-20-13z" />
    <path d="M58 20c-7 0-14 4-20 13 10 3 19 0 20-13z" />
    <path d="M22 36c6 2 14 2 20 0" />
  </svg>
)

const Stars = ({ value, className = '' }) => (
  <span className={`testimonial__stars ${className}`} aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <FaStar
        key={n}
        className={n <= value ? 'testimonial__star testimonial__star--on' : 'testimonial__star'}
      />
    ))}
  </span>
)

const Testimonial = () => {
  const [reviews, setReviews] = useState(loadReviews)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [hoverRating, setHoverRating] = useState(0)
  const [success, setSuccess] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const listRef = useRef(null)

  // hide success message after a few seconds
  useEffect(() => {
    if (!success) return
    const timer = setTimeout(() => setSuccess(false), 5000)
    return () => clearTimeout(timer)
  }, [success])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }))
  }

  const setRating = (rating) => {
    setForm((f) => ({ ...f, rating }))
    if (errors.rating) setErrors((er) => ({ ...er, rating: '' }))
  }

  const validate = () => {
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Please enter your name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = 'Enter a valid email'
    if (!form.location.trim()) er.location = 'Please enter your location'
    if (form.rating < 1) er.rating = 'Please select a rating'
    if (form.message.trim().length < 10) er.message = 'Write at least 10 characters'
    return er
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length) return

    const newReview = {
      id: `u${Date.now()}`,
      name: form.name.trim(),
      location: form.location.trim(),
      rating: form.rating,
      message: form.message.trim(),
      isNew: true,
    }

    // save only user-submitted reviews (without the "new" flag)
    const userReviews = [newReview, ...reviews.filter((r) => String(r.id).startsWith('u'))].map(
      ({ isNew, ...rest }) => rest
    )
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userReviews))
    } catch (err) {
      /* storage may be unavailable */
    }

    setReviews((prev) => [newReview, ...prev.map((r) => ({ ...r, isNew: false }))])
    setForm(initialForm)
    setHoverRating(0)
    setSuccess(true)

    setTimeout(() => {
      listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 250)
  }

  const visibleReviews = showAll ? reviews : reviews.slice(0, VISIBLE_COUNT)
  const totalReviews = 100 + reviews.filter((r) => String(r.id).startsWith('u')).length

  return (
    <section className="testimonial">
      <span className="testimonial__petal testimonial__petal--one" aria-hidden="true" />
      <span className="testimonial__petal testimonial__petal--two" aria-hidden="true" />

      <div className="testimonial__container">
        {/* ---------- Heading ---------- */}
        <header className="testimonial__header">
          <div className="testimonial__eyebrow">
            <span className="testimonial__eyebrow-line" />
            <Lotus className="testimonial__eyebrow-lotus" />
            <span className="testimonial__eyebrow-text">Customer Love</span>
            <Lotus className="testimonial__eyebrow-lotus" />
            <span className="testimonial__eyebrow-line" />
          </div>
          <h2 className="testimonial__title">
            What Our Customers <em>Say</em>
          </h2>
          <p className="testimonial__subtitle">
            Every fragrance tells a story. Read what our happy customers have to say about their
            Devguru experience.
          </p>
          <div className="testimonial__divider" aria-hidden="true">
            <span className="testimonial__divider-line" />
            <span className="testimonial__divider-diamond" />
            <span className="testimonial__divider-line" />
          </div>
        </header>

        {/* ---------- Share + Form ---------- */}
        <div className="testimonial__feedback">
          <aside className="testimonial__promo">
            <span className="testimonial__promo-glow" aria-hidden="true" />
            <Lotus className="testimonial__promo-lotus" />
            <p className="testimonial__promo-eyebrow">Share Your Experience</p>
            <h3 className="testimonial__promo-title">
              Your Words
              <br />
              Make Us <em>Shine</em>
            </h3>
            <p className="testimonial__promo-text">
              Have you enjoyed our fragrances? Share your experience and help others discover the
              joy of Devguru Agarbatti.
            </p>
            <Stars value={5} className="testimonial__promo-stars" />
          </aside>

          <div className="testimonial__form-card">
            <div className="testimonial__form-inner">
              <p className="testimonial__form-eyebrow">
                <span className="testimonial__form-eyebrow-line" />
                We Value Your Feedback
                <span className="testimonial__form-eyebrow-line" />
              </p>
              <h3 className="testimonial__form-title">Write a Review</h3>
              <p className="testimonial__form-text">
                Tell us about your experience with our products.
              </p>

              <form className="testimonial__form" onSubmit={handleSubmit} noValidate>
                <div className="testimonial__field">
                  <label className="testimonial__label" htmlFor="testimonial-name">
                    Your Name <span>*</span>
                  </label>
                  <div className={`testimonial__input-wrap ${errors.name ? 'is-error' : ''}`}>
                    <FiUser className="testimonial__input-icon" />
                    <input
                      id="testimonial-name"
                      className="testimonial__input"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      autoComplete="name"
                    />
                  </div>
                  {errors.name && <small className="testimonial__error">{errors.name}</small>}
                </div>

                <div className="testimonial__field">
                  <label className="testimonial__label" htmlFor="testimonial-email">
                    Email Address <span>*</span>
                  </label>
                  <div className={`testimonial__input-wrap ${errors.email ? 'is-error' : ''}`}>
                    <FiMail className="testimonial__input-icon" />
                    <input
                      id="testimonial-email"
                      className="testimonial__input"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && <small className="testimonial__error">{errors.email}</small>}
                </div>

                <div className="testimonial__field">
                  <label className="testimonial__label" htmlFor="testimonial-location">
                    Your Location <span>*</span>
                  </label>
                  <div className={`testimonial__input-wrap ${errors.location ? 'is-error' : ''}`}>
                    <FiMapPin className="testimonial__input-icon" />
                    <input
                      id="testimonial-location"
                      className="testimonial__input"
                      type="text"
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="e.g. Bhubaneswar"
                      autoComplete="address-level2"
                    />
                  </div>
                  {errors.location && (
                    <small className="testimonial__error">{errors.location}</small>
                  )}
                </div>

                <div className="testimonial__field">
                  <span className="testimonial__label" id="testimonial-rating-label">
                    Your Rating <span>*</span>
                  </span>
                  <div
                    className="testimonial__rating"
                    role="radiogroup"
                    aria-labelledby="testimonial-rating-label"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => {
                      const filled = n <= (hoverRating || form.rating)
                      return (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={form.rating === n}
                          aria-label={`${n} star${n > 1 ? 's' : ''}`}
                          className={`testimonial__rating-btn ${filled ? 'is-filled' : ''}`}
                          onMouseEnter={() => setHoverRating(n)}
                          onClick={() => setRating(n)}
                        >
                          {filled ? <FaStar /> : <FaRegStar />}
                        </button>
                      )
                    })}
                  </div>
                  {errors.rating && <small className="testimonial__error">{errors.rating}</small>}
                </div>

                <div className="testimonial__field testimonial__field--full">
                  <label className="testimonial__label" htmlFor="testimonial-message">
                    Your Experience <span>*</span>
                  </label>
                  <div
                    className={`testimonial__input-wrap testimonial__input-wrap--area ${
                      errors.message ? 'is-error' : ''
                    }`}
                  >
                    <FiMessageCircle className="testimonial__input-icon" />
                    <textarea
                      id="testimonial-message"
                      className="testimonial__textarea"
                      name="message"
                      rows="3"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Share your experience with Devguru Agarbatti..."
                    />
                  </div>
                  {errors.message && <small className="testimonial__error">{errors.message}</small>}
                </div>

                <div className="testimonial__actions">
                  <button type="submit" className="testimonial__submit">
                    <FiSend />
                    <span>Submit Your Review</span>
                    <FiArrowRight />
                  </button>
                </div>

                {success && (
                  <div className="testimonial__success" role="status">
                    <FiCheckCircle />
                    <span>Thank you! Your review has been added below.</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* ---------- Testimonials ---------- */}
        <div className="testimonial__list-head" ref={listRef}>
          <div className="testimonial__list-title-wrap">
            <div className="testimonial__eyebrow testimonial__eyebrow--small">
              <span className="testimonial__eyebrow-line" />
              <span className="testimonial__eyebrow-text">Real Experiences</span>
              <span className="testimonial__eyebrow-line" />
            </div>
            <div className="testimonial__list-title-row">
              <span className="testimonial__list-line" />
              <Lotus className="testimonial__list-lotus" />
              <h3 className="testimonial__list-title">
                Customer <em>Testimonials</em>
              </h3>
              <Lotus className="testimonial__list-lotus" />
              <span className="testimonial__list-line" />
            </div>
          </div>

          <div className="testimonial__badge">
            <svg className="testimonial__laurel" viewBox="0 0 30 60" aria-hidden="true">
              <path d="M24 56C8 50 2 34 6 6c8 6 10 14 8 22 6-2 8-8 8-14 4 12 0 30-8 42z" />
            </svg>
            <div className="testimonial__badge-body">
              <div className="testimonial__badge-top">
                <FaStar />
                <strong>{totalReviews}+</strong>
              </div>
              <span className="testimonial__badge-text">Customer Reviews</span>
            </div>
            <svg
              className="testimonial__laurel testimonial__laurel--right"
              viewBox="0 0 30 60"
              aria-hidden="true"
            >
              <path d="M24 56C8 50 2 34 6 6c8 6 10 14 8 22 6-2 8-8 8-14 4 12 0 30-8 42z" />
            </svg>
          </div>
        </div>

        <div className="testimonial__grid">
          {visibleReviews.map((r, i) => (
            <article
              key={r.id}
              className={`testimonial__card ${r.isNew ? 'testimonial__card--new' : ''}`}
            >
              {r.isNew && <span className="testimonial__new-tag">New</span>}
              <div className={`testimonial__avatar testimonial__avatar--${i % 3}`}>
                {getInitials(r.name)}
              </div>
              <span className="testimonial__card-sep" aria-hidden="true" />
              <div className="testimonial__card-body">
                <div className="testimonial__card-top">
                  <Stars value={r.rating} />
                  <FaQuoteRight className="testimonial__quote" />
                </div>
                <p className="testimonial__text">“{r.message}”</p>
                <span className="testimonial__card-line" aria-hidden="true" />
                <div className="testimonial__person">
                  <strong className="testimonial__name">{r.name}</strong>
                  <span className="testimonial__place">
                    <FiMapPin />
                    {r.location}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {reviews.length > VISIBLE_COUNT && (
          <div className="testimonial__more">
            <button
              type="button"
              className="testimonial__more-btn"
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll ? 'Show Less' : `View All Reviews (${reviews.length})`}
            </button>
          </div>
        )}

        {/* ---------- Thank you ---------- */}
        <div className="testimonial__thanks">
          <Lotus className="testimonial__thanks-lotus" />
          <p className="testimonial__thanks-text">
            Thank you for being a part of the <em>Devguru</em> family. Your trust inspires us every
            day.
          </p>
          <Lotus className="testimonial__thanks-lotus" />
        </div>
      </div>
    </section>
  )
}

export default Testimonial