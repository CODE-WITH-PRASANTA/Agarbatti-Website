<<<<<<< HEAD

import React from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import BlogDetailsMain from "../../Components/BlogDetailsMain/BlogDetailsMain";

const BlogDetails = () => {
  return (
    <>
      <Breadcrumb
        title="Blog Details"
        subtitle="Read our latest articles, insights and updates about Devguru Agarbatti, our products and fragrance collections."
      />

      <section className="blog-details-page">
        <BlogDetailsMain/>
      </section>
    </>
  );
};

export default BlogDetails;
=======
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiArrowLeft, FiCalendar, FiClock, FiTag, FiUser } from 'react-icons/fi'
import './BlogDetails.css'
import fallbackCover from '../../assets/Product-1.jpeg'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const sanitizeHtml = (html) => {
  const doc = new DOMParser().parseFromString(html || '', 'text/html')
  doc.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach((n) => n.remove())
  doc.body.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on') || /javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name)
      }
    })
  })
  return doc.body.innerHTML
}

const setMetaTag = (name, content) => {
  if (!content) return
  let tag = document.querySelector(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute('name', name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

const BlogDetails = () => {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(Boolean(API_URL && slug))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!API_URL || !slug) return undefined
    let active = true

    fetch(`${API_URL}/blogs/slug/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        const result = await res.json().catch(() => null)
        if (!res.ok || !result?.success || !result?.data) {
          throw new Error(result?.message || 'Blog article not found')
        }
        if (!active) return
        const doc = result.data
        setBlog(doc)
        setError('')

        document.title = doc.metaTitle || `${doc.title} | Devguru Agarbatti`
        setMetaTag('description', doc.metaDescription || doc.excerpt || '')
        setMetaTag('keywords', doc.metaKeywords || '')
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Unable to load blog article')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return (
      <section className="blogdetails">
        <div className="blogdetails__container">
          <div className="blogdetails__state">Loading article...</div>
        </div>
      </section>
    )
  }

  if (error || !blog) {
    return (
      <section className="blogdetails">
        <div className="blogdetails__container">
          <div className="blogdetails__state">
            <h2>{error || 'Blog not found'}</h2>
            <Link to="/" className="blogdetails__backBtn">
              <FiArrowLeft /> Back to Home
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const coverUrl = resolveMediaUrl(blog.coverImage) || fallbackCover
  const formattedDate = new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <article className="blogdetails">
      <div className="blogdetails__container">
        <Link to="/" className="blogdetails__backLink">
          <FiArrowLeft /> Back to Home
        </Link>

        <header className="blogdetails__header">
          {blog.category?.name && (
            <span className="blogdetails__category">{blog.category.name}</span>
          )}
          <h1 className="blogdetails__title">{blog.title}</h1>
          {blog.excerpt && <p className="blogdetails__excerpt">{blog.excerpt}</p>}

          <div className="blogdetails__meta">
            <span>
              <FiUser /> {blog.author || 'Devguru Editorial'}
            </span>
            <span>
              <FiCalendar /> {formattedDate}
            </span>
            {blog.readTime && (
              <span>
                <FiClock /> {blog.readTime}
              </span>
            )}
          </div>
        </header>

        <div className="blogdetails__coverWrap">
          <img
            src={coverUrl}
            alt={blog.title}
            className="blogdetails__cover"
            onError={(e) => {
              e.currentTarget.src = fallbackCover
            }}
          />
        </div>

        <div
          className="blogdetails__content"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.content) }}
        />

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="blogdetails__tags">
            <span className="blogdetails__tagsLabel">
              <FiTag /> Tags:
            </span>
            {blog.tags.map((tag) => (
              <span key={tag} className="blogdetails__tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

export default BlogDetails
>>>>>>> 5d4b8acd0694efcaac165e31c3ee66bbbc6cd42c
