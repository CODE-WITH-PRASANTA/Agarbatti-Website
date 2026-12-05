import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiFolder,
  FiMessageSquare,
  FiShare2,
  FiShoppingBag,
  FiStar,
  FiTag,
  FiUser,
} from 'react-icons/fi'
import './BlogDetailsMain.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const ACCOUNT_KEY = 'devguruAccountUser'

const readStoredAccount = () => {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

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

const BlogDetailsMainInner = ({ slug, stateBlog, stickyOffset = 20 }) => {
  const [article, setArticle] = useState(stateBlog)
  const [allBlogs, setAllBlogs] = useState([])
  const [loading, setLoading] = useState(!stateBlog)
  const [error, setError] = useState('')
  const [category, setCategory] = useState(null)
  const [copied, setCopied] = useState(false)
  const [comments, setComments] = useState([])
  const [commentForm, setCommentForm] = useState(() => {
    const acct = readStoredAccount()
    return {
      name: acct?.name || '',
      email: acct?.email || '',
      rating: 5,
      comment: '',
    }
  })
  const [hoverRating, setHoverRating] = useState(0)
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentError, setCommentError] = useState('')
  const [commentSuccess, setCommentSuccess] = useState('')
  const sidebarRef = useRef(null)

  useEffect(() => {
    if (!API_URL || !article?.id) return undefined

    let active = true
    fetch(`${API_URL}/blog-reviews/blog/${encodeURIComponent(article.id)}`)
      .then((res) => res.json().catch(() => null).then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active || !ok || !json?.success) return
        setComments(Array.isArray(json.data) ? json.data : [])
      })
      .catch(() => {
        /* ignore offline error */
      })
    return () => {
      active = false
    }
  }, [article?.id])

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

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    setCommentError('')
    setCommentSuccess('')

    const name = commentForm.name.trim()
    const email = commentForm.email.trim().toLowerCase()
    const comment = commentForm.comment.trim()
    const rating = Number(commentForm.rating)

    if (name.length < 2) {
      setCommentError('Please enter your name (at least 2 characters).')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCommentError('Please enter a valid email address.')
      return
    }
    if (!comment) {
      setCommentError('Please write your comment.')
      return
    }

    try {
      setCommentSubmitting(true)
      const acct = readStoredAccount()
      const res = await fetch(`${API_URL}/blog-reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blogId: article?.id,
          blogSlug: article?.slug || slug,
          userId: acct?._id || acct?.id || undefined,
          name,
          email,
          rating: Number.isInteger(rating) ? rating : 5,
          comment,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Could not submit your comment.')
      }

      setCommentForm((prev) => ({ ...prev, comment: '', rating: 5 }))
      setCommentSuccess(json.message || 'Thank you! Your comment has been submitted.')
    } catch (err) {
      setCommentError(err?.message || 'Failed to submit comment.')
    } finally {
      setCommentSubmitting(false)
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
        <div className="BlogDetailsMain-mainCol">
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

          {(article.category || formattedDate || article.author || article.excerpt) && (
            <header className="BlogDetailsMain-articleHead">
              {(article.category || formattedDate || article.author) && (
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

        {/* Blog Comments & Review Section */}
        <section className="BlogDetailsMain-commentsCard" aria-label="Comments">
          <div className="BlogDetailsMain-commentsHeader">
            <div>
              <h2>
                <FiMessageSquare /> Comments{' '}
                <span>({comments.length})</span>
              </h2>
              <p>Reader feedback and reflections on this article.</p>
            </div>
          </div>

          <div className="BlogDetailsMain-commentList">
            {comments.length === 0 ? (
              <div className="BlogDetailsMain-commentEmpty">
                No comments yet — be the first to share your thoughts!
              </div>
            ) : (
              comments.map((item) => (
                <article key={item._id} className="BlogDetailsMain-commentItem">
                  <div className="BlogDetailsMain-commentHead">
                    <span className="BlogDetailsMain-commentAvatar">
                      {String(item.name || 'R').charAt(0).toUpperCase()}
                    </span>
                    <div className="BlogDetailsMain-commentAuthorMeta">
                      <strong>{item.name}</strong>
                      <small>{formatDate(item.publishedAt || item.createdAt)}</small>
                    </div>
                    <div className="BlogDetailsMain-commentStars" aria-label={`${item.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FiStar
                          key={s}
                          className={s <= (Number(item.rating) || 5) ? 'is-filled' : ''}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="BlogDetailsMain-commentText">{item.comment}</p>
                </article>
              ))
            )}
          </div>

          <div className="BlogDetailsMain-commentFormWrap">
            <div className="BlogDetailsMain-commentFormIntro">
              <h3>Leave a Comment</h3>
              <p>Share your thoughts on this article. Only one comment per email is allowed per post.</p>
            </div>

            <form className="BlogDetailsMain-commentForm" onSubmit={handleCommentSubmit} noValidate>
              <div className="BlogDetailsMain-commentTopRow">
                <div className="BlogDetailsMain-commentFields">
                  <label className="BlogDetailsMain-commentField">
                    <span>Your Name *</span>
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={commentForm.name}
                      onChange={(e) =>
                        setCommentForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </label>

                  <label className="BlogDetailsMain-commentField">
                    <span>Email Address *</span>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={commentForm.email}
                      onChange={(e) =>
                        setCommentForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </label>
                </div>

                <div className="BlogDetailsMain-commentRatingBox">
                  <span className="BlogDetailsMain-commentFieldLabel">Article Rating</span>
                  <div className="BlogDetailsMain-starRow" role="radiogroup" aria-label="Article rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (hoverRating || commentForm.rating) >= star
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={commentForm.rating === star}
                          aria-label={`${star} star${star > 1 ? 's' : ''}`}
                          className={`BlogDetailsMain-starBtn${active ? ' is-active' : ''}`}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setCommentForm((prev) => ({ ...prev, rating: star }))}
                        >
                          <FiStar />
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <label className="BlogDetailsMain-commentField">
                <span>Your Comment *</span>
                <textarea
                  rows={4}
                  maxLength={1000}
                  placeholder="Write your thoughts, questions, or feedback about this blog..."
                  value={commentForm.comment}
                  onChange={(e) =>
                    setCommentForm((prev) => ({ ...prev, comment: e.target.value }))
                  }
                  required
                />
                <small>{commentForm.comment.trim().length}/1000</small>
              </label>

              {commentError && (
                <div className="BlogDetailsMain-commentAlert is-error" role="alert">
                  {commentError}
                </div>
              )}

              {commentSuccess && (
                <div className="BlogDetailsMain-commentAlert is-success" role="status">
                  {commentSuccess}
                </div>
              )}

              <button
                type="submit"
                className="BlogDetailsMain-commentSubmit"
                disabled={commentSubmitting}
              >
                {commentSubmitting ? 'Posting Comment...' : 'Post Comment'}
              </button>
            </form>
          </div>
        </section>
        </div>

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

  return (
    <BlogDetailsMainInner
      key={slug || '__default'}
      slug={slug}
      stateBlog={stateBlog}
      stickyOffset={stickyOffset}
    />
  )
}

export default BlogDetailsMain
