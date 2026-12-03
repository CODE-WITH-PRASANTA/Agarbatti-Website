import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FaCube,
  FaArrowLeft,
  FaTag,
  FaTags,
  FaRupeeSign,
  FaPercent,
  FaShoppingCart,
  FaBoxes,
  FaLeaf,
  FaClock,
  FaMapMarkerAlt,
  FaListAlt,
  FaBold,
  FaItalic,
  FaUnderline,
  FaAlignLeft,
  FaAlignCenter,
  FaListUl,
  FaListOl,
  FaLink,
  FaImage,
  FaEraser,
  FaCloudUploadAlt,
  FaPlus,
  FaTimes,
  FaChevronDown,
  FaCheck,
  FaThLarge,
  FaRedoAlt,
  FaPaperPlane,
  FaExclamationCircle,
  FaCheckCircle,
} from 'react-icons/fa'
import './ProductPosting.css'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, '')
const PRODUCTS_URL = `${API_URL}/products`
const CATEGORIES_URL = `${API_URL}/categories`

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

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const BLOCK_OPTIONS = [
  { value: 'p', label: 'Paragraph' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'blockquote', label: 'Quote' },
]

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_IMAGES = 10
const MAX_TAGS = 10
const TITLE_MAX = 120

const initialForm = {
  title: '',
  subtitle: '',
  description: '',
  price: '',
  discount: '',
  minQty: '',
  stock: '',
  fragrance: '',
  sticks: '',
  duration: '',
  madeIn: 'Bhubaneswar, Odisha',
  howToUse: '',
  shippingPolicy: '',
  refundPolicy: '',
  specification: '',
  category: '',
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const isHtmlEmpty = (html) => {
  if (!html) return true
  if (/<img/i.test(html)) return false
  const tmp = document.createElement('div')
  tmp.innerHTML = html
  return tmp.textContent.trim().length === 0
}

const countWords = (text) => {
  const t = (text || '').trim()
  return t ? t.split(/\s+/).length : 0
}

const normalizeUrl = (url) => {
  const u = url.trim()
  if (!u) return ''
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u
  return `https://${u}`
}

/* ------------------------------------------------------------------ */
/* Generic dropdown (used for Category and the editor "Paragraph")     */
/* ------------------------------------------------------------------ */

const ProductPostingDropdown = ({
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
    () =>
      options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)),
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
    if (!normalized.length) {
      setActiveIndex(-1)
      return
    }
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
      else if (normalized.length)
        setActiveIndex((i) => Math.min(i + 1, normalized.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) openMenu()
      else if (normalized.length) setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!open) openMenu()
      else if (activeIndex >= 0 && normalized[activeIndex])
        choose(normalized[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const keepFocus = preserveFocus ? (e) => e.preventDefault() : undefined

  return (
    <div
      className={`ProductPosting-dropdown${
        compact ? ' ProductPosting-dropdown--compact' : ''
      }${invalid ? ' ProductPosting-dropdown--invalid' : ''}${
        open ? ' ProductPosting-dropdown--open' : ''
      }`}
      ref={wrapRef}
    >
      <button
        type="button"
        className="ProductPosting-dropdownTrigger"
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        onMouseDown={keepFocus}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
      >
        {icon && <span className="ProductPosting-dropdownIcon">{icon}</span>}
        <span
          className={`ProductPosting-dropdownValue${
            selected ? '' : ' ProductPosting-dropdownValue--placeholder'
          }`}
        >
          {selected ? selected.label : placeholder}
        </span>
        <FaChevronDown className="ProductPosting-dropdownChevron" />
      </button>

      {open && (
        <ul
          className="ProductPosting-dropdownMenu"
          role="listbox"
          id={listId}
        >
          {normalized.length === 0 ? (
            <li role="presentation">
              <div className="ProductPosting-dropdownOption">
                <span>{placeholder}</span>
              </div>
            </li>
          ) : (
            normalized.map((opt, i) => (
              <li key={opt.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={opt.value === value}
                  className={`ProductPosting-dropdownOption${
                    opt.value === value ? ' ProductPosting-dropdownOption--selected' : ''
                  }${i === activeIndex ? ' ProductPosting-dropdownOption--active' : ''}`}
                  onMouseDown={keepFocus}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => choose(opt)}
                >
                  <span>{opt.label}</span>
                  {opt.value === value && (
                    <FaCheck className="ProductPosting-dropdownCheck" />
                  )}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Rich text editor                                                    */
/* ------------------------------------------------------------------ */

const ProductPostingEditor = ({
  value,
  onChange,
  placeholder,
  height = 160,
  invalid = false,
  ariaLabel,
}) => {
  const editorRef = useRef(null)
  const savedRange = useRef(null)
  const fileRef = useRef(null)
  const linkInputRef = useRef(null)

  const [words, setWords] = useState(0)
  const [block, setBlock] = useState('p')
  const [active, setActive] = useState({})
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  /* set the initial html once */
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = value || ''
      setWords(countWords(editorRef.current.innerText))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sync = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    // keep the placeholder working: browsers leave a stray <br> after deleting
    if (
      !el.textContent.trim() &&
      !el.querySelector('img, li') &&
      el.innerHTML !== ''
    ) {
      el.innerHTML = ''
    }
    setWords(countWords(el.innerText))
    onChange(el.innerHTML)
  }, [onChange])

  const readState = useCallback(() => {
    const el = editorRef.current
    const sel = window.getSelection()
    if (!el || !sel || sel.rangeCount === 0) return
    if (!el.contains(sel.anchorNode)) return
    try {
      let b = (document.queryCommandValue('formatBlock') || 'p').toLowerCase()
      b = b.replace(/[<>]/g, '')
      if (!BLOCK_OPTIONS.some((o) => o.value === b)) b = 'p'
      setBlock(b)
      setActive({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList'),
        left: document.queryCommandState('justifyLeft'),
        center: document.queryCommandState('justifyCenter'),
      })
    } catch (err) {
      /* ignore – some browsers throw while selection is changing */
    }
  }, [])

  useEffect(() => {
    document.addEventListener('selectionchange', readState)
    return () => document.removeEventListener('selectionchange', readState)
  }, [readState])

  const saveRange = () => {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRange.current = sel.getRangeAt(0).cloneRange()
    }
  }

  const restoreRange = () => {
    editorRef.current?.focus()
    const sel = window.getSelection()
    if (savedRange.current && sel) {
      sel.removeAllRanges()
      sel.addRange(savedRange.current)
    }
  }

  const exec = (command, arg = null) => {
    editorRef.current?.focus()
    document.execCommand(command, false, arg)
    sync()
    readState()
  }

  const handleBlock = (val) => {
    exec('formatBlock', `<${val}>`)
    setBlock(val)
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text)
  }

  /* link popover */
  const openLink = () => {
    saveRange()
    setLinkUrl('')
    setLinkOpen((o) => !o)
  }

  useEffect(() => {
    if (linkOpen) linkInputRef.current?.focus()
  }, [linkOpen])

  const applyLink = () => {
    const url = normalizeUrl(linkUrl)
    setLinkOpen(false)
    if (!url) return
    restoreRange()
    const sel = window.getSelection()
    if (sel && sel.isCollapsed) {
      document.execCommand(
        'insertHTML',
        false,
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
      )
    } else {
      document.execCommand('createLink', false, url)
    }
    editorRef.current
      ?.querySelectorAll('a')
      .forEach((a) => {
        a.setAttribute('target', '_blank')
        a.setAttribute('rel', 'noopener noreferrer')
      })
    sync()
  }

  /* image insert */
  const openImagePicker = () => {
    saveRange()
    fileRef.current?.click()
  }

  const handleImageFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !ACCEPTED_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) return
    const reader = new FileReader()
    reader.onload = () => {
      restoreRange()
      document.execCommand('insertImage', false, reader.result)
      sync()
    }
    reader.readAsDataURL(file)
  }

  const tools = [
    { id: 'bold', icon: <FaBold />, label: 'Bold', run: () => exec('bold'), on: active.bold },
    { id: 'italic', icon: <FaItalic />, label: 'Italic', run: () => exec('italic'), on: active.italic },
    { id: 'underline', icon: <FaUnderline />, label: 'Underline', run: () => exec('underline'), on: active.underline },
    { divider: true, id: 'd1' },
    { id: 'left', icon: <FaAlignLeft />, label: 'Align left', run: () => exec('justifyLeft'), on: active.left },
    { id: 'center', icon: <FaAlignCenter />, label: 'Align center', run: () => exec('justifyCenter'), on: active.center },
    { divider: true, id: 'd2' },
    { id: 'ul', icon: <FaListUl />, label: 'Bullet list', run: () => exec('insertUnorderedList'), on: active.ul },
    { id: 'ol', icon: <FaListOl />, label: 'Numbered list', run: () => exec('insertOrderedList'), on: active.ol },
    { divider: true, id: 'd3' },
    { id: 'link', icon: <FaLink />, label: 'Insert link', run: openLink, on: linkOpen },
    { id: 'image', icon: <FaImage />, label: 'Insert image', run: openImagePicker },
    { id: 'clear', icon: <FaEraser />, label: 'Clear formatting', run: () => exec('removeFormat') },
  ]

  return (
    <div
      className={`ProductPosting-editor${
        invalid ? ' ProductPosting-editor--invalid' : ''
      }`}
    >
      <div className="ProductPosting-editorToolbar" role="toolbar" aria-label="Text formatting">
        <ProductPostingDropdown
          compact
          preserveFocus
          options={BLOCK_OPTIONS}
          value={block}
          onChange={handleBlock}
          ariaLabel="Text style"
        />

        <span className="ProductPosting-editorDivider" />

        {tools.map((tool) =>
          tool.divider ? (
            <span key={tool.id} className="ProductPosting-editorDivider" />
          ) : (
            <button
              key={tool.id}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              aria-pressed={!!tool.on}
              className={`ProductPosting-editorTool${
                tool.on ? ' ProductPosting-editorTool--on' : ''
              }`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={tool.run}
            >
              {tool.icon}
            </button>
          )
        )}

        {linkOpen && (
          <div className="ProductPosting-linkPopover">
            <input
              ref={linkInputRef}
              type="text"
              className="ProductPosting-linkInput"
              placeholder="Paste or type a link"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  applyLink()
                }
                if (e.key === 'Escape') setLinkOpen(false)
              }}
            />
            <button
              type="button"
              className="ProductPosting-linkApply"
              onClick={applyLink}
            >
              Add link
            </button>
          </div>
        )}
      </div>

      <div className="ProductPosting-editorBody" style={{ height }}>
        <div
          ref={editorRef}
          className="ProductPosting-editorContent"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel}
          data-placeholder={placeholder}
          onInput={sync}
          onBlur={() => {
            saveRange()
            sync()
          }}
          onKeyUp={readState}
          onMouseUp={readState}
          onPaste={handlePaste}
          spellCheck
        />
      </div>

      <div className="ProductPosting-editorFooter">
        {words} {words === 1 ? 'word' : 'words'}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="ProductPosting-hiddenInput"
        onChange={handleImageFile}
        tabIndex={-1}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const ProductPostingField = ({
  label,
  required,
  error,
  htmlFor,
  counter,
  children,
  className = '',
}) => (
  <div
    className={`ProductPosting-field ${className}`}
    data-invalid={error ? 'true' : undefined}
  >
    <div className="ProductPosting-labelRow">
      <label className="ProductPosting-label" htmlFor={htmlFor}>
        {label}
        {required && <span className="ProductPosting-required"> *</span>}
      </label>
      {counter}
    </div>
    {children}
    {error && (
      <p className="ProductPosting-error" role="alert">
        <FaExclamationCircle className="ProductPosting-errorIcon" />
        {error}
      </p>
    )}
  </div>
)

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

const ProductPosting = ({ onSubmit, onBack }) => {
  const rootRef = useRef(null)
  const fileInputRef = useRef(null)
  const imagesRef = useRef([])
  const uid = useId()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const editId = searchParams.get('id') || location.state?.product?._id || ''
  const isEditMode = Boolean(editId)

  const [form, setForm] = useState(initialForm)
  const [images, setImages] = useState([])
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState({})
  const [imageError, setImageError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [toast, setToast] = useState(null)
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const hydrateProduct = useCallback((product) => {
    if (!product) return
    setForm({
      title: product.title || '',
      subtitle: product.subtitle || '',
      description: product.description || '',
      price: product.price !== undefined ? String(product.price) : '',
      discount: product.discount !== undefined ? String(product.discount) : '',
      minQty:
        product.minOrderQuantity !== undefined
          ? String(product.minOrderQuantity)
          : '',
      stock: product.stock !== undefined ? String(product.stock) : '',
      fragrance: product.fragrance || '',
      sticks: product.sticks || '',
      duration: product.duration || '',
      madeIn: product.madeIn || 'Bhubaneswar, Odisha',
      howToUse: product.howToUse || '',
      shippingPolicy: product.shippingPolicy || '',
      refundPolicy: product.refundPolicy || '',
      specification: product.specification || '',
      category: product.category?._id || product.category || '',
    })
    setTags(Array.isArray(product.tags) ? product.tags : [])
    setImages(
      Array.isArray(product.images)
        ? product.images.map((imgPath, idx) => ({
            id: `existing-${idx}-${imgPath}`,
            path: imgPath,
            url: resolveMediaUrl(imgPath),
            isExisting: true,
          }))
        : []
    )
    setErrors({})
    setImageError('')
    setResetKey((k) => k + 1)

    if (product.category && typeof product.category === 'object' && product.category._id) {
      setCategories((prev) => {
        if (prev.some((c) => c.value === product.category._id)) return prev
        return [
          ...prev,
          { value: product.category._id, label: product.category.name },
        ]
      })
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadCategories = async () => {
      try {
        setCategoriesLoading(true)
        const res = await fetch(`${CATEGORIES_URL}?active=true`)
        const result = await parseJsonResponse(res, 'Failed to fetch categories')
        const data = Array.isArray(result.data) ? result.data : []
        if (!active) return
        setCategories((prev) => {
          const base = data.map((cat) => ({ value: cat._id, label: cat.name }))
          const extra = prev.filter((p) => !base.some((b) => b.value === p.value))
          return [...base, ...extra]
        })
      } catch (err) {
        if (!active) return
        setToast({
          type: 'error',
          message: err?.message || 'Could not load categories',
        })
      } finally {
        if (active) setCategoriesLoading(false)
      }
    }
    loadCategories()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!editId) {
      imagesRef.current.forEach((img) => {
        if (img.file && img.url?.startsWith('blob:')) {
          URL.revokeObjectURL(img.url)
        }
      })
      setForm(initialForm)
      setImages([])
      setTags([])
      setTagInput('')
      setErrors({})
      setImageError('')
      setResetKey((k) => k + 1)
      return undefined
    }

    let active = true
    const stateProduct =
      location.state?.product && location.state.product._id === editId
        ? location.state.product
        : null
    if (stateProduct) {
      hydrateProduct(stateProduct)
    }

    const loadProduct = async () => {
      try {
        if (!stateProduct) setLoadingProduct(true)
        const res = await fetch(`${PRODUCTS_URL}/${editId}`)
        const result = await parseJsonResponse(res, 'Failed to fetch product details')
        const product = result.data
        if (!active) return
        hydrateProduct(product)
      } catch (err) {
        if (!active) return
        setToast({
          type: 'error',
          message: err?.message || 'Could not load product details',
        })
      } finally {
        if (active) setLoadingProduct(false)
      }
    }
    loadProduct()

    return () => {
      active = false
    }
  }, [editId, hydrateProduct, location.state])

  imagesRef.current = images

  useEffect(
    () => () =>
      imagesRef.current.forEach((img) => {
        if (img.file && img.url?.startsWith('blob:')) {
          URL.revokeObjectURL(img.url)
        }
      }),
    []
  )

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(id)
  }, [toast])

  const setField = (name, val) => {
    setForm((f) => ({ ...f, [name]: val }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }

  const blockBadKeys = (e) => {
    if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault()
  }

  /* ---------- images ---------- */
  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || [])
    if (!incoming.length) return

    const problems = []
    const accepted = []
    let room = MAX_IMAGES - imagesRef.current.length

    incoming.forEach((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        problems.push(`${file.name}: only JPG, PNG or WEBP allowed`)
      } else if (file.size > MAX_IMAGE_SIZE) {
        problems.push(`${file.name}: larger than 5MB`)
      } else if (room <= 0) {
        problems.push(`Maximum ${MAX_IMAGES} images`)
      } else {
        room -= 1
        accepted.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          url: URL.createObjectURL(file),
        })
      }
    })

    if (accepted.length) {
      setImages((prev) => [...prev, ...accepted])
      setErrors((e) => (e.images ? { ...e, images: undefined } : e))
    }
    setImageError([...new Set(problems)].slice(0, 2).join(' • '))
  }

  const removeImage = (id) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id)
      if (target) URL.revokeObjectURL(target.url)
      return prev.filter((i) => i.id !== id)
    })
    setImageError('')
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  /* ---------- tags ---------- */
  const addTag = (raw) => {
    const t = raw.trim().replace(/,+$/, '').trim()
    if (!t) return
    setTags((prev) => {
      if (prev.length >= MAX_TAGS) return prev
      if (prev.some((x) => x.toLowerCase() === t.toLowerCase())) return prev
      return [...prev, t]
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

  /* ---------- validate + submit ---------- */
  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Enter a product title'
    if (isHtmlEmpty(form.description)) e.description = 'Write a product description'
    if (form.price === '' || Number(form.price) <= 0) e.price = 'Enter a price above 0'
    if (form.discount !== '' && (Number(form.discount) < 0 || Number(form.discount) > 100))
      e.discount = 'Discount must be between 0 and 100'
    if (form.minQty === '' || Number(form.minQty) < 1) e.minQty = 'Minimum quantity must be at least 1'
    if (isHtmlEmpty(form.shippingPolicy)) e.shippingPolicy = 'Add a shipping policy'
    if (isHtmlEmpty(form.refundPolicy)) e.refundPolicy = 'Add a refund policy'
    if (isHtmlEmpty(form.specification)) e.specification = 'Add product specifications'
    if (!images.length) e.images = 'Upload at least one product image'
    if (!form.category) e.category = 'Select a category'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const found = validate()
    setErrors(found)

    if (Object.keys(found).length) {
      setTimeout(() => {
        const first = rootRef.current?.querySelector('[data-invalid="true"]')
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 60)
      return
    }

    const formData = new FormData()
    formData.append('title', form.title.trim())
    formData.append('subtitle', form.subtitle.trim())
    formData.append('description', form.description)
    formData.append('price', String(Number(form.price)))
    formData.append(
      'discount',
      String(form.discount === '' ? 0 : Number(form.discount))
    )
    formData.append('minOrderQuantity', String(Number(form.minQty)))
    formData.append(
      'stock',
      String(form.stock === '' ? 0 : Number(form.stock))
    )
    formData.append('fragrance', form.fragrance.trim())
    formData.append('sticks', form.sticks.trim())
    formData.append('duration', form.duration.trim())
    formData.append('madeIn', form.madeIn.trim() || 'Bhubaneswar, Odisha')
    formData.append('howToUse', form.howToUse.trim())
    formData.append('shippingPolicy', form.shippingPolicy)
    formData.append('refundPolicy', form.refundPolicy)
    formData.append('specification', form.specification)
    formData.append('tags', JSON.stringify(tags))
    formData.append('category', form.category)

    if (isEditMode) {
      const existingImages = images
        .filter((i) => i.isExisting && i.path)
        .map((i) => i.path)
      formData.append('existingImages', JSON.stringify(existingImages))
    }

    images.forEach((i) => {
      if (i.file) formData.append('images', i.file)
    })

    try {
      setSubmitting(true)
      if (onSubmit) {
        await onSubmit({
          title: form.title.trim(),
          description: form.description,
          price: Number(form.price),
          discount: form.discount === '' ? 0 : Number(form.discount),
          minOrderQuantity: Number(form.minQty),
          shippingPolicy: form.shippingPolicy,
          refundPolicy: form.refundPolicy,
          specification: form.specification,
          tags,
          category: form.category,
          images: images.map((i) => i.file || i.path),
        })
        setToast({ type: 'success', message: 'Product submitted successfully' })
        resetAll(false)
      } else if (isEditMode) {
        const res = await fetch(`${PRODUCTS_URL}/${editId}`, {
          method: 'PUT',
          body: formData,
        })
        await parseJsonResponse(res, 'Failed to update product')
        navigate('/products', {
          state: { toast: 'Product updated successfully' },
        })
      } else {
        const res = await fetch(PRODUCTS_URL, {
          method: 'POST',
          body: formData,
        })
        await parseJsonResponse(res, 'Failed to save product')
        setToast({ type: 'success', message: 'Product saved to database' })
        resetAll(false)
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err?.message || 'Could not submit the product. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const resetAll = (announce = true) => {
    images.forEach((i) => {
      if (i.file && i.url?.startsWith('blob:')) {
        URL.revokeObjectURL(i.url)
      }
    })
    setForm(initialForm)
    setImages([])
    setTags([])
    setTagInput('')
    setErrors({})
    setImageError('')
    setResetKey((k) => k + 1)
    if (announce) setToast({ type: 'info', message: 'Form cleared' })
  }

  const wordsOfTitle = form.title.length

  return (
    <section className="ProductPosting" ref={rootRef}>
      {/* Header */}
      <header className="ProductPosting-header">
        <div className="ProductPosting-headerLeft">
          <span className="ProductPosting-headerIcon">
            <FaCube />
          </span>
          <div className="ProductPosting-headerText">
            <h1 className="ProductPosting-heading">
              {isEditMode ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="ProductPosting-subheading">
              {isEditMode
                ? 'Update the product details below and save your changes.'
                : 'Fill in the details below to add a new product to your store.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="ProductPosting-backBtn"
          onClick={onBack || (() => navigate('/products'))}
        >
          <FaArrowLeft className="ProductPosting-backIcon" />
          Back to Products
        </button>
      </header>

      <form
        className="ProductPosting-form"
        onSubmit={handleSubmit}
        noValidate
        key={resetKey}
      >
        <div className="ProductPosting-columns">
          {/* ================= LEFT ================= */}
          <div className="ProductPosting-panel ProductPosting-panel--left">
            <ProductPostingField
              label="Product Title"
              required
              htmlFor={`${uid}-title`}
              error={errors.title}
              counter={
                <span className="ProductPosting-counter">
                  {wordsOfTitle}/{TITLE_MAX}
                </span>
              }
            >
              <div
                className={`ProductPosting-inputWrap ProductPosting-inputWrap--violet${
                  errors.title ? ' ProductPosting-inputWrap--invalid' : ''
                }`}
              >
                <span className="ProductPosting-inputIcon">
                  <FaTag />
                </span>
                <input
                  id={`${uid}-title`}
                  className="ProductPosting-input"
                  type="text"
                  maxLength={TITLE_MAX}
                  placeholder="Enter product title..."
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                />
              </div>
            </ProductPostingField>

            <ProductPostingField
              label="Subtitle"
              htmlFor={`${uid}-subtitle`}
            >
              <div className="ProductPosting-inputWrap ProductPosting-inputWrap--violet">
                <span className="ProductPosting-inputIcon">
                  <FaListAlt />
                </span>
                <input
                  id={`${uid}-subtitle`}
                  className="ProductPosting-input"
                  type="text"
                  maxLength={160}
                  placeholder="e.g. Premium Agarbatti Collection"
                  value={form.subtitle}
                  onChange={(e) => setField('subtitle', e.target.value)}
                />
              </div>
            </ProductPostingField>

            <ProductPostingField
              label="Description"
              required
              error={errors.description}
            >
              <ProductPostingEditor
                key={`desc-${resetKey}`}
                value={form.description}
                onChange={(html) => setField('description', html)}
                placeholder="Write product description here..."
                height={190}
                invalid={!!errors.description}
                ariaLabel="Product description"
              />
            </ProductPostingField>

            <div className="ProductPosting-twoCol">
              <ProductPostingField
                label="Price (₹)"
                required
                htmlFor={`${uid}-price`}
                error={errors.price}
              >
                <div
                  className={`ProductPosting-inputWrap ProductPosting-inputWrap--amber${
                    errors.price ? ' ProductPosting-inputWrap--invalid' : ''
                  }`}
                >
                  <span className="ProductPosting-inputIcon">
                    <FaRupeeSign />
                  </span>
                  <input
                    id={`${uid}-price`}
                    className="ProductPosting-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    placeholder="Enter price..."
                    value={form.price}
                    onKeyDown={blockBadKeys}
                    onChange={(e) => setField('price', e.target.value)}
                  />
                </div>
              </ProductPostingField>

              <ProductPostingField
                label="Discount (%)"
                htmlFor={`${uid}-discount`}
                error={errors.discount}
              >
                <div
                  className={`ProductPosting-inputWrap ProductPosting-inputWrap--amber${
                    errors.discount ? ' ProductPosting-inputWrap--invalid' : ''
                  }`}
                >
                  <span className="ProductPosting-inputIcon">
                    <FaPercent />
                  </span>
                  <input
                    id={`${uid}-discount`}
                    className="ProductPosting-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="Enter discount %..."
                    value={form.discount}
                    onKeyDown={blockBadKeys}
                    onChange={(e) => setField('discount', e.target.value)}
                  />
                </div>
              </ProductPostingField>
            </div>

            <div className="ProductPosting-twoCol">
              <ProductPostingField
                label="Minimum Order Quantity"
                required
                htmlFor={`${uid}-minqty`}
                error={errors.minQty}
              >
                <div
                  className={`ProductPosting-inputWrap ProductPosting-inputWrap--amber${
                    errors.minQty ? ' ProductPosting-inputWrap--invalid' : ''
                  }`}
                >
                  <span className="ProductPosting-inputIcon">
                    <FaShoppingCart />
                  </span>
                  <input
                    id={`${uid}-minqty`}
                    className="ProductPosting-input"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    placeholder="Enter minimum quantity..."
                    value={form.minQty}
                    onKeyDown={blockBadKeys}
                    onChange={(e) => setField('minQty', e.target.value)}
                  />
                </div>
              </ProductPostingField>

              <ProductPostingField
                label="Stock Quantity"
                htmlFor={`${uid}-stock`}
              >
                <div className="ProductPosting-inputWrap ProductPosting-inputWrap--amber">
                  <span className="ProductPosting-inputIcon">
                    <FaBoxes />
                  </span>
                  <input
                    id={`${uid}-stock`}
                    className="ProductPosting-input"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    placeholder="e.g. 100"
                    value={form.stock}
                    onKeyDown={blockBadKeys}
                    onChange={(e) => setField('stock', e.target.value)}
                  />
                </div>
              </ProductPostingField>
            </div>

            <div className="ProductPosting-twoCol">
              <ProductPostingField
                label="Fragrance"
                htmlFor={`${uid}-fragrance`}
              >
                <div className="ProductPosting-inputWrap ProductPosting-inputWrap--violet">
                  <span className="ProductPosting-inputIcon">
                    <FaLeaf />
                  </span>
                  <input
                    id={`${uid}-fragrance`}
                    className="ProductPosting-input"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. Sandalwood, Rose"
                    value={form.fragrance}
                    onChange={(e) => setField('fragrance', e.target.value)}
                  />
                </div>
              </ProductPostingField>

              <ProductPostingField
                label="Total Sticks"
                htmlFor={`${uid}-sticks`}
              >
                <div className="ProductPosting-inputWrap ProductPosting-inputWrap--violet">
                  <span className="ProductPosting-inputIcon">
                    <FaCube />
                  </span>
                  <input
                    id={`${uid}-sticks`}
                    className="ProductPosting-input"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. 100 Sticks"
                    value={form.sticks}
                    onChange={(e) => setField('sticks', e.target.value)}
                  />
                </div>
              </ProductPostingField>
            </div>

            <div className="ProductPosting-twoCol">
              <ProductPostingField
                label="Burning Time"
                htmlFor={`${uid}-duration`}
              >
                <div className="ProductPosting-inputWrap ProductPosting-inputWrap--amber">
                  <span className="ProductPosting-inputIcon">
                    <FaClock />
                  </span>
                  <input
                    id={`${uid}-duration`}
                    className="ProductPosting-input"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. 45 minutes"
                    value={form.duration}
                    onChange={(e) => setField('duration', e.target.value)}
                  />
                </div>
              </ProductPostingField>

              <ProductPostingField
                label="Made In"
                htmlFor={`${uid}-madein`}
              >
                <div className="ProductPosting-inputWrap ProductPosting-inputWrap--amber">
                  <span className="ProductPosting-inputIcon">
                    <FaMapMarkerAlt />
                  </span>
                  <input
                    id={`${uid}-madein`}
                    className="ProductPosting-input"
                    type="text"
                    maxLength={100}
                    placeholder="e.g. Bhubaneswar, Odisha"
                    value={form.madeIn}
                    onChange={(e) => setField('madeIn', e.target.value)}
                  />
                </div>
              </ProductPostingField>
            </div>

            <ProductPostingField
              label="How to Use (one step per line)"
              htmlFor={`${uid}-howtouse`}
            >
              <textarea
                id={`${uid}-howtouse`}
                className="ProductPosting-input"
                rows={3}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '14px',
                  border: '1px solid var(--pp-line)',
                  background: 'var(--pp-cream)',
                  resize: 'vertical',
                }}
                placeholder="Place the stick in a holder.&#10;Light the tip and blow out gently."
                value={form.howToUse}
                onChange={(e) => setField('howToUse', e.target.value)}
              />
            </ProductPostingField>

            <ProductPostingField
              label="Shipping Policy"
              required
              error={errors.shippingPolicy}
            >
              <ProductPostingEditor
                key={`ship-${resetKey}`}
                value={form.shippingPolicy}
                onChange={(html) => setField('shippingPolicy', html)}
                placeholder="Enter shipping policy..."
                height={140}
                invalid={!!errors.shippingPolicy}
                ariaLabel="Shipping policy"
              />
            </ProductPostingField>

            <ProductPostingField
              label="Refund Policy"
              required
              error={errors.refundPolicy}
            >
              <ProductPostingEditor
                key={`refund-${resetKey}`}
                value={form.refundPolicy}
                onChange={(html) => setField('refundPolicy', html)}
                placeholder="Enter refund policy..."
                height={140}
                invalid={!!errors.refundPolicy}
                ariaLabel="Refund policy"
              />
            </ProductPostingField>
          </div>

          {/* ================= RIGHT ================= */}
          <div className="ProductPosting-panel ProductPosting-panel--right">
            <ProductPostingField
              label="Product Images"
              required
              error={errors.images}
            >
              <div
                className={`ProductPosting-dropzone${
                  dragging ? ' ProductPosting-dropzone--active' : ''
                }${errors.images ? ' ProductPosting-dropzone--invalid' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Upload product images"
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
                onDragEnter={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  setDragging(false)
                }}
                onDrop={onDrop}
              >
                <span className="ProductPosting-dropIcon">
                  <FaCloudUploadAlt />
                </span>
                <p className="ProductPosting-dropTitle">Drag &amp; drop images here</p>
                <p className="ProductPosting-dropSub">or click to browse</p>
                <p className="ProductPosting-dropHint">
                  Supports: JPG, PNG, WEBP (Max 5MB each)
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_TYPES.join(',')}
                className="ProductPosting-hiddenInput"
                tabIndex={-1}
                onChange={(e) => {
                  addFiles(e.target.files)
                  e.target.value = ''
                }}
              />

              {imageError && (
                <p className="ProductPosting-error" role="alert">
                  <FaExclamationCircle className="ProductPosting-errorIcon" />
                  {imageError}
                </p>
              )}

              {images.length > 0 && (
                <div className="ProductPosting-thumbRow">
                  <ul className="ProductPosting-thumbs">
                    {images.map((img, i) => (
                      <li key={img.id} className="ProductPosting-thumb">
                        <img
                          className="ProductPosting-thumbImg"
                          src={img.url}
                          alt={`Product ${i + 1}`}
                        />
                        {i === 0 && (
                          <span className="ProductPosting-thumbCover">Cover</span>
                        )}
                        <button
                          type="button"
                          className="ProductPosting-thumbRemove"
                          aria-label={`Remove image ${i + 1}`}
                          onClick={() => removeImage(img.id)}
                        >
                          <FaTimes />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="ProductPosting-addMore"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FaPlus className="ProductPosting-addMoreIcon" />
                    Add More Images
                  </button>
                </div>
              )}
            </ProductPostingField>

            <ProductPostingField
              label="Specification"
              required
              error={errors.specification}
            >
              <ProductPostingEditor
                key={`spec-${resetKey}`}
                value={form.specification}
                onChange={(html) => setField('specification', html)}
                placeholder="Enter product specifications..."
                height={210}
                invalid={!!errors.specification}
                ariaLabel="Product specification"
              />
            </ProductPostingField>

            <ProductPostingField
              label="Tags"
              htmlFor={`${uid}-tags`}
              counter={
                <span className="ProductPosting-counter">
                  {tags.length}/{MAX_TAGS}
                </span>
              }
            >
              <div className="ProductPosting-inputWrap ProductPosting-inputWrap--amber">
                <span className="ProductPosting-inputIcon">
                  <FaTags />
                </span>
                <input
                  id={`${uid}-tags`}
                  className="ProductPosting-input"
                  type="text"
                  placeholder={
                    tags.length >= MAX_TAGS
                      ? 'Tag limit reached'
                      : 'Add tags (e.g. premium, sandalwood, temple...)'
                  }
                  value={tagInput}
                  disabled={tags.length >= MAX_TAGS}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={onTagKeyDown}
                  onBlur={() => addTag(tagInput)}
                />
              </div>

              {tags.length > 0 && (
                <ul className="ProductPosting-tagList">
                  {tags.map((tag) => (
                    <li key={tag} className="ProductPosting-tag">
                      {tag}
                      <button
                        type="button"
                        className="ProductPosting-tagRemove"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() =>
                          setTags((prev) => prev.filter((t) => t !== tag))
                        }
                      >
                        <FaTimes />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </ProductPostingField>

            <ProductPostingField
              label="Category"
              required
              error={errors.category}
            >
              <ProductPostingDropdown
                options={categories}
                value={form.category}
                onChange={(val) => setField('category', val)}
                placeholder={
                  categoriesLoading
                    ? 'Loading categories...'
                    : categories.length
                    ? 'Select Category'
                    : 'No categories available'
                }
                icon={<FaThLarge />}
                invalid={!!errors.category}
                ariaLabel="Category"
              />
            </ProductPostingField>

            <div className="ProductPosting-actions">
              <button
                type="button"
                className="ProductPosting-resetBtn"
                onClick={() => resetAll(true)}
                disabled={submitting}
              >
                <FaRedoAlt className="ProductPosting-btnIcon" />
                Reset Form
              </button>

              <button
                type="submit"
                className="ProductPosting-submitBtn"
                disabled={submitting || loadingProduct}
              >
                {submitting ? (
                  <>
                    <span className="ProductPosting-spinner" aria-hidden="true" />
                    {isEditMode ? 'Updating...' : 'Submitting...'}
                  </>
                ) : (
                  <>
                    <FaPaperPlane className="ProductPosting-btnIcon" />
                    {isEditMode ? 'Update Product' : 'Submit Product'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {toast &&
        createPortal(
        <div
          className={`ProductPosting-toast ProductPosting-toast--${toast.type}`}
          role="status"
        >
          {toast.type === 'error' ? <FaExclamationCircle /> : <FaCheckCircle />}
          <span>{toast.message}</span>
          <button
            type="button"
            className="ProductPosting-toastClose"
            aria-label="Dismiss"
            onClick={() => setToast(null)}
          >
            <FaTimes />
          </button>
        </div>,
          document.body
        )}
    </section>
  )
}

export default ProductPosting