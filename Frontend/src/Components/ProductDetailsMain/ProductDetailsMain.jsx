import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import "./ProductDetailsMain.css";
import {
  ACCOUNT_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  MAX_CART_ITEM_QTY,
  getCartQtyMap,
  updateProductCartQty,
} from "../../utils/cart";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const BACKEND_ORIGIN = API_URL.replace(/\/api$/i, "");

const resolveMediaUrl = (path) => {
  if (!path) return "";
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${BACKEND_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
};

const toProductSlug = (name) =>
  String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const mapProduct = (p) => {
  const listPrice = Number(p.price) || 0;
  const discount = Number(p.discount) || 0;
  const sellingPrice = Math.round(listPrice * (1 - discount / 100));
  const rawImages = Array.isArray(p.images) ? p.images : [];
  const gallery = rawImages.map((imgPath, index) => ({
    id: index + 1,
    src: resolveMediaUrl(imgPath),
    label: index === 0 ? "Main view" : `View ${index + 1}`,
    alt: `${p.title} - view ${index + 1}`,
  }));

  return {
    id: p._id,
    _id: p._id,
    slug: p.slug || toProductSlug(p.title),
    name: p.title || "",
    category: p.category?.name || "",
    categoryId: p.category?._id || "",
    subtitle: p.subtitle || "",
    description: p.description || "",
    specification: p.specification || "",
    shippingPolicy: p.shippingPolicy || "",
    refundPolicy: p.refundPolicy || "",
    image: gallery[0]?.src || "",
    gallery,
    price: sellingPrice,
    oldPrice: listPrice,
    discount,
    minOrderQuantity: Number(p.minOrderQuantity) || 0,
    stock: Math.max(0, Number(p.stock ?? 0)),
    maxQty: Number(p.stock) > 0 ? Number(p.stock) : 0,
    sticks: p.sticks || "",
    duration: p.duration || "",
    fragrance: p.fragrance || "",
    madeIn: p.madeIn || "",
    howToUse: p.howToUse || "",
    tags: Array.isArray(p.tags) ? p.tags : [],
    isBestSeller: Boolean(p.isBestSeller),
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    status: p.status || "",
  };
};

const sanitizeHtml = (html) => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc
    .querySelectorAll("script, style, iframe, object, embed, link, meta")
    .forEach((n) => n.remove());
  doc.body.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith("on") || /javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
};

const stripHtml = (html) => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

const formatPrice = (value) => `₹${value.toLocaleString("en-IN")}`;

/* ---------------------------------------------------------
   SMALL ICON SET (inline SVG)
--------------------------------------------------------- */
const paths = {
  lotus: (
    <>
      <path d="M12 20c-3.5 0-7-2.2-8.5-6 2.6.2 4.6 1 6 2.4" />
      <path d="M12 20c3.5 0 7-2.2 8.5-6-2.6.2-4.6 1-6 2.4" />
      <path d="M12 20c-2.6-2-3.8-4.6-3.8-7.4 0-2.4 1.5-4.6 3.8-6.6 2.3 2 3.8 4.2 3.8 6.6 0 2.8-1.2 5.4-3.8 7.4z" />
      <path d="M6.2 9.5c1.5.4 2.8 1.2 3.8 2.4M17.8 9.5c-1.5.4-2.8 1.2-3.8 2.4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5.5c0 4.3-2.9 7.7-7 9.5-4.1-1.8-7-5.2-7-9.5V6l7-3z" />
      <path d="M9 12l2.2 2.2L15.5 10" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v4.5l3 2" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2.4l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.2" />
      <circle cx="9.5" cy="19.2" r="1.3" />
      <circle cx="17" cy="19.2" r="1.3" />
    </>
  ),
  bolt: <path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" />,
  heart: <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" />,
  left: <path d="M14.5 6l-6 6 6 6" />,
  right: <path d="M9.5 6l6 6-6 6" />,
  up: <path d="M6 14.5l6-6 6 6" />,
  down: <path d="M6 9.5l6 6 6-6" />,
  arrow: <path d="M4.5 12h15M13.5 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  "zoom-in": (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" />
    </>
  ),
  "zoom-out": (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M7.5 10.5h6" />
    </>
  ),
  tag: (
    <>
      <path d="M3.5 12.5V4.5h8l9 9-8 8-9-9z" />
      <circle cx="8" cy="9" r="1.2" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  gift: (
    <>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v8h14v-8M12 8v12" />
      <path d="M12 8c-1.2-3.5-5-4-5-1.6C7 8 9.5 8 12 8zM12 8c1.2-3.5 5-4 5-1.6C17 8 14.5 8 12 8z" />
    </>
  ),
};

const Icon = ({ name, size = 22 }) => {
  const node = name === "heart-fill" ? paths.heart : paths[name];
  if (!node) return null;
  const heavy = ["left", "right", "up", "down", "arrow", "close"].includes(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "heart-fill" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={name === "check" ? 2.2 : heavy ? 2 : 1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {node}
    </svg>
  );
};

/* Star rating with partial fill */
const Stars = ({ value, size = 16 }) => (
  <span
    className="ProductDetailsMainStars"
    style={{ "--ProductDetailsMainStarSize": `${size}px` }}
    role="img"
    aria-label={`${value} out of 5 stars`}
  >
    <span className="ProductDetailsMainStarsEmpty">★★★★★</span>
    <span className="ProductDetailsMainStarsFill" style={{ width: `${(value / 5) * 100}%` }}>
      ★★★★★
    </span>
  </span>
);

const WISHLIST_KEY = WISHLIST_STORAGE_KEY;

const readStoredList = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readStoredAccount = () => {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const EMPTY_BREAKDOWN = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

const ProductDetailsContent = ({ product, relatedList }) => {
  const mainMaxQty =
    product.stock > 0
      ? Math.min(MAX_CART_ITEM_QTY, product.stock)
      : MAX_CART_ITEM_QTY;
  const isInactive = product.status === "Inactive";

  const [activeIndex, setActiveIndex] = useState(0);
  const [wishlisted, setWishlisted] = useState(() =>
    readStoredList(WISHLIST_KEY).some((item) => item.id === product.id)
  );
  const [activeTab, setActiveTab] = useState("description");
  const [notification, setNotification] = useState("");
  const [relatedWishlist, setRelatedWishlist] = useState(() =>
    readStoredList(WISHLIST_KEY).map((item) => item.id)
  );
  const [cartQtyMap, setCartQtyMap] = useState(() => getCartQtyMap());
  const [publishedReviews, setPublishedReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(() => ({
    rating: Number(product.rating) || 0,
    reviews: Number(product.reviews) || 0,
    breakdown: { ...EMPTY_BREAKDOWN },
    loaded: false,
  }));
  const [reviewForm, setReviewForm] = useState(() => {
    const acct = readStoredAccount();
    return {
      name: acct?.name || "",
      email: acct?.email || "",
      rating: 5,
      title: "",
      comment: "",
    };
  });
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  useEffect(() => {
    if (!API_URL || (!product.id && !product.slug)) return undefined;
    let active = true;
    const key = product.id || product.slug;
    fetch(`${API_URL}/product-reviews/product/${encodeURIComponent(key)}`)
      .then((res) => res.json().catch(() => null).then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active || !ok || !json?.success) return;
        setPublishedReviews(Array.isArray(json.data) ? json.data : []);
        if (json.stats) {
          setReviewStats({
            rating: Number(json.stats.rating) || 0,
            reviews: Number(json.stats.reviews) || 0,
            breakdown: json.stats.breakdown || { ...EMPTY_BREAKDOWN },
            loaded: true,
          });
        }
      })
      .catch(() => {
        /* ignore offline error */
      });
    return () => {
      active = false;
    };
  }, [product.id, product.slug]);

  useEffect(() => {
    const syncStore = () => {
      const wishIds = readStoredList(WISHLIST_KEY).map((item) => item.id);
      setRelatedWishlist(wishIds);
      setWishlisted(wishIds.includes(product.id));
      setCartQtyMap(getCartQtyMap());
    };
    window.addEventListener("devguru-store-updated", syncStore);
    window.addEventListener("storage", syncStore);
    return () => {
      window.removeEventListener("devguru-store-updated", syncStore);
      window.removeEventListener("storage", syncStore);
    };
  }, [product.id]);

  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [lightboxOrigin, setLightboxOrigin] = useState({ x: 50, y: 50 });

  const notificationTimer = useRef(null);
  const thumbsRef = useRef(null);
  const closeButtonRef = useRef(null);
  const lastFocused = useRef(null);
  const touchStartX = useRef(null);

  const gallery = useMemo(() => {
    if (Array.isArray(product.gallery) && product.gallery.length > 0) {
      return product.gallery;
    }
    return [{ id: 1, src: product.image, label: "Product view", alt: product.name }];
  }, [product]);

  const specs = useMemo(() => {
    const rows = [];
    if (product.category) rows.push(["Category", product.category]);
    if (product.fragrance) rows.push(["Fragrance", product.fragrance]);
    if (product.sticks) rows.push(["Total Sticks", product.sticks]);
    if (product.duration) rows.push(["Burning Time", product.duration]);
    if (product.minOrderQuantity > 0) {
      rows.push([
        "Min Order Qty",
        `${product.minOrderQuantity} unit${product.minOrderQuantity > 1 ? "s" : ""}`,
      ]);
    }
    if (product.stock > 0) rows.push(["In Stock", `${product.stock} units`]);
    if (product.madeIn) rows.push(["Made In", product.madeIn]);
    return rows;
  }, [product]);

  const parsedUsageSteps = useMemo(() => {
    if (!product.howToUse || !product.howToUse.trim()) return [];
    return product.howToUse
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }, [product.howToUse]);

  const availableTabs = useMemo(() => {
    const list = [];
    if (product.description) {
      list.push({ id: "description", label: "Description" });
    }
    if (specs.length > 0 || product.specification) {
      list.push({ id: "details", label: "Details" });
    }
    if (product.shippingPolicy || product.refundPolicy) {
      list.push({ id: "shipping", label: "Shipping & Returns" });
    }
    if (parsedUsageSteps.length > 0) {
      list.push({ id: "usage", label: "How to Use" });
    }
    list.push({ id: "write-review", label: "Write a Review" });
    return list;
  }, [product, specs.length, parsedUsageSteps.length]);

  const currentTabId = useMemo(
    () =>
      availableTabs.some((tab) => tab.id === activeTab)
        ? activeTab
        : availableTabs[0]?.id || "",
    [availableTabs, activeTab]
  );

  const dbHighlights = useMemo(() => {
    const items = [];
    if (product.fragrance) {
      items.push({ icon: "lotus", label: "Fragrance", value: product.fragrance });
    }
    if (product.sticks) {
      items.push({ icon: "gift", label: "Quantity", value: product.sticks });
    }
    if (product.duration) {
      items.push({ icon: "clock", label: "Burn Time", value: product.duration });
    }
    if (product.madeIn) {
      items.push({ icon: "shield", label: "Origin", value: product.madeIn });
    }
    return items;
  }, [product.fragrance, product.sticks, product.duration, product.madeIn]);

  const relatedProducts = useMemo(
    () => relatedList.filter((item) => item.id !== product.id).slice(0, 4),
    [relatedList, product.id]
  );

  const plainDescription = useMemo(
    () => stripHtml(product.description),
    [product.description]
  );

  const total = gallery.length;
  const activeImage = gallery[activeIndex] || gallery[0];
  const saving = Math.max(0, (product.oldPrice || product.price) - product.price);
  const mainCartQty = cartQtyMap[product.id] || 0;

  const showNotification = useCallback((message) => {
    setNotification(message);
    window.clearTimeout(notificationTimer.current);
    notificationTimer.current = window.setTimeout(() => setNotification(""), 2600);
  }, []);

  const goTo = useCallback(
    (index) => {
      setActiveIndex((index + total) % total);
      setLightboxZoomed(false);
      setLightboxOrigin({ x: 50, y: 50 });
    },
    [total]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [goTo, activeIndex]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [goTo, activeIndex]);

  const openLightbox = (index) => {
    lastFocused.current = document.activeElement;
    if (typeof index === "number") setActiveIndex(index);
    setLightboxZoomed(false);
    setLightboxOrigin({ x: 50, y: 50 });
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
    setLightboxZoomed(false);
    if (lastFocused.current && lastFocused.current.focus) lastFocused.current.focus();
  }, []);

  useEffect(() => () => window.clearTimeout(notificationTimer.current), []);

  /* keep the active thumbnail visible inside the bottom row
     (scrolls only the row, never the whole page) */
  useEffect(() => {
    const row = thumbsRef.current;
    const node = row?.children[activeIndex];
    if (!row || !node) return;
    const target = node.offsetLeft - (row.clientWidth - node.clientWidth) / 2;
    row.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [activeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, closeLightbox, goNext, goPrev]);

  const pointPercent = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)),
    };
  };

  const handleZoomMove = (e) => setZoom({ active: true, ...pointPercent(e) });
  const handleZoomLeave = () => setZoom((prev) => ({ ...prev, active: false }));

  const persistWishlistToggle = (targetProduct) => {
    const currentWish = readStoredList(WISHLIST_KEY);
    const exists = currentWish.some((item) => item.id === targetProduct.id);
    const nextWish = exists
      ? currentWish.filter((item) => item.id !== targetProduct.id)
      : [
          ...currentWish,
          {
            id: targetProduct.id,
            slug: targetProduct.slug,
            name: targetProduct.name,
            category: targetProduct.category,
            subtitle: targetProduct.subtitle,
            fragrance: targetProduct.fragrance,
            price: targetProduct.price,
            oldPrice: targetProduct.oldPrice,
            discount: targetProduct.discount,
            image: targetProduct.image,
          },
        ];
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(nextWish));
      window.dispatchEvent(new Event("devguru-store-updated"));
    } catch {
      /* ignore */
    }
    return { exists, nextIds: nextWish.map((item) => item.id) };
  };

  const handleMainCartDelta = (delta) => {
    if (isInactive) return;
    handleRelatedCartDelta(product, delta);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    const trimmedName = reviewForm.name.trim();
    const trimmedEmail = reviewForm.email.trim().toLowerCase();
    const trimmedTitle = reviewForm.title.trim();
    const trimmedComment = reviewForm.comment.trim();
    const ratingVal = Number(reviewForm.rating);

    if (trimmedName.length < 2) {
      setReviewError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setReviewError("Please enter a valid email address.");
      return;
    }
    if (!Number.isInteger(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      setReviewError("Please select a star rating between 1 and 5.");
      return;
    }
    if (!trimmedComment) {
      setReviewError("Please write your review.");
      return;
    }

    try {
      setReviewSubmitting(true);
      const acct = readStoredAccount();
      const res = await fetch(`${API_URL}/product-reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productSlug: product.slug,
          userId: acct?._id || acct?.id || undefined,
          name: trimmedName,
          email: trimmedEmail,
          rating: ratingVal,
          title: trimmedTitle,
          comment: trimmedComment,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not submit your review.");
      }

      setReviewForm((prev) => ({ ...prev, title: "", comment: "", rating: 5 }));
      setReviewSuccess(json.message || "Thank you! Your review has been submitted.");
      showNotification("Review submitted!");
    } catch (err) {
      setReviewError(err?.message || "Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const openWriteReviewTab = () => {
    setActiveTab("write-review");
    document
      .getElementById("ProductDetailsMainTabs")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToReviews = () => {
    document
      .getElementById("ProductDetailsMainReviewsSection")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleWishlist = () => {
    const { exists } = persistWishlistToggle(product);
    setWishlisted(!exists);
    showNotification(exists ? "Removed from your wishlist" : "Added to your wishlist");
  };

  const toggleRelatedWishlist = (item) => {
    const { exists, nextIds } = persistWishlistToggle(item);
    setRelatedWishlist(nextIds);
    showNotification(
      exists ? "Removed from your wishlist" : "Added to your wishlist"
    );
  };

  const handleRelatedCartDelta = (item, delta) => {
    const { qty, capped, maxQty: itemMaxQty } = updateProductCartQty({
      product: item,
      delta,
      apiUrl: API_URL,
    });
    setCartQtyMap(getCartQtyMap());
    if (delta > 0 && capped) {
      showNotification(`Maximum ${itemMaxQty} units allowed per order for ${item.name}`);
    } else if (delta > 0 && qty === 1) {
      showNotification(`${item.name} added to cart!`);
    } else if (delta < 0 && qty === 0) {
      showNotification(`${item.name} removed from cart`);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) (diff < 0 ? goNext : goPrev)();
    touchStartX.current = null;
  };

  const handleLightboxImageClick = (e) => {
    setLightboxOrigin(pointPercent(e));
    setLightboxZoomed((prev) => !prev);
  };

  const handleLightboxImageMove = (e) => {
    if (lightboxZoomed) setLightboxOrigin(pointPercent(e));
  };

  return (
    <section className="ProductDetailsMain">
      {/* TOAST */}
      <div
        className={`ProductDetailsMainNotification ${notification ? "ProductDetailsMainNotificationShow" : ""}`}
        role="status"
        aria-live="polite"
      >
        <span className="ProductDetailsMainNotificationIcon">
          <Icon name="check" size={16} />
        </span>
        {notification}
      </div>

      {/* BREADCRUMB */}
      <nav className="ProductDetailsMainBreadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/product">Products</Link>
        <span>/</span>
        <strong>{product.name}</strong>
      </nav>

      {/* ====================== HERO ====================== */}
      <div className="ProductDetailsMainWrapper">
        {/* ---------- GALLERY ---------- */}
        <div className="ProductDetailsMainGallery">
          {/* big image on top */}
          <div
            className="ProductDetailsMainMainImage"
            onMouseMove={handleZoomMove}
            onMouseLeave={handleZoomLeave}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              key={activeImage.id + "-" + activeIndex}
              src={activeImage.src}
              alt={activeImage.alt}
              className="ProductDetailsMainMainPicture"
              draggable="false"
              onClick={() => openLightbox(activeIndex)}
            />

            <div
              className={`ProductDetailsMainZoomLayer ${zoom.active ? "ProductDetailsMainZoomLayerActive" : ""}`}
              style={{
                backgroundImage: `url(${activeImage.src})`,
                backgroundPosition: `${zoom.x}% ${zoom.y}%`,
              }}
              aria-hidden="true"
            />

            {product.discount > 0 && (
              <span className="ProductDetailsMainBadge">{product.discount}% OFF</span>
            )}

            <button
              type="button"
              className={`ProductDetailsMainHeart ${wishlisted ? "ProductDetailsMainHeartActive" : ""}`}
              onClick={toggleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wishlisted}
            >
              <Icon name={wishlisted ? "heart-fill" : "heart"} size={20} />
            </button>

            {total > 1 && (
              <>
                <button type="button" className="ProductDetailsMainArrow ProductDetailsMainArrowLeft" onClick={goPrev} aria-label="Previous image">
                  <Icon name="left" size={20} />
                </button>
                <button type="button" className="ProductDetailsMainArrow ProductDetailsMainArrowRight" onClick={goNext} aria-label="Next image">
                  <Icon name="right" size={20} />
                </button>
              </>
            )}

            <button type="button" className="ProductDetailsMainExpand" onClick={() => openLightbox(activeIndex)} aria-label="View image in full screen">
              <Icon name="expand" size={18} />
              <span>View Full Screen</span>
            </button>

            {total > 1 && (
              <span className="ProductDetailsMainCounter">
                <b>
                  {activeIndex + 1} / {total}
                </b>
              </span>
            )}
          </div>

          {/* thumbnails at the bottom */}
          {total > 1 && (
            <div className="ProductDetailsMainThumbs" ref={thumbsRef} role="tablist" aria-label="Product images">
              {gallery.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  aria-label={`Show image ${index + 1}: ${image.label}`}
                  className={`ProductDetailsMainThumb ${index === activeIndex ? "ProductDetailsMainThumbActive" : ""}`}
                  onClick={() => goTo(index)}
                  onDoubleClick={() => openLightbox(index)}
                >
                  <img src={image.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ---------- INFO ---------- */}
        <div className="ProductDetailsMainInfo">
          {(product.category || product.stock > 0 || product.isBestSeller || isInactive) && (
            <div className="ProductDetailsMainTopLine">
              {product.category && (
                <span className="ProductDetailsMainCategory">{product.category}</span>
              )}
              {product.isBestSeller && !isInactive && (
                <span className="ProductDetailsMainBestSeller">★ Best Seller</span>
              )}
              {(isInactive || product.stock > 0) && (
                <span className="ProductDetailsMainStock">
                  <i />{" "}
                  {isInactive
                    ? "Unavailable"
                    : `${product.stock} in stock`}
                </span>
              )}
            </div>
          )}

          <h1 className="ProductDetailsMainTitle">{product.name}</h1>
          {product.subtitle && (
            <p className="ProductDetailsMainSubtitle">{product.subtitle}</p>
          )}

          {(reviewStats.rating > 0 || reviewStats.reviews > 0) ? (
            <div className="ProductDetailsMainRatingRow">
              <Stars value={reviewStats.rating} size={16} />
              {reviewStats.rating > 0 && <strong>{reviewStats.rating} / 5</strong>}
              <button
                type="button"
                className="ProductDetailsMainReviewLink"
                onClick={scrollToReviews}
              >
                ({reviewStats.reviews} {reviewStats.reviews === 1 ? "Review" : "Reviews"})
              </button>
              <button
                type="button"
                className="ProductDetailsMainReviewLink"
                onClick={openWriteReviewTab}
              >
                · Write a Review
              </button>
            </div>
          ) : (
            <div className="ProductDetailsMainRatingRow">
              <button
                type="button"
                className="ProductDetailsMainReviewLink"
                onClick={openWriteReviewTab}
              >
                Be the first to write a review
              </button>
            </div>
          )}

          <div className="ProductDetailsMainPriceCard">
            <div className="ProductDetailsMainPriceRow">
              <strong className="ProductDetailsMainPrice">{formatPrice(product.price)}</strong>
              {product.oldPrice > product.price && (
                <del className="ProductDetailsMainOldPrice">{formatPrice(product.oldPrice)}</del>
              )}
              {product.discount > 0 && (
                <span className="ProductDetailsMainDiscountPill">{product.discount}% OFF</span>
              )}
            </div>
            {saving > 0 && (
              <div className="ProductDetailsMainSaving">
                <Icon name="tag" size={14} />
                <span>You save {formatPrice(saving)}</span>
              </div>
            )}
          </div>

          {plainDescription && (
            <p className="ProductDetailsMainDescription">
              {plainDescription.length > 220
                ? `${plainDescription.slice(0, 220)}...`
                : plainDescription}
            </p>
          )}

          {dbHighlights.length > 0 && (
            <ul
              className="ProductDetailsMainFeatures"
              style={{ "--ProductDetailsMainFeatureCols": dbHighlights.length }}
            >
              {dbHighlights.map((item) => (
                <li key={item.label} className="ProductDetailsMainFeature">
                  <span className="ProductDetailsMainFeatureIcon">
                    <Icon name={item.icon} size={22} />
                  </span>
                  <span className="ProductDetailsMainFeatureText">
                    <small>{item.label}</small>
                    <strong>{item.value}</strong>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* actions */}
          <div className="ProductDetailsMainActions">
            {!isInactive && mainCartQty > 0 ? (
              <div
                className="ProductDetailsMainQtyControl"
                role="group"
                aria-label={`${product.name} quantity in cart`}
              >
                <button
                  type="button"
                  className="ProductDetailsMainQtyBtn"
                  onClick={() => handleMainCartDelta(-1)}
                  aria-label={`Decrease ${product.name} quantity`}
                >
                  −
                </button>
                <span className="ProductDetailsMainQtyVal" aria-live="polite">
                  {mainCartQty} in cart
                </span>
                <button
                  type="button"
                  className="ProductDetailsMainQtyBtn"
                  onClick={() => handleMainCartDelta(1)}
                  disabled={mainCartQty >= mainMaxQty}
                  aria-label={`Increase ${product.name} quantity`}
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="ProductDetailsMainAddButton"
                onClick={() => handleMainCartDelta(1)}
                disabled={isInactive}
              >
                <Icon name="cart" size={18} />
                <span>{isInactive ? "UNAVAILABLE" : "ADD TO CART"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ====================== TABS ====================== */}
      {availableTabs.length > 0 && (
        <div className="ProductDetailsMainTabsSection" id="ProductDetailsMainTabs">
          <div className="ProductDetailsMainTabList" role="tablist" aria-label="Product information">
            {availableTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`ProductDetailsMainTab-${tab.id}`}
                aria-selected={currentTabId === tab.id}
                aria-controls={`ProductDetailsMainPanel-${tab.id}`}
                className={`ProductDetailsMainTabButton ${currentTabId === tab.id ? "ProductDetailsMainTabButtonActive" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {tab.id === "reviews" && product.reviews > 0 ? ` (${product.reviews})` : ""}
              </button>
            ))}
          </div>

        <div
          className="ProductDetailsMainTabPanel"
          role="tabpanel"
          id={`ProductDetailsMainPanel-${currentTabId}`}
          aria-labelledby={`ProductDetailsMainTab-${currentTabId}`}
          key={currentTabId}
        >
          {currentTabId === "description" && (
            <div className="ProductDetailsMainDescriptionPanel">
              <h3>{product.subtitle || product.name}</h3>
              <div
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(product.description),
                }}
              />
              {Array.isArray(product.tags) && product.tags.length > 0 && (
                <ul className="ProductDetailsMainCheckList">
                  {product.tags.map((tag) => (
                    <li key={tag}>
                      <Icon name="check" size={16} /> {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {currentTabId === "details" && (
            <div className="ProductDetailsMainDescriptionPanel">
              {specs.length > 0 && (
                <dl className="ProductDetailsMainSpecs">
                  {specs.map(([label, value]) => (
                    <div key={label} className="ProductDetailsMainSpecRow">
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {product.specification && (
                <div
                  style={{ marginTop: specs.length > 0 ? "20px" : "0" }}
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(product.specification),
                  }}
                />
              )}
            </div>
          )}

          {currentTabId === "shipping" && (
            <div className="ProductDetailsMainDescriptionPanel">
              {product.shippingPolicy && (
                <>
                  <h3>Shipping Policy</h3>
                  <div
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(product.shippingPolicy),
                    }}
                  />
                </>
              )}
              {product.refundPolicy && (
                <>
                  <h3 style={{ marginTop: product.shippingPolicy ? "20px" : "0" }}>
                    Refund &amp; Return Policy
                  </h3>
                  <div
                    dangerouslySetInnerHTML={{
                      __html: sanitizeHtml(product.refundPolicy),
                    }}
                  />
                </>
              )}
            </div>
          )}

          {currentTabId === "usage" && (
            <ol className="ProductDetailsMainSteps">
              {parsedUsageSteps.map((step, index) => (
                <li key={`${index}-${step}`}>
                  <span>{index + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          )}

          {currentTabId === "write-review" && (
            <div className="ProductDetailsMainDescriptionPanel ProductDetailsMainReviewTabWrap">
              <div className="ProductDetailsMainReviewTabHead">
                <div>
                  <h3>Write a Review for {product.name}</h3>
                  <p className="ProductDetailsMainReviewFormNote">
                    Share your authentic experience with this product.
                  </p>
                </div>

                <div className="ProductDetailsMainStarPickerCard">
                  <span className="ProductDetailsMainStarCardLabel">Your Rating *</span>
                  <div className="ProductDetailsMainStarPicker" role="radiogroup" aria-label="Select rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (hoverRating || reviewForm.rating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={reviewForm.rating === star}
                          aria-label={`${star} star${star > 1 ? "s" : ""}`}
                          className={`ProductDetailsMainStarBtn ${active ? "is-active" : ""}`}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setReviewForm((prev) => ({ ...prev, rating: star }))}
                        >
                          ★
                        </button>
                      );
                    })}
                    <span className="ProductDetailsMainStarPickedLabel">
                      {reviewForm.rating} / 5
                    </span>
                  </div>
                </div>
              </div>

              <form
                className="ProductDetailsMainReviewForm"
                onSubmit={handleReviewSubmit}
                noValidate
              >
                <div className="ProductDetailsMainReviewFieldsRow">
                  <label className="ProductDetailsMainReviewField">
                    <span>Your Name *</span>
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={reviewForm.name}
                      onChange={(e) =>
                        setReviewForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </label>

                  <label className="ProductDetailsMainReviewField">
                    <span>Email Address *</span>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={reviewForm.email}
                      onChange={(e) =>
                        setReviewForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                    />
                  </label>

                  <label className="ProductDetailsMainReviewField">
                    <span>Review Headline (Optional)</span>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="e.g. Calming sandalwood aroma"
                      value={reviewForm.title}
                      onChange={(e) =>
                        setReviewForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                    />
                  </label>
                </div>

                <label className="ProductDetailsMainReviewField">
                  <span>Your Review *</span>
                  <textarea
                    rows={4}
                    maxLength={1000}
                    placeholder="Share how this fragrance performed for pooja, meditation, or gifting..."
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm((prev) => ({ ...prev, comment: e.target.value }))
                    }
                    required
                  />
                  <small>{reviewForm.comment.trim().length}/1000 characters</small>
                </label>

                {reviewError && (
                  <div className="ProductDetailsMainReviewAlert is-error" role="alert">
                    {reviewError}
                  </div>
                )}

                {reviewSuccess && (
                  <div className="ProductDetailsMainReviewAlert is-success" role="status">
                    {reviewSuccess}
                  </div>
                )}

                <div className="ProductDetailsMainReviewSubmitRow">
                  <button
                    type="submit"
                    className="ProductDetailsMainReviewSubmit"
                    disabled={reviewSubmitting}
                  >
                    {reviewSubmitting ? "Submitting Review..." : "Submit Review"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
        </div>
      )}

      {/* ====================== ALL CUSTOMER REVIEWS SECTION ====================== */}
      <section
        className="ProductDetailsMainReviewsSection"
        id="ProductDetailsMainReviewsSection"
        aria-label="Customer Reviews"
      >
        <div className="ProductDetailsMainRelatedHeader">
          <div className="ProductDetailsMainRelatedTitle">
            <span className="ProductDetailsMainRelatedLine" />
            <Icon name="lotus" size={24} />
            <h2>Customer Reviews</h2>
            <Icon name="lotus" size={24} />
            <span className="ProductDetailsMainRelatedLine" />
          </div>
          <p className="ProductDetailsMainRelatedLead">
            Verified customer feedback for {product.name}
          </p>
        </div>

        <div className="ProductDetailsMainReviews">
          <div className="ProductDetailsMainReviewSummary">
            {reviewStats.reviews > 0 ? (
              <>
                <strong>{reviewStats.rating.toFixed(1)}</strong>
                <Stars value={reviewStats.rating} size={20} />
                <span>
                  Based on {reviewStats.reviews}{" "}
                  {reviewStats.reviews === 1 ? "published review" : "published reviews"}
                </span>
                <div className="ProductDetailsMainRatingBars">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = reviewStats.breakdown?.[star] || 0;
                    const percent =
                      reviewStats.reviews > 0
                        ? Math.round((count / reviewStats.reviews) * 100)
                        : 0;
                    return (
                      <div key={star}>
                        <span>{star}★</span>
                        <div className="ProductDetailsMainBarTrack">
                          <i style={{ width: `${percent}%` }} />
                        </div>
                        <span>{percent}%</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <strong style={{ fontSize: 32 }}>No Ratings Yet</strong>
                <span style={{ color: "#7b6880", fontSize: 13 }}>
                  Share your experience with {product.name}. Approved reviews appear right here.
                </span>
              </>
            )}

            <button
              type="button"
              className="ProductDetailsMainReviewJumpBtn"
              onClick={openWriteReviewTab}
            >
              Write a Review
            </button>
          </div>

          <div className="ProductDetailsMainReviewList">
            {publishedReviews.length === 0 ? (
              <div className="ProductDetailsMainReviewEmpty">
                <Icon name="lotus" size={28} />
                <h4>No published reviews yet</h4>
                <p>
                  Have you tried {product.name}? Share your thoughts with our community!
                </p>
              </div>
            ) : (
              publishedReviews.map((review) => (
                <article key={review._id} className="ProductDetailsMainReviewCard">
                  <div className="ProductDetailsMainReviewHead">
                    <span className="ProductDetailsMainAvatar">
                      {String(review.name || "C").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <h4>{review.name}</h4>
                      <small>
                        {new Date(review.publishedAt || review.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </small>
                    </div>
                    <Stars value={review.rating} size={14} />
                  </div>
                  {review.title && (
                    <h5 className="ProductDetailsMainReviewTitle">{review.title}</h5>
                  )}
                  <p>{review.comment}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ====================== RELATED ====================== */}
      {relatedProducts.length > 0 && (
        <section className="ProductDetailsMainRelated" aria-label="Related Products">
          <div className="ProductDetailsMainRelatedHeader">
            <div className="ProductDetailsMainRelatedTitle">
              <span className="ProductDetailsMainRelatedLine" />
              <Icon name="lotus" size={24} />
              <h2>Related Products</h2>
              <Icon name="lotus" size={24} />
              <span className="ProductDetailsMainRelatedLine" />
            </div>
            <p className="ProductDetailsMainRelatedLead">
              {product.category
                ? `More from ${product.category} & matching aromas crafted for your sacred space`
                : "Handpicked fragrances from our live collection"}
            </p>
          </div>

          <div className="ProductDetailsMainRelatedGrid">
            {relatedProducts.map((item) => {
              const liked = relatedWishlist.includes(item.id);
              const cartQty = cartQtyMap[item.id] || 0;
              const itemMaxQty =
                item.stock > 0
                  ? Math.min(MAX_CART_ITEM_QTY, item.stock)
                  : MAX_CART_ITEM_QTY;
              const itemSaving = Math.max(0, (item.oldPrice || item.price) - item.price);
              const hoverImage = item.gallery?.[1]?.src || "";
              const metaItems = [item.fragrance, item.sticks, item.duration].filter(Boolean);

              return (
                <article key={item.id} className="ProductDetailsMainRelatedCard">
                  <div className="ProductDetailsMainRelatedImage">
                    <Link
                      to={`/product/${item.slug}`}
                      state={{ product: item }}
                      aria-label={`View ${item.name}`}
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="ProductDetailsMainRelatedImgMain"
                          loading="lazy"
                        />
                      )}
                      {hoverImage && (
                        <img
                          src={hoverImage}
                          alt=""
                          aria-hidden="true"
                          className="ProductDetailsMainRelatedImgHover"
                          loading="lazy"
                        />
                      )}
                    </Link>

                    {item.discount > 0 && (
                      <span className="ProductDetailsMainRelatedDiscount">
                        {item.discount}% OFF
                      </span>
                    )}

                    {item.isBestSeller && item.status !== "Inactive" && (
                      <span className="ProductDetailsMainRelatedTag">★ Best Seller</span>
                    )}

                    <button
                      type="button"
                      className={`ProductDetailsMainRelatedHeart ${liked ? "ProductDetailsMainRelatedHeartActive" : ""}`}
                      onClick={() => toggleRelatedWishlist(item)}
                      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                    >
                      <Icon name={liked ? "heart-fill" : "heart"} size={17} />
                    </button>
                  </div>

                  <div className="ProductDetailsMainRelatedBody">
                    {item.category && (
                      <span className="ProductDetailsMainRelatedCat">{item.category}</span>
                    )}

                    <h3>
                      <Link
                        to={`/product/${item.slug}`}
                        state={{ product: item }}
                        className="ProductDetailsMainRelatedNameLink"
                      >
                        {item.name}
                      </Link>
                    </h3>

                    {item.subtitle && (
                      <p className="ProductDetailsMainRelatedSub">{item.subtitle}</p>
                    )}

                    {metaItems.length > 0 && (
                      <div className="ProductDetailsMainRelatedMeta">
                        {metaItems.slice(0, 2).map((val) => (
                          <span key={val}>{val}</span>
                        ))}
                      </div>
                    )}

                    {item.rating > 0 && (
                      <div className="ProductDetailsMainRelatedRating">
                        <Stars value={item.rating} size={13} />
                        <small>
                          {item.rating}
                          {item.reviews > 0 ? ` (${item.reviews})` : ""}
                        </small>
                      </div>
                    )}

                    <div className="ProductDetailsMainRelatedPrice">
                      <strong>{formatPrice(item.price)}</strong>
                      {item.oldPrice > item.price && <del>{formatPrice(item.oldPrice)}</del>}
                      {itemSaving > 0 && (
                        <span className="ProductDetailsMainRelatedSave">
                          Save {formatPrice(itemSaving)}
                        </span>
                      )}
                    </div>

                    {cartQty > 0 ? (
                      <div
                        className="ProductDetailsMainRelatedQty"
                        role="group"
                        aria-label={`${item.name} quantity in cart`}
                      >
                        <button
                          type="button"
                          className="ProductDetailsMainRelatedQtyBtn"
                          onClick={() => handleRelatedCartDelta(item, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>
                        <span className="ProductDetailsMainRelatedQtyVal" aria-live="polite">
                          {cartQty}
                        </span>
                        <button
                          type="button"
                          className="ProductDetailsMainRelatedQtyBtn"
                          onClick={() => handleRelatedCartDelta(item, 1)}
                          disabled={cartQty >= itemMaxQty}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="ProductDetailsMainRelatedButton"
                        onClick={() => handleRelatedCartDelta(item, 1)}
                      >
                        <Icon name="cart" size={16} />
                        Add to Cart
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="ProductDetailsMainRelatedFooter">
            <Link to="/product" className="ProductDetailsMainRelatedExplore">
              View All Fragrances →
            </Link>
          </div>
        </section>
      )}

      {/* ====================== MOBILE STICKY BAR ====================== */}
      <div className="ProductDetailsMainStickyBar">
        <div className="ProductDetailsMainStickyPrice">
          <small>{mainCartQty > 0 ? `${mainCartQty} in cart` : "Price"}</small>
          <strong>{formatPrice(product.price)}</strong>
        </div>
        {!isInactive && mainCartQty > 0 ? (
          <div className="ProductDetailsMainRelatedQty ProductDetailsMainStickyQty">
            <button
              type="button"
              className="ProductDetailsMainRelatedQtyBtn"
              onClick={() => handleMainCartDelta(-1)}
              aria-label={`Decrease ${product.name} quantity`}
            >
              −
            </button>
            <span className="ProductDetailsMainRelatedQtyVal">{mainCartQty}</span>
            <button
              type="button"
              className="ProductDetailsMainRelatedQtyBtn"
              onClick={() => handleMainCartDelta(1)}
              disabled={mainCartQty >= mainMaxQty}
              aria-label={`Increase ${product.name} quantity`}
            >
              +
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => handleMainCartDelta(1)} disabled={isInactive}>
            <Icon name="cart" size={18} />
            {isInactive ? "Unavailable" : "Add to Cart"}
          </button>
        )}
      </div>

      {/* ====================== FULL SCREEN VIEWER ====================== */}
      {lightboxOpen && (
        <div className="ProductDetailsMainLightbox" role="dialog" aria-modal="true" aria-label={`${product.name} image viewer`} onClick={closeLightbox}>
          <div className="ProductDetailsMainLightboxTop" onClick={(e) => e.stopPropagation()}>
            <div className="ProductDetailsMainLightboxTitle">
              <strong>{product.name}</strong>
              <span>
                {activeIndex + 1} / {total}
              </span>
            </div>
            <div className="ProductDetailsMainLightboxTools">
              <button
                type="button"
                onClick={() => {
                  setLightboxOrigin({ x: 50, y: 50 });
                  setLightboxZoomed((prev) => !prev);
                }}
                aria-label={lightboxZoomed ? "Zoom out" : "Zoom in"}
              >
                <Icon name={lightboxZoomed ? "zoom-out" : "zoom-in"} size={22} />
              </button>
              <button type="button" ref={closeButtonRef} onClick={closeLightbox} aria-label="Close full screen view">
                <Icon name="close" size={22} />
              </button>
            </div>
          </div>

          <div className="ProductDetailsMainLightboxStage" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="ProductDetailsMainLightboxArrow ProductDetailsMainLightboxArrowLeft" onClick={goPrev} aria-label="Previous image">
              <Icon name="left" size={26} />
            </button>

            <div
              className={`ProductDetailsMainLightboxFrame ${lightboxZoomed ? "ProductDetailsMainLightboxFrameZoomed" : ""}`}
              onClick={handleLightboxImageClick}
              onMouseMove={handleLightboxImageMove}
            >
              <img
                key={"lb-" + activeIndex}
                src={activeImage.src}
                alt={activeImage.alt}
                draggable="false"
                style={{
                  transform: lightboxZoomed ? "scale(2.3)" : "scale(1)",
                  transformOrigin: `${lightboxOrigin.x}% ${lightboxOrigin.y}%`,
                }}
              />
            </div>

            <button type="button" className="ProductDetailsMainLightboxArrow ProductDetailsMainLightboxArrowRight" onClick={goNext} aria-label="Next image">
              <Icon name="right" size={26} />
            </button>
          </div>

          <div className="ProductDetailsMainLightboxThumbs" onClick={(e) => e.stopPropagation()}>
            {gallery.map((image, index) => (
              <button
                key={image.id}
                type="button"
                className={index === activeIndex ? "ProductDetailsMainLightboxThumbActive" : ""}
                onClick={() => goTo(index)}
                aria-label={`Show image ${index + 1}`}
              >
                <img src={image.src} alt="" />
              </button>
            ))}
          </div>

          <p className="ProductDetailsMainLightboxHint">Click the image to zoom · Use ← → keys to browse · Esc to close</p>
        </div>
      )}
    </section>
  );
};

const ProductDetailsMain = () => {
  const { slug } = useParams();
  const location = useLocation();
  const stateProduct =
    location.state?.product &&
    (!slug || location.state.product.slug === slug)
      ? location.state.product
      : null;

  const [product, setProduct] = useState(stateProduct);
  const [relatedList, setRelatedList] = useState([]);
  const [loading, setLoading] = useState(!stateProduct);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      try {
        if (!stateProduct) setLoading(true);
        setError("");
        const fetchOne = async () => {
          if (slug) {
            const res = await fetch(`${API_URL}/products/slug/${encodeURIComponent(slug)}`);
            const json = await res.json().catch(() => null);
            if (!res.ok || !json?.success) {
              throw new Error(json?.message || "Product not found");
            }
            return mapProduct(json.data);
          }
          const res = await fetch(`${API_URL}/products?status=Active`);
          const json = await res.json().catch(() => null);
          if (!res.ok || !json?.success) {
            throw new Error(json?.message || "Product not found");
          }
          const first = Array.isArray(json.data) ? json.data[0] : null;
          return first ? mapProduct(first) : null;
        };

        const fetchRelatedFor = async (targetKey) => {
          if (!targetKey) return [];
          const res = await fetch(
            `${API_URL}/products/related/${encodeURIComponent(targetKey)}?limit=4`
          );
          const json = await res.json().catch(() => null);
          if (!res.ok || !json?.success || !Array.isArray(json.data)) return [];
          return json.data.map(mapProduct);
        };

        let fetched = null;
        let related = [];

        if (slug) {
          const [prod, rel] = await Promise.all([
            fetchOne(),
            fetchRelatedFor(slug).catch(() => []),
          ]);
          fetched = prod;
          related = rel;
        } else {
          fetched = await fetchOne();
          if (fetched) {
            related = await fetchRelatedFor(fetched.slug || fetched.id).catch(
              () => []
            );
          }
        }

        if (!active) return;
        if (!fetched) {
          setError("Product not found");
          setProduct(null);
        } else {
          setProduct(fetched);
        }
        setRelatedList(related);
      } catch (err) {
        if (!active) return;
        if (!stateProduct) {
          setError(err?.message || "Could not load product");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    return () => {
      active = false;
    };
  }, [slug, stateProduct]);

  if (loading && !product) {
    return (
      <section className="ProductDetailsMain">
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <h2>Loading product details...</h2>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="ProductDetailsMain">
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <h2>{error || "Product not found"}</h2>
          <p style={{ margin: "12px 0 20px" }}>
            This product may be unavailable or removed.
          </p>
          <Link to="/product" className="ProductDetailsMainAddButton" style={{ display: "inline-flex", textDecoration: "none" }}>
            Back to Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <ProductDetailsContent
      key={product.slug || product.id}
      product={product}
      relatedList={relatedList}
    />
  );
};

export default ProductDetailsMain;