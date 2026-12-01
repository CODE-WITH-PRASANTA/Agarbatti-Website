import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCalendar, FiArrowRight } from 'react-icons/fi'
import './OurBlog.css'

// Put your 3 blog images in the assets folder with these names (or change the paths)
import blog1 from '../../assets/Product-1.jpeg'
import blog2 from '../../assets/Product-2.jpeg'
import blog3 from '../../assets/Product-3.jpeg'

const posts = [
  {
    id: 1,
    image: blog1,
    date: 'Apr 15, 2025',
    category: 'Spirituality',
    title: ['The Spiritual Benefits', 'of Agarbatti'],
    text: 'Explore how agarbatti can bring peace, positive energy and mental calmness.',
    link: '/blog',
  },
  {
    id: 2,
    image: blog2,
    date: 'Mar 28, 2025',
    category: 'Lifestyle',
    title: ['How to Choose the', 'Right Agarbatti'],
    text: 'Know the best fragrances and varieties for your home and temple.',
    link: '/blog',
  },
  {
    id: 3,
    image: blog3,
    date: 'Mar 15, 2025',
    category: 'Product Guide',
    title: ['Festive Fragrance', 'for a Happier Home'],
    text: 'Make your festivals more special with premium Devguru Agarbatti.',
    link: '/blog',
  },
]

const Lotus = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 64 40"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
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

const OurBlog = () => {
  const gridRef = useRef(null)
  const [visible, setVisible] = useState(false)

  // reveal cards when the section scrolls into view
  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="ourblog" aria-labelledby="ourblog-title">
      <Lotus className="ourblog__watermark ourblog__watermark--left" />
      <Lotus className="ourblog__watermark ourblog__watermark--right" />
      <span className="ourblog__smoke" aria-hidden="true" />

      <div className="ourblog__container">
        {/* ---------- Header ---------- */}
        <header className="ourblog__header">
          <div className="ourblog__eyebrow">
            <span className="ourblog__eyebrow-line" />
            <svg className="ourblog__ornament" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
            </svg>
            <span className="ourblog__eyebrow-text">Our Blog</span>
            <svg className="ourblog__ornament" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
            </svg>
            <span className="ourblog__eyebrow-line" />
          </div>

          <h2 className="ourblog__title" id="ourblog-title">
            Latest Insights &amp; <em>Inspiration</em>
          </h2>

          <p className="ourblog__subtitle">
            Discover the spiritual benefits, tips and stories about Devguru Agarbatti.
          </p>

          <div className="ourblog__divider" aria-hidden="true">
            <span className="ourblog__divider-line" />
            <Lotus className="ourblog__divider-lotus" />
            <span className="ourblog__divider-line" />
          </div>
        </header>

        {/* ---------- Cards ---------- */}
        <div className={`ourblog__grid ${visible ? 'is-visible' : ''}`} ref={gridRef}>
          {posts.map((post, i) => (
            <article
              className="ourblog__card"
              key={post.id}
              style={{ '--ourblog-delay': `${i * 0.15}s` }}
            >
              <div className="ourblog__media">
                <img
                  className="ourblog__img"
                  src={post.image}
                  alt={post.title.join(' ')}
                  loading="lazy"
                  draggable="false"
                />
                <span className="ourblog__media-shade" aria-hidden="true" />
                <span className="ourblog__date">
                  <FiCalendar />
                  {post.date}
                </span>
              </div>

              <div className="ourblog__body">
                <span className="ourblog__category">
                  <Lotus className="ourblog__category-icon" />
                  {post.category}
                </span>

                <h3 className="ourblog__card-title">
                  {post.title.map((line, l) => (
                    <span className="ourblog__card-title-line" key={l}>
                      {line}
                    </span>
                  ))}
                </h3>

                <p className="ourblog__text">{post.text}</p>

                <Link to={post.link} className="ourblog__btn">
                  <span>Read More</span>
                  <FiArrowRight />
                </Link>

                <Lotus className="ourblog__card-lotus" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default OurBlog