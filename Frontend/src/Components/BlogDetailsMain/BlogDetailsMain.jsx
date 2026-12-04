import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiClock,
  FiFolder,
  FiShare2,
  FiShoppingBag,
  FiTag,
  FiUser,
} from 'react-icons/fi'
import './BlogDetailsMain.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const toSlug = (text) =>
  String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const sanitizeHtml = (html) => {
  if (!html) return ''
  if (typeof DOMParser === 'undefined') return String(html)
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc
    .querySelectorAll('script, style, iframe, object, embed, link, meta')
    .forEach((n) => n.remove())
  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on') || /javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name)
      }
    })
  })
  return doc.body.innerHTML
}

const mapBlog = (b) => ({
  id: b._id,
  slug: b.slug || toSlug(b.title) || String(b._id),
  title: b.title || '',
  category: b.category?.name || '',
  image: resolveMediaUrl(b.coverImage),
  date: b.publishedAt || b.createdAt || '',
  excerpt: b.excerpt?.trim() || '',
  content: b.content || '',
  author: b.author || '',
  readTime: b.readTime || '',
  tags: Array.isArray(b.tags) ? b.tags : [],
})

const formatDate = (dateValue) => {
  if (!dateValue) return ''
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const BlogDetailsMain = ({ stickyOffset = 20 }) => {
  const { slug } = useParams()
  const location = useLocation()
  const stateBlog =
    location.state?.blog &&
    (!slug ||
      toSlug(location.state.blog.slug) === toSlug(slug) ||
      location.state.blog.slug === slug)
      ? location.state.blog
      : null

  const [article, setArticle] = useState(stateBlog)
  const [allBlogs, setAllBlogs] = useState([])
  const [loading, setLoading] = useState(!stateBlog)
  const [error, setError] = useState('')
  const [category, setCategory] = useState(null)
  const [copied, setCopied] = useState(false)
  const sidebarRef = useRef(null)

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true

    const fetchBySlug = async () => {
      if (slug) {
        const res = await fetch(`${API_URL}/blogs/slug/${encodeURIComponent(slug)}`)
        const json = await res.json().catch(() => null)
        if (!res.ok || !json?.success || !json.data) {
          throw new Error(json?.message || 'Blog not found')
        }
        return mapBlog(json.data)
      }
      const res = await fetch(`${API_URL}/blogs?status=Published`)
      const json = await res.json().catch(() => null)
      const first = Array.isArray(json?.data) ? json.data[0] : null
      return first ? mapBlog(first) : null
    }

    const fetchPublishedList = async () => {
      const res = await fetch(`${API_URL}/blogs?status=Published`)
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.success || !Array.isArray(json.data)) return []
      return json.data.map(mapBlog)
    }

    Promise.all([fetchBySlug(), fetchPublishedList().catch(() => [])])
      .then(([found, list]) => {
        if (!active) return
        if (!found) {
          setArticle(null)
          setError('Blog article not found')
        } else {
          setArticle(found)
          setError('')
        }
        setAllBlogs(list)
      })
      .catch((err) => {
        if (!active) return
        if (!stateBlog) {
          setError(err?.message || 'Could not load blog post')
          setArticle(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug, stateBlog])

  useEffect(() => {
    const sidebar = sidebarRef.current
    if (!sidebar) return undefined
    const update = () => {
      const top = Math.min(stickyOffset, window.innerHeight - sidebar.offsetHeight - 20)
      sidebar.style.setProperty('--BlogDetailsMain-top', `${Math.max(20, top)}px`)
    }
    const observer = new ResizeObserver(update)
    observer.observe(sidebar)
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [stickyOffset, allBlogs.length, category])

  const categories = useMemo(
    () => Array.from(new Set(allBlogs.map((item) => item.category).filter(Boolean))),
    [allBlogs]
  )

  const recent = useMemo(() => {
    const list = category
      ? allBlogs.filter((item) => item.category === category)
      : allBlogs
    return list.slice(0, 6)
  }, [allBlogs, category])

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      /* ignore clipboard error */
    }
  }

  if (loading && !article) {
    return (
      <section className="BlogDetailsMain">
        <div className="BlogDetailsMain-statusBox">Loading blog article…</div>
      </section>
    )
  }

  if (error || !article) {
    return (
      <section className="BlogDetailsMain">
        <div className="BlogDetailsMain-statusBox">
          <h2>{error || 'Blog not found'}</h2>
          <p>The article you requested could not be found or is no longer published.</p>
          <Link to="/blog" className="BlogDetailsMain-backLink">
            <FiArrowLeft /> Back to All Blogs
          </Link>
        </div>
      </section>
    )
  }

  const formattedDate = formatDate(article.date)

  return (
    <section className="BlogDetailsMain">
      <div className="BlogDetailsMain-container">
        <article className="BlogDetailsMain-article">
          <div className="BlogDetailsMain-topBar">
            <Link to="/blog" className="BlogDetailsMain-backLink">
              <FiArrowLeft /> Back to All Blogs
            </Link>

            <button
              type="button"
              className={`BlogDetailsMain-shareBtn${copied ? ' is-copied' : ''}`}
              onClick={handleCopyShare}
            >
              {copied ? <FiCheck /> : <FiShare2 />}
              <span>{copied ? 'Link Copied' : 'Share'}</span>
            </button>
          </div>

          <h1 className="BlogDetailsMain-title">{article.title}</h1>

          {article.image && (
            <div className="BlogDetailsMain-hero">
              <img
                className="BlogDetailsMain-heroImage"
                src={article.image}
                alt={article.title}
                decoding="async"
              />
            </div>
          )}

          {(article.category || article.readTime || formattedDate || article.author || article.excerpt) && (
            <header className="BlogDetailsMain-articleHead">
              {(article.category || article.readTime || formattedDate || article.author) && (
                <div className="BlogDetailsMain-meta">
                  {article.category && (
                    <span className="BlogDetailsMain-metaPill is-category">
                      <FiFolder />
                      {article.category}
                    </span>
                  )}
                  {formattedDate && (
                    <time className="BlogDetailsMain-metaPill" dateTime={article.date}>
                      <FiCalendar />
                      {formattedDate}
                    </time>
                  )}
                  {article.readTime && (
                    <span className="BlogDetailsMain-metaPill">
                      <FiClock />
                      {article.readTime}
                    </span>
                  )}
                  {article.author && (
                    <span className="BlogDetailsMain-metaPill">
                      <FiUser />
                      By {article.author}
                    </span>
                  )}
                </div>
              )}

              {article.excerpt && (
                <p className="BlogDetailsMain-excerpt">{article.excerpt}</p>
              )}
            </header>
          )}

          <div
            className="BlogDetailsMain-richContent"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(article.content),
            }}
          />

          {Array.isArray(article.tags) && article.tags.length > 0 && (
            <div className="BlogDetailsMain-tags">
              <span className="BlogDetailsMain-tagsLabel">
                <FiTag /> Tags:
              </span>
              {article.tags.map((tag) => (
                <span key={tag} className="BlogDetailsMain-tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>

        <aside className="BlogDetailsMain-sidebar" ref={sidebarRef}>
          {recent.length > 0 && (
            <div className="BlogDetailsMain-box">
              <h2 className="BlogDetailsMain-boxTitle">
                <span>✦</span> Recent Articles
              </h2>
              <ul className="BlogDetailsMain-list">
                {recent.map((item) => {
                  const isActive = item.slug === article.slug || item.id === article.id
                  const itemUrl = `/blogs/${encodeURIComponent(item.slug)}`
                  return (
                    <li className="BlogDetailsMain-recentItem" key={item.id}>
                      <Link
                        to={itemUrl}
                        state={{ blog: item }}
                        className={`BlogDetailsMain-recentButton${
                          isActive ? ' BlogDetailsMain-recentActive' : ''
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.image && (
                          <img
                            className="BlogDetailsMain-thumb"
                            src={item.image}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                        <span className="BlogDetailsMain-recentInfo">
                          <span className="BlogDetailsMain-recentTitle">{item.title}</span>
                          {formatDate(item.date) && (
                            <span className="BlogDetailsMain-recentDate">
                              <FiCalendar />
                              {formatDate(item.date)}
                            </span>
                          )}
                        </span>
                        <span className="BlogDetailsMain-recentArrow">
                          <FiArrowRight />
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {categories.length > 0 && (
            <div className="BlogDetailsMain-box">
              <h2 className="BlogDetailsMain-boxTitle">
                <span>✦</span> Categories
              </h2>
              <ul className="BlogDetailsMain-list BlogDetailsMain-catList">
                {categories.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      className={`BlogDetailsMain-category${
                        category === name ? ' BlogDetailsMain-categoryActive' : ''
                      }`}
                      onClick={() => setCategory(category === name ? null : name)}
                      aria-pressed={category === name}
                    >
                      <span>{name}</span>
                      <span className="BlogDetailsMain-count">
                        {allBlogs.filter((item) => item.category === name).length}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {category && (
                <button
                  type="button"
                  className="BlogDetailsMain-clear"
                  onClick={() => setCategory(null)}
                >
                  Show all categories
                </button>
              )}
            </div>
          )}

          <div className="BlogDetailsMain-promoCard">
            <span className="BlogDetailsMain-promoIcon">
              <FiShoppingBag />
            </span>
            <h3>Explore Sacred Fragrances</h3>
            <p>Discover hand-crafted incense sticks, dhoop cones &amp; pooja collections.</p>
            <Link to="/product" className="BlogDetailsMain-promoBtn">
              Shop Collection <FiArrowRight />
            </Link>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default BlogDetailsMain
