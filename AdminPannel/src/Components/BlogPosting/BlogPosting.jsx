import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FaArrowLeft,
  FaBold,
  FaBookOpen,
  FaCheck,
  FaCheckCircle,
  FaChevronDown,
  FaCloudUploadAlt,
  FaEraser,
  FaExclamationCircle,
  FaFeatherAlt,
  FaGlobe,
  FaHeading,
  FaItalic,
  FaLink,
  FaListOl,
  FaListUl,
  FaPaperPlane,
  FaPlus,
  FaRedoAlt,
  FaSearch,
  FaTag,
  FaTags,
  FaThLarge,
  FaTimes,
  FaUnderline,
  FaUserEdit,
  FaAlignCenter,
  FaAlignLeft,
} from 'react-icons/fa'
import './BlogPosting.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const BLOGS_URL = `${API_URL}/blogs`
const CATEGORIES_URL = `${API_URL}/categories`

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_TAGS = 10
const TITLE_MAX = 180
const EXCERPT_MAX = 400
const META_TITLE_MAX = 160
const META_KEYWORDS_MAX = 300
const META_DESC_MAX = 320

const toSlug = (text) =>
  String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

const BLOCK_OPTIONS = [
  { value: 'p', label: 'Paragraph' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'blockquote', label: 'Quote' },
]

const resolveMediaUrl = (path) => {
  if (!path) return ''
  if (/^(https?:|blob:|data:)/i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

const parseJsonResponse = async (res, fallbackMessage) => {
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.success) {
    throw new Error(data?.message || fallbackMessage)
  }
  return data
}

const isHtmlEmpty = (html) => {
  if (!html) return true
  if (/<img/i.test(html)) return false
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent.trim().length === 0
}

const countWords = (html) => {
  const tmp = document.createElement('div')
  tmp.innerHTML = html || ''
  const t = (tmp.textContent || '').trim()
  return t ? t.split(/\s+/).length : 0
}

const createInitialForm = () => ({
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: '',
  author: 'Devguru Editorial',
  status: 'Published',
  metaTitle: '',
  metaKeywords: '',
  metaDescription: '',
})

/* ------------------------------------------------------------------ */
/* Dropdown                                                            */
/* ------------------------------------------------------------------ */
const BlogPostingDropdown = ({
  options,
  value,
  onChange,
  placeholder = 'Select',
  icon = null,
  compact = false,
  invalid = false,
  ariaLabel,
  preserveFocus = false,
}) => {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const wrapRef = useRef(null)
  const listId = useId()

  const normalized = useMemo(
    () => options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
    [options]
  )
  const selected = normalized.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return undefined
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('touchstart', onDoc)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('touchstart', onDoc)
    }
  }, [open])

  const openMenu = () => {
    setOpen(true)
    const idx = normalized.findIndex((o) => o.value === value)
    setActiveIndex(idx >= 0 ? idx : 0)
  }

  const choose = (opt) => {
    if (!opt) return
    onChange(opt.value)
    setOpen(false)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) openMenu()
      else if (normalized.length) setActiveIndex((i) => Math.min(i + 1, normalized.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) openMenu()
      else if (normalized.length) setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!open) openMenu()
      else if (activeIndex >= 0 && normalized[activeIndex]) choose(normalized[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div
      ref={wrapRef}
      className={`BlogPosting-dropdown${compact ? ' BlogPosting-dropdown--compact' : ''}${
        open ? ' is-open' : ''
      }${invalid ? ' is-invalid' : ''}`}
    >
      <button
        type="button"
        className="BlogPosting-dropdownTrigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onMouseDown={(e) => {
          if (preserveFocus) e.preventDefault()
        }}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        {icon && <span className="BlogPosting-dropdownIcon">{icon}</span>}
        <span className={`BlogPosting-dropdownValue${selected ? '' : ' is-placeholder'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <FaChevronDown className="BlogPosting-dropdownArrow" />
      </button>

      {open && (
        <ul id={listId} role="listbox" className="BlogPosting-dropdownMenu">
          {normalized.length === 0 ? (
            <li className="BlogPosting-dropdownEmpty">No options available</li>
          ) : (
            normalized.map((opt, idx) => {
              const isSelected = opt.value === value
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  className={`BlogPosting-dropdownOption${isSelected ? ' is-selected' : ''}${
                    idx === activeIndex ? ' is-active' : ''
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    choose(opt)
                  }}
                >
                  <span>{opt.label}</span>
                  {isSelected && <FaCheck className="BlogPosting-dropdownTick" />}
                </li>
              )
            })
          )}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Rich text editor                                                    */
/* ------------------------------------------------------------------ */
const BlogPostingEditor = ({ value, onChange, invalid, ariaLabel }) => {
  const editorRef = useRef(null)
  const savedRange = useRef(null)
  const [block, setBlock] = useState('p')
  const [formats, setFormats] = useState({})
  const [linkModal, setLinkModal] = useState(false)
  const [linkUrl, setLinkUrl] = useState('https://')

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || ''
    }
    // Sync only when external reset/hydration value replaces content cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value === ''])

  const wordTotal = countWords(value)

  const readToolbarState = () => {
    try {
      const tag = (document.queryCommandValue('formatBlock') || 'p')
        .toLowerCase()
        .replace(/[<>]/g, '')
      setBlock(BLOCK_OPTIONS.some((b) => b.value === tag) ? tag : 'p')
      setFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList'),
        left: document.queryCommandState('justifyLeft'),
        center: document.queryCommandState('justifyCenter'),
      })
    } catch {
      /* ignore selection errors */
    }
  }

  const saveSelection = () => {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRange.current = sel.getRangeAt(0).cloneRange()
    }
  }

  const restoreSelection = () => {
    const sel = window.getSelection()
    if (savedRange.current && sel) {
      sel.removeAllRanges()
      sel.addRange(savedRange.current)
    } else {
      editorRef.current?.focus()
    }
  }

  const syncHtml = () => {
    if (!editorRef.current) return
    const html = editorRef.current.innerHTML
    onChange(isHtmlEmpty(html) ? '' : html)
    readToolbarState()
  }

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, arg)
    syncHtml()
  }

  const changeBlock = (nextTag) => {
    setBlock(nextTag)
    restoreSelection()
    document.execCommand('formatBlock', false, nextTag)
    syncHtml()
  }

  const openLinkPrompt = () => {
    saveSelection()
    setLinkUrl('https://')
    setLinkModal(true)
  }

  const insertLink = (e) => {
    e.preventDefault()
    const trimmed = linkUrl.trim()
    if (!trimmed) {
      setLinkModal(false)
      return
    }
    const href = /^(https?:|mailto:|tel:)/i.test(trimmed) ? trimmed : `https://${trimmed}`
    restoreSelection()
    document.execCommand('createLink', false, href)
    setLinkModal(false)
    syncHtml()
  }

  const tools = [
    { cmd: 'bold', icon: <FaBold />, title: 'Bold', key: 'bold' },
    { cmd: 'italic', icon: <FaItalic />, title: 'Italic', key: 'italic' },
    { cmd: 'underline', icon: <FaUnderline />, title: 'Underline', key: 'underline' },
    { sep: true },
    { cmd: 'insertUnorderedList', icon: <FaListUl />, title: 'Bullet list', key: 'ul' },
    { cmd: 'insertOrderedList', icon: <FaListOl />, title: 'Numbered list', key: 'ol' },
    { sep: true },
    { cmd: 'justifyLeft', icon: <FaAlignLeft />, title: 'Align left', key: 'left' },
    { cmd: 'justifyCenter', icon: <FaAlignCenter />, title: 'Align center', key: 'center' },
  ]

  return (
    <div className={`BlogPosting-editor${invalid ? ' is-invalid' : ''}`} data-invalid={invalid || undefined}>
      <div className="BlogPosting-editorBar">
        <BlogPostingDropdown
          options={BLOCK_OPTIONS}
          value={block}
          onChange={changeBlock}
          compact
          preserveFocus
          ariaLabel="Text block style"
        />

        <span className="BlogPosting-editorSep" />

        {tools.map((t, i) =>
          t.sep ? (
            <span key={`sep-${i}`} className="BlogPosting-editorSep" />
          ) : (
            <button
              key={t.cmd}
              type="button"
              className={`BlogPosting-toolBtn${formats[t.key] ? ' is-active' : ''}`}
              title={t.title}
              aria-label={t.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => exec(t.cmd)}
            >
              {t.icon}
            </button>
          )
        )}

        <button
          type="button"
          className="BlogPosting-toolBtn"
          title="Insert link"
          aria-label="Insert link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={openLinkPrompt}
        >
          <FaLink />
        </button>

        <button
          type="button"
          className="BlogPosting-toolBtn"
          title="Clear formatting"
          aria-label="Clear formatting"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec('removeFormat')}
        >
          <FaEraser />
        </button>

        <span className="BlogPosting-wordCount">{wordTotal} words</span>
      </div>

      <div
        ref={editorRef}
        className="BlogPosting-editorBody"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        data-placeholder="Write your full Devguru journal story, incense benefits, rituals, or insights here..."
        onInput={syncHtml}
        onBlur={() => {
          saveSelection()
          syncHtml()
        }}
        onKeyUp={readToolbarState}
        onMouseUp={readToolbarState}
      />

      {linkModal && (
        <div className="BlogPosting-linkOverlay" onMouseDown={(e) => e.target === e.currentTarget && setLinkModal(false)}>
          <form className="BlogPosting-linkCard" onSubmit={insertLink}>
            <h4>Insert Link</h4>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              autoFocus
            />
            <div className="BlogPosting-linkActions">
              <button type="button" className="BlogPosting-btnGhost" onClick={() => setLinkModal(false)}>
                Cancel
              </button>
              <button type="submit" className="BlogPosting-btnGold">
                Insert
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Main Page (wrapped with key={editId} for clean Add <-> Edit reset)  */
/* ------------------------------------------------------------------ */
const BlogPostingInner = ({ editId, initialBlog }) => {
  const navigate = useNavigate()
  const isEditMode = Boolean(editId)
  const uid = useId()
  const rootRef = useRef(null)
  const fileInputRef = useRef(null)

  const [form, setForm] = useState(() =>
    initialBlog
      ? {
          title: initialBlog.title || '',
          slug: initialBlog.slug || toSlug(initialBlog.title || ''),
          excerpt: initialBlog.excerpt || '',
          content: initialBlog.content || '',
          category: initialBlog.category?._id || initialBlog.category || '',
          author: initialBlog.author || 'Devguru Editorial',
          status: initialBlog.status === 'Published' ? 'Published' : 'Draft',
          metaTitle: initialBlog.metaTitle || '',
          metaKeywords: initialBlog.metaKeywords || '',
          metaDescription: initialBlog.metaDescription || '',
        }
      : createInitialForm()
  )
  const [slugCustom, setSlugCustom] = useState(Boolean(initialBlog?.slug))
  const [tags, setTags] = useState(() =>
    Array.isArray(initialBlog?.tags) ? initialBlog.tags : []
  )
  const [tagInput, setTagInput] = useState('')
  const [cover, setCover] = useState(() =>
    initialBlog?.coverImage
      ? { url: resolveMediaUrl(initialBlog.coverImage), existingPath: initialBlog.coverImage }
      : null
  )
  const coverRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [imageError, setImageError] = useState('')

  const [categories, setCategories] = useState(() =>
    initialBlog?.category && typeof initialBlog.category === 'object' && initialBlog.category._id
      ? [{ value: initialBlog.category._id, label: initialBlog.category.name }]
      : []
  )
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [loadingBlog, setLoadingBlog] = useState(Boolean(editId && !initialBlog))
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)
  const [resetKey, setResetKey] = useState(0)

  const hydrateBlog = useCallback((blog) => {
    if (!blog) return
    const catId = blog.category?._id || blog.category || ''
    setForm({
      title: blog.title || '',
      slug: blog.slug || toSlug(blog.title || ''),
      excerpt: blog.excerpt || '',
      content: blog.content || '',
      category: catId,
      author: blog.author || 'Devguru Editorial',
      status: blog.status === 'Published' ? 'Published' : 'Draft',
      metaTitle: blog.metaTitle || '',
      metaKeywords: blog.metaKeywords || '',
      metaDescription: blog.metaDescription || '',
    })
    setSlugCustom(Boolean(blog.slug))
    setTags(Array.isArray(blog.tags) ? blog.tags : [])
    setTagInput('')
    setCover((prev) => {
      if (prev?.file && prev.url?.startsWith('blob:')) URL.revokeObjectURL(prev.url)
      return blog.coverImage
        ? { url: resolveMediaUrl(blog.coverImage), existingPath: blog.coverImage }
        : null
    })
    setErrors({})
    setImageError('')
    setResetKey((k) => k + 1)

    if (blog.category && typeof blog.category === 'object' && blog.category._id) {
      setCategories((prev) => {
        if (prev.some((c) => c.value === blog.category._id)) return prev
        return [...prev, { value: blog.category._id, label: blog.category.name }]
      })
    }
  }, [])

  // Dynamic Category fetch from /api/categories?active=true
  useEffect(() => {
    let active = true
    fetch(`${CATEGORIES_URL}?active=true`)
      .then((res) => parseJsonResponse(res, 'Failed to fetch categories'))
      .then((result) => {
        if (!active) return
        const data = Array.isArray(result.data) ? result.data : []
        setCategories((prev) => {
          const base = data.map((c) => ({ value: c._id, label: c.name }))
          const extra = prev.filter((p) => !base.some((b) => b.value === p.value))
          return [...base, ...extra]
        })
      })
      .catch((err) => {
        if (active) {
          setToast({ type: 'error', message: err?.message || 'Could not load categories' })
        }
      })
      .finally(() => {
        if (active) setCategoriesLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Fetch latest blog record when editing
  useEffect(() => {
    if (!editId) return undefined
    let active = true

    fetch(`${BLOGS_URL}/${editId}`)
      .then((res) => parseJsonResponse(res, 'Failed to load blog details'))
      .then((result) => {
        if (active && result.data) {
          hydrateBlog(result.data)
        }
      })
      .catch((err) => {
        if (active) {
          setToast({ type: 'error', message: err?.message || 'Unable to load blog for editing' })
        }
      })
      .finally(() => {
        if (active) setLoadingBlog(false)
      })

    return () => {
      active = false
    }
  }, [editId, hydrateBlog])

  useEffect(() => {
    coverRef.current = cover
  }, [cover])

  useEffect(
    () => () => {
      if (coverRef.current?.file && coverRef.current.url?.startsWith('blob:')) {
        URL.revokeObjectURL(coverRef.current.url)
      }
    },
    []
  )

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(id)
  }, [toast])

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))
  }

  const handleFile = (files) => {
    const file = files?.[0]
    if (!file) return
    setImageError('')
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setImageError('Only JPG, PNG, or WEBP images are allowed')
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Cover image must be 5MB or smaller')
      return
    }
    if (cover?.file && cover.url?.startsWith('blob:')) {
      URL.revokeObjectURL(cover.url)
    }
    setCover({
      file,
      url: URL.createObjectURL(file),
    })
  }

  const removeCover = () => {
    if (cover?.file && cover.url?.startsWith('blob:')) {
      URL.revokeObjectURL(cover.url)
    }
    setCover(null)
    setImageError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const addTag = (raw) => {
    const incoming = String(raw || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (!incoming.length) return
    setTags((prev) => {
      const next = [...prev]
      for (const t of incoming) {
        if (next.length >= MAX_TAGS) break
        if (!next.some((x) => x.toLowerCase() === t.toLowerCase())) {
          next.push(t)
        }
      }
      return next
    })
    setTagInput('')
  }

  const onTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(tagInput)
    } else if (e.key === 'Backspace' && !tagInput && tags.length) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  const resetAll = (announce = true) => {
    if (cover?.file && cover.url?.startsWith('blob:')) {
      URL.revokeObjectURL(cover.url)
    }
    setForm(createInitialForm())
    setSlugCustom(false)
    setTags([])
    setTagInput('')
    setCover(null)
    setErrors({})
    setImageError('')
    setResetKey((k) => k + 1)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (announce) setToast({ type: 'info', message: 'Form cleared' })
  }

  const validate = () => {
    const found = {}
    if (!form.title.trim()) found.title = 'Enter a blog title'
    if (isHtmlEmpty(form.content)) found.content = 'Write the blog content'
    if (!form.category) found.category = 'Select a category'
    return found
  }

  const submitBlog = async (overrideStatus = null) => {
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setTimeout(() => {
        const firstInvalid = rootRef.current?.querySelector('[data-invalid="true"]')
        firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 60)
      return
    }

    const finalStatus = overrideStatus || form.status || 'Draft'
    const finalSlug = toSlug(form.slug || form.title)
    const formData = new FormData()
    formData.append('title', form.title.trim())
    formData.append('slug', finalSlug)
    formData.append('excerpt', form.excerpt.trim())
    formData.append('content', form.content)
    formData.append('category', form.category)
    formData.append('author', form.author.trim() || 'Devguru Editorial')
    formData.append('status', finalStatus)
    formData.append('tags', JSON.stringify(tags))
    formData.append('metaTitle', form.metaTitle.trim())
    formData.append('metaKeywords', form.metaKeywords.trim())
    formData.append('metaDescription', form.metaDescription.trim())

    if (cover?.file) {
      formData.append('coverImage', cover.file)
    } else if (isEditMode && !cover) {
      formData.append('removeCoverImage', 'true')
    }

    try {
      setSubmitting(true)
      if (isEditMode) {
        const res = await fetch(`${BLOGS_URL}/${editId}`, {
          method: 'PUT',
          body: formData,
        })
        await parseJsonResponse(res, 'Failed to update blog')
        navigate('/blogs', {
          state: { toast: 'Blog updated successfully' },
        })
      } else {
        const res = await fetch(BLOGS_URL, {
          method: 'POST',
          body: formData,
        })
        await parseJsonResponse(res, 'Failed to save blog')
        setToast({
          type: 'success',
          message:
            finalStatus === 'Published'
              ? 'Blog published successfully'
              : 'Blog saved as draft',
        })
        resetAll(false)
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err?.message || 'Could not save blog. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    submitBlog()
  }

  return (
    <section className="BlogPosting" ref={rootRef}>
      <header className="BlogPosting-header">
        <div className="BlogPosting-headerLeft">
          <span className="BlogPosting-headerIcon">
            <FaBookOpen />
          </span>
          <div>
            <h1 className="BlogPosting-heading">
              {isEditMode ? 'Edit Blog' : 'Add New Blog'}
            </h1>
            <p className="BlogPosting-subheading">
              {isEditMode
                ? 'Update the blog details, category, or status and save your changes.'
                : 'Craft stories, pooja guides, and fragrance insights with dynamic categories.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="BlogPosting-backBtn"
          onClick={() => navigate('/blogs')}
        >
          <FaArrowLeft /> Manage Blogs
        </button>
      </header>

      {loadingBlog ? (
        <div className="BlogPosting-loadingCard">
          Loading blog details from database...
        </div>
      ) : (
        <form className="BlogPosting-form" onSubmit={handleSubmit} noValidate key={resetKey}>
          <div className="BlogPosting-columns">
            {/* LEFT COLUMN */}
            <div className="BlogPosting-panel">
              <div className="BlogPosting-field" data-invalid={!!errors.title || undefined}>
                <div className="BlogPosting-labelRow">
                  <label htmlFor={`${uid}-title`} className="BlogPosting-label">
                    Blog Title <span className="BlogPosting-req">*</span>
                  </label>
                  <span className="BlogPosting-counter">
                    {form.title.length}/{TITLE_MAX}
                  </span>
                </div>
                <div className={`BlogPosting-inputWrap${errors.title ? ' is-invalid' : ''}`}>
                  <span className="BlogPosting-inputIcon">
                    <FaHeading />
                  </span>
                  <input
                    id={`${uid}-title`}
                    className="BlogPosting-input"
                    type="text"
                    maxLength={TITLE_MAX}
                    placeholder="e.g. Sacred Benefits of Pure Sandalwood Agarbatti..."
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: slugCustom ? prev.slug : toSlug(nextTitle),
                      }))
                      setErrors((prev) => (prev.title ? { ...prev, title: undefined } : prev))
                    }}
                  />
                </div>
                {errors.title && <p className="BlogPosting-error">{errors.title}</p>}
              </div>

              {/* Auto Slug */}
              <div className="BlogPosting-field">
                <div className="BlogPosting-labelRow">
                  <label htmlFor={`${uid}-slug`} className="BlogPosting-label">
                    URL Slug (Auto Generated)
                  </label>
                  <button
                    type="button"
                    className="BlogPosting-inlineLink"
                    onClick={() => {
                      setSlugCustom(false)
                      setField('slug', toSlug(form.title))
                    }}
                  >
                    Auto Sync from Title
                  </button>
                </div>
                <div className="BlogPosting-inputWrap BlogPosting-slugWrap">
                  <span className="BlogPosting-inputIcon">
                    <FaGlobe />
                  </span>
                  <span className="BlogPosting-slugPrefix">/blog/</span>
                  <input
                    id={`${uid}-slug`}
                    className="BlogPosting-input"
                    type="text"
                    placeholder="auto-generated-from-title"
                    value={form.slug}
                    onChange={(e) => {
                      const cleaned = e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-\s]/g, '')
                        .replace(/\s+/g, '-')
                        .replace(/-+/g, '-')
                      setSlugCustom(Boolean(cleaned))
                      setField('slug', cleaned)
                    }}
                  />
                </div>
              </div>

              <div className="BlogPosting-field">
                <div className="BlogPosting-labelRow">
                  <label htmlFor={`${uid}-excerpt`} className="BlogPosting-label">
                    Short Summary / Excerpt
                  </label>
                  <span className="BlogPosting-counter">
                    {form.excerpt.length}/{EXCERPT_MAX}
                  </span>
                </div>
                <textarea
                  id={`${uid}-excerpt`}
                  className="BlogPosting-textarea"
                  rows={3}
                  maxLength={EXCERPT_MAX}
                  placeholder="Write a brief summary for cards and previews (auto-filled if left blank)..."
                  value={form.excerpt}
                  onChange={(e) => setField('excerpt', e.target.value)}
                />
              </div>

              <div className="BlogPosting-field" data-invalid={!!errors.content || undefined}>
                <div className="BlogPosting-labelRow">
                  <label className="BlogPosting-label">
                    Blog Content <span className="BlogPosting-req">*</span>
                  </label>
                </div>
                <BlogPostingEditor
                  key={`editor-${resetKey}-${editId}`}
                  value={form.content}
                  onChange={(html) => setField('content', html)}
                  invalid={!!errors.content}
                  ariaLabel="Blog content"
                />
                {errors.content && <p className="BlogPosting-error">{errors.content}</p>}
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="BlogPosting-panel">
              {/* Dynamic Category */}
              <div className="BlogPosting-field" data-invalid={!!errors.category || undefined}>
                <div className="BlogPosting-labelRow">
                  <label className="BlogPosting-label">
                    Category (Dynamic) <span className="BlogPosting-req">*</span>
                  </label>
                  <button
                    type="button"
                    className="BlogPosting-inlineLink"
                    onClick={() => navigate('/products/category')}
                  >
                    Manage Categories
                  </button>
                </div>
                <BlogPostingDropdown
                  options={categories}
                  value={form.category}
                  onChange={(val) => setField('category', val)}
                  placeholder={
                    categoriesLoading
                      ? 'Loading categories...'
                      : categories.length
                        ? 'Select a category'
                        : 'No active categories found'
                  }
                  icon={<FaThLarge />}
                  invalid={!!errors.category}
                  ariaLabel="Blog category"
                />
                {errors.category && <p className="BlogPosting-error">{errors.category}</p>}
              </div>

              {/* Publish Status Selector */}
              <div className="BlogPosting-field">
                <label className="BlogPosting-label">Publish Status</label>
                <div className="BlogPosting-statusPills">
                  {['Published', 'Draft'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`BlogPosting-statusPill is-${st.toLowerCase()}${
                        form.status === st ? ' is-active' : ''
                      }`}
                      onClick={() => setField('status', st)}
                    >
                      <FaFeatherAlt /> {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Author */}
              <div className="BlogPosting-field">
                <label htmlFor={`${uid}-author`} className="BlogPosting-label">
                  Author
                </label>
                <div className="BlogPosting-inputWrap">
                  <span className="BlogPosting-inputIcon">
                    <FaUserEdit />
                  </span>
                  <input
                    id={`${uid}-author`}
                    className="BlogPosting-input"
                    type="text"
                    maxLength={80}
                    placeholder="Devguru Editorial"
                    value={form.author}
                    onChange={(e) => setField('author', e.target.value)}
                  />
                </div>
              </div>

              {/* Cover Image */}
              <div className="BlogPosting-field">
                <label className="BlogPosting-label">Cover Image</label>
                {cover ? (
                  <div className="BlogPosting-coverPreview">
                    <img src={cover.url} alt="Blog cover preview" />
                    <button
                      type="button"
                      className="BlogPosting-coverRemove"
                      onClick={removeCover}
                      title="Remove cover image"
                    >
                      <FaTimes /> Remove Cover
                    </button>
                  </div>
                ) : (
                  <div
                    className={`BlogPosting-dropzone${dragging ? ' is-dragging' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragging(true)
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragging(false)
                      handleFile(e.dataTransfer.files)
                    }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FaCloudUploadAlt className="BlogPosting-dropIcon" />
                    <p>Drag &amp; drop cover image or click to browse</p>
                    <span>JPG, PNG or WEBP · Max 5MB</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={(e) => handleFile(e.target.files)}
                    />
                  </div>
                )}
                {imageError && <p className="BlogPosting-error">{imageError}</p>}
              </div>

              {/* Tags with Add Button */}
              <div className="BlogPosting-field">
                <div className="BlogPosting-labelRow">
                  <label htmlFor={`${uid}-tags`} className="BlogPosting-label">
                    Tags
                  </label>
                  <span className="BlogPosting-counter">
                    {tags.length}/{MAX_TAGS}
                  </span>
                </div>
                <div className="BlogPosting-tagInputRow">
                  <div className="BlogPosting-inputWrap">
                    <span className="BlogPosting-inputIcon">
                      <FaTags />
                    </span>
                    <input
                      id={`${uid}-tags`}
                      className="BlogPosting-input"
                      type="text"
                      value={tagInput}
                      placeholder="Type tag name (e.g. Sandalwood)..."
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={onTagKeyDown}
                    />
                  </div>
                  <button
                    type="button"
                    className="BlogPosting-tagAddBtn"
                    onClick={() => addTag(tagInput)}
                    disabled={!tagInput.trim() || tags.length >= MAX_TAGS}
                  >
                    <FaPlus /> Add
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="BlogPosting-tagsChips">
                    {tags.map((tag) => (
                      <span key={tag} className="BlogPosting-tag">
                        <FaTag />
                        {tag}
                        <button
                          type="button"
                          onClick={() => setTags((prev) => prev.filter((x) => x !== tag))}
                          aria-label={`Remove tag ${tag}`}
                        >
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SEO META SECTION */}
          <section className="BlogPosting-panel BlogPosting-seoPanel" aria-label="SEO Meta Information">
            <div className="BlogPosting-seoHead">
              <span className="BlogPosting-seoIcon">
                <FaSearch />
              </span>
              <div>
                <h2 className="BlogPosting-seoTitle">SEO Meta Details</h2>
                <p className="BlogPosting-seoSub">
                  Optimize search engine title, keywords, and meta description for this blog post.
                </p>
              </div>
            </div>

            <div className="BlogPosting-twoCol">
              <div className="BlogPosting-field">
                <div className="BlogPosting-labelRow">
                  <label htmlFor={`${uid}-metaTitle`} className="BlogPosting-label">
                    Meta Title
                  </label>
                  <span className="BlogPosting-counter">
                    {form.metaTitle.length}/{META_TITLE_MAX}
                  </span>
                </div>
                <div className="BlogPosting-inputWrap">
                  <span className="BlogPosting-inputIcon">
                    <FaHeading />
                  </span>
                  <input
                    id={`${uid}-metaTitle`}
                    className="BlogPosting-input"
                    type="text"
                    maxLength={META_TITLE_MAX}
                    placeholder="Enter SEO meta title (defaults cleanly if left blank)..."
                    value={form.metaTitle}
                    onChange={(e) => setField('metaTitle', e.target.value)}
                  />
                </div>
              </div>

              <div className="BlogPosting-field">
                <div className="BlogPosting-labelRow">
                  <label htmlFor={`${uid}-metaKeywords`} className="BlogPosting-label">
                    Meta Keywords
                  </label>
                  <span className="BlogPosting-counter">
                    {form.metaKeywords.length}/{META_KEYWORDS_MAX}
                  </span>
                </div>
                <div className="BlogPosting-inputWrap">
                  <span className="BlogPosting-inputIcon">
                    <FaTags />
                  </span>
                  <input
                    id={`${uid}-metaKeywords`}
                    className="BlogPosting-input"
                    type="text"
                    maxLength={META_KEYWORDS_MAX}
                    placeholder="e.g. pure sandalwood agarbatti, natural incense, pooja tips"
                    value={form.metaKeywords}
                    onChange={(e) => setField('metaKeywords', e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="BlogPosting-field">
              <div className="BlogPosting-labelRow">
                <label htmlFor={`${uid}-metaDesc`} className="BlogPosting-label">
                  Meta Description
                </label>
                <span className="BlogPosting-counter">
                  {form.metaDescription.length}/{META_DESC_MAX}
                </span>
              </div>
              <textarea
                id={`${uid}-metaDesc`}
                className="BlogPosting-textarea"
                rows={3}
                maxLength={META_DESC_MAX}
                placeholder="Write a compelling 140-160 character SEO description for search engines..."
                value={form.metaDescription}
                onChange={(e) => setField('metaDescription', e.target.value)}
              />
            </div>
          </section>

          <footer className="BlogPosting-footer">
            <button
              type="button"
              className="BlogPosting-btnGhost"
              onClick={() => (isEditMode ? navigate('/blogs') : resetAll(true))}
              disabled={submitting}
            >
              <FaRedoAlt /> {isEditMode ? 'Cancel' : 'Reset Form'}
            </button>

            <div className="BlogPosting-footerActions">
              <button
                type="submit"
                className="BlogPosting-btnGold"
                disabled={submitting}
              >
                <FaPaperPlane />{' '}
                {submitting
                  ? isEditMode
                    ? 'Saving Changes...'
                    : 'Saving...'
                  : isEditMode
                    ? 'Save Changes'
                    : form.status === 'Published'
                      ? 'Publish Blog'
                      : 'Save as Draft'}
              </button>
            </div>
          </footer>
        </form>
      )}

      {toast && (
        <div className={`BlogPosting-toast is-${toast.type}`} role="status">
          {toast.type === 'error' ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{toast.message}</span>
        </div>
      )}
    </section>
  )
}

const BlogPosting = () => {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit') || ''
  const stateBlog =
    editId && location.state?.blog && location.state.blog._id === editId
      ? location.state.blog
      : null

  return (
    <BlogPostingInner
      key={editId || 'new'}
      editId={editId}
      initialBlog={stateBlog}
    />
  )
}

export default BlogPosting
