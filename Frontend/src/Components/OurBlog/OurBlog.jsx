import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCalendar, FiArrowRight } from 'react-icons/fi'
import './OurBlog.css'
import fallbackCover from '../../assets/Product-1.jpeg'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const stripHtml = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const formatBlogDate = (ts) => {
  if (!ts) return ''
  return new Date(ts).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const mapPublishedBlog = (b) => ({
  id: b._id,
  slug: b.slug || b._id,
  image: resolveMediaUrl(b.coverImage) || fallbackCover,
  date: formatBlogDate(b.publishedAt || b.createdAt),
  category: b.category?.name || 'Journal',
  title: b.title || 'Devguru Journal',
  text: b.excerpt || stripHtml(b.content).slice(0, 140),
  link: `/blog/${b.slug || b._id}`,
})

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
  const sectionRef = useRef(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === 'undefined'
  )

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true

    fetch(`${API_URL}/blogs?status=Published`)
      .then((res) => res.json().catch(() => null))
      .then((result) => {
        if (!active) return
        if (result?.success && Array.isArray(result.data)) {
          setPosts(result.data.map(mapPublishedBlog))
        }
      })
      .catch(() => {
        /* ignore offline error */
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  // Reveal cards when section scrolls into view
  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="ourblog" ref={sectionRef} aria-labelledby="ourblog-title">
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

        {/* ---------- Dynamic Published Blogs ---------- */}
        {loading ? (
          <div className="ourblog__status">Loading latest blog insights...</div>
        ) : posts.length === 0 ? (
          <div className="ourblog__status">
            No blog articles published yet. Fresh stories coming soon!
          </div>
        ) : (
          <div className={`ourblog__grid ${visible ? 'is-visible' : ''}`}>
            {posts.map((post, i) => (
              <article
                className="ourblog__card"
                key={post.id}
                style={{ '--ourblog-delay': `${Math.min(i, 5) * 0.12}s` }}
              >
                <div className="ourblog__media">
                  <img
                    className="ourblog__img"
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    draggable="false"
                    onError={(e) => {
                      e.currentTarget.src = fallbackCover
                    }}
                  />
                  <span className="ourblog__media-shade" aria-hidden="true" />
                  {post.date && (
                    <span className="ourblog__date">
                      <FiCalendar />
                      {post.date}
                    </span>
                  )}
                </div>

                <div className="ourblog__body">
                  <span className="ourblog__category">
                    <Lotus className="ourblog__category-icon" />
                    {post.category}
                  </span>

                  <h3 className="ourblog__card-title">{post.title}</h3>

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
        )}
      </div>
    </section>
  )
}

export default OurBlog
