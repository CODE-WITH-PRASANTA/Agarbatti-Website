import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiCalendar, FiClock, FiSearch, FiUser, FiX } from 'react-icons/fi'
import './BlogMain.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const POSTS_PER_PAGE = 9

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

const stripHtml = (html) => {
  if (!html) return ''
  if (typeof DOMParser === 'undefined') {
    return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  }
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

const mapBlog = (b) => {
  const plain = stripHtml(b.content)
  const fallbackExcerpt =
    plain.length > 145 ? `${plain.slice(0, 145).trim()}…` : plain
  return {
    id: b._id,
    slug: b.slug || toSlug(b.title) || String(b._id),
    title: b.title || '',
    category: b.category?.name || '',
    image: resolveMediaUrl(b.coverImage),
    date: b.publishedAt || b.createdAt || '',
    excerpt: b.excerpt?.trim() || fallbackExcerpt,
    content: b.content || '',
    author: b.author || '',
    readTime: b.readTime || '',
    tags: Array.isArray(b.tags) ? b.tags : [],
  }
}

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

const BlogMain = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(Boolean(API_URL))
  const [loadError, setLoadError] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const sectionRef = useRef(null)

  useEffect(() => {
    if (!API_URL) return undefined
    let active = true

    fetch(`${API_URL}/blogs?status=Published`)
      .then((res) => res.json().catch(() => null).then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return
        if (!ok || !json?.success) {
          throw new Error(json?.message || 'Failed to load blogs')
        }
        setPosts((Array.isArray(json.data) ? json.data : []).map(mapBlog))
        setLoadError('')
      })
      .catch((err) => {
        if (!active) return
        setLoadError(err?.message || 'Could not load blog posts')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const categories = useMemo(
    () => [
      'All',
      ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean))),
    ],
    [posts]
  )

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return posts.filter((post) => {
      if (activeCategory !== 'All' && post.category !== activeCategory) return false
      if (!q) return true
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.tags.some((t) => String(t).toLowerCase().includes(q))
      )
    })
  }, [posts, activeCategory, search])

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const visiblePosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  )

  const changePage = (nextPage) => {
    setPage(nextPage)
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="BlogMain" ref={sectionRef}>
      <div className="BlogMain-shell">
        {loading ? (
          <div className="BlogMain-status">Loading stories…</div>
        ) : loadError ? (
          <div className="BlogMain-status BlogMain-statusError">{loadError}</div>
        ) : posts.length === 0 ? (
          <div className="BlogMain-status">
            No published blog posts yet. Check back soon.
          </div>
        ) : (
          <>
            {/* Filter & Search Toolbar */}
            <div className="BlogMain-toolbar">
              <div className="BlogMain-chips" role="tablist" aria-label="Blog categories">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    className={`BlogMain-chip${
                      activeCategory === cat ? ' BlogMain-chipActive' : ''
                    }`}
                    onClick={() => {
                      setActiveCategory(cat)
                      setPage(1)
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="BlogMain-searchWrap">
                <FiSearch className="BlogMain-searchIcon" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Search articles, topics..."
                  aria-label="Search blog articles"
                />
                {search && (
                  <button
                    type="button"
                    className="BlogMain-searchClear"
                    onClick={() => {
                      setSearch('')
                      setPage(1)
                    }}
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </div>
            </div>

            {filteredPosts.length === 0 ? (
              <div className="BlogMain-status">
                No matching articles found. Try clearing your filter or search query.
              </div>
            ) : (
              <>
                <div className="BlogMain-grid">
                  {visiblePosts.map((post) => {
                    const postUrl = `/blogs/${encodeURIComponent(post.slug)}`
                    const formattedDate = formatDate(post.date)
                    return (
                      <article className="BlogMain-card" key={post.id}>
                        <Link
                          to={postUrl}
                          state={{ blog: post }}
                          className="BlogMain-media"
                          aria-label={post.title}
                        >
                          {post.image ? (
                            <img
                              className="BlogMain-image"
                              src={post.image}
                              alt={post.title}
                              loading="lazy"
                            />
                          ) : (
                            <span className="BlogMain-mediaPlaceholder">✦</span>
                          )}
                          <span className="BlogMain-mediaVignette" aria-hidden="true" />
                          {formattedDate && (
                            <time className="BlogMain-date" dateTime={post.date}>
                              <FiCalendar />
                              {formattedDate}
                            </time>
                          )}
                          {post.readTime && (
                            <span className="BlogMain-readBadge">
                              <FiClock />
                              {post.readTime}
                            </span>
                          )}
                        </Link>

                        <div className="BlogMain-body">
                          <div className="BlogMain-metaTop">
                            {post.category && (
                              <span className="BlogMain-category">{post.category}</span>
                            )}
                            {post.author && (
                              <span className="BlogMain-author">
                                <FiUser />
                                {post.author}
                              </span>
                            )}
                          </div>

                          <h3 className="BlogMain-title">
                            <Link
                              to={postUrl}
                              state={{ blog: post }}
                              className="BlogMain-titleLink"
                            >
                              {post.title}
                            </Link>
                          </h3>

                          {post.excerpt && (
                            <p className="BlogMain-excerpt">{post.excerpt}</p>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>

                {totalPages > 1 && (
                  <nav className="BlogMain-pagination" aria-label="Blog pages">
                    <span className="BlogMain-line" aria-hidden="true" />
                    <button
                      type="button"
                      className="BlogMain-pageButton"
                      disabled={safePage === 1}
                      onClick={() => changePage(safePage - 1)}
                      aria-label="Previous page"
                    >
                      ‹
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                      <button
                        type="button"
                        key={number}
                        className={`BlogMain-pageButton${
                          safePage === number ? ' BlogMain-pageButtonActive' : ''
                        }`}
                        onClick={() => changePage(number)}
                        aria-current={safePage === number ? 'page' : undefined}
                      >
                        {number}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="BlogMain-pageButton"
                      disabled={safePage === totalPages}
                      onClick={() => changePage(safePage + 1)}
                      aria-label="Next page"
                    >
                      ›
                    </button>
                    <span className="BlogMain-line" aria-hidden="true" />
                  </nav>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default BlogMain
