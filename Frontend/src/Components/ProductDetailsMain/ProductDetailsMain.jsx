import React, { useCallback, useEffect, useRef, useState } from "react";
import "./ProductDetailsMain.css";

/* ---------------------------------------------------------
   IMAGES  (put these 5 files in src/assets)
   Product-1.jpeg ... Product-5.jpeg
--------------------------------------------------------- */
import product1 from "../../assets/Product-1.jpeg";
import product2 from "../../assets/Product-2.jpeg";
import product3 from "../../assets/Product-3.jpeg";
import product4 from "../../assets/Product-4.jpeg";
import product5 from "../../assets/Product-5.jpeg";

const gallery = [
  { id: 1, src: product1, label: "Front view", alt: "Devguru Pooja Gift Set - front view" },
  { id: 2, src: product2, label: "Fragrance jars", alt: "Devguru Pooja Gift Set - fragrance jars" },
  { id: 3, src: product3, label: "Pouch pack", alt: "Devguru Pooja Gift Set - pouch pack" },
  { id: 4, src: product4, label: "With diya", alt: "Devguru Pooja Gift Set - with diya" },
  { id: 5, src: product5, label: "Gift box", alt: "Devguru Pooja Gift Set - gift box" },
];

const product = {
  name: "Devguru Pooja Gift Set",
  category: "Gift Sets",
  subtitle: "Premium Agarbatti Collection for your Devotional Needs",
  rating: 4.8,
  reviews: 124,
  price: 475,
  oldPrice: 600,
  discount: 21,
  description:
    "A divine combination of premium agarbatti, dhoop and fragrance products to fill your home with peace and positivity.",
  maxQty: 10,
};

const features = [
  { icon: "lotus", title: "Long Lasting", text: "Fragrance" },
  { icon: "shield", title: "Premium", text: "Quality" },
  { icon: "home", title: "Perfect for", text: "Home & Temple" },
  { icon: "gift", title: "Ideal for", text: "Gifting" },
];

const trust = [
  { icon: "truck", title: "Free Delivery", text: "Above ₹499" },
  { icon: "shield", title: "Authentic", text: "100% Genuine" },
  { icon: "refresh", title: "Easy Returns", text: "7 day policy" },
];

const tabs = [
  { id: "description", label: "Description" },
  { id: "details", label: "Details" },
  { id: "usage", label: "How to Use" },
  { id: "reviews", label: "Reviews" },
];

const specs = [
  ["Category", "Gift Sets"],
  ["Contents", "Agarbatti, Dhoop & Fragrance Sticks"],
  ["Fragrances", "Mogra, Kasturi, Sandalwood"],
  ["Total Sticks", "90 Sticks"],
  ["Burning Time", "2 hours+"],
  ["Made In", "Bhubaneswar, Odisha"],
];

const usageSteps = [
  "Place the agarbatti or dhoop stick in a stable holder.",
  "Light the tip, let it flame for a few seconds, then blow it out gently.",
  "Keep it in a calm, well-ventilated place such as your pooja room.",
  "Always keep away from children, pets and flammable objects.",
];

const ratingBars = [
  { stars: 5, percent: 82 },
  { stars: 4, percent: 12 },
  { stars: 3, percent: 4 },
  { stars: 2, percent: 1 },
  { stars: 1, percent: 1 },
];

const customerReviews = [
  { name: "Anita Mohanty", place: "Bhubaneswar", rating: 5, text: "The fragrance is calming and lasts for a long time. Perfect for our daily pooja and it came beautifully packed." },
  { name: "Rakesh Panda", place: "Cuttack", rating: 5, text: "Bought this as a Diwali gift and everyone loved it. Premium quality at a fair price." },
  { name: "Sunita Das", place: "Puri", rating: 4, text: "Lovely mogra and sandalwood sticks. The whole house smells divine. Will order again." },
];

const relatedProducts = [
  { id: 1, name: "Bulgarian Rose Dhoop", category: "Dhoop Sticks", price: 165, oldPrice: 195, rating: 4.8, image: product2 },
  { id: 2, name: "Natural Mogra Agarbatti", category: "Agarbatti", price: 149, oldPrice: 179, rating: 4.9, image: product3 },
  { id: 3, name: "Premium Kasturi", category: "Agarbatti", price: 225, oldPrice: 275, rating: 4.8, image: product4 },
  { id: 4, name: "Sandalwood Agarbatti", category: "Agarbatti", price: 175, oldPrice: 220, rating: 4.7, image: product5 },
];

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
  home: (
    <>
      <path d="M3.5 11L12 4l8.5 7" />
      <path d="M5.5 9.8V20h13V9.8" />
      <path d="M10 20v-5.5h4V20" />
    </>
  ),
  gift: (
    <>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v8h14v-8M12 8v12" />
      <path d="M12 8c-1.2-3.5-5-4-5-1.6C7 8 9.5 8 12 8zM12 8c1.2-3.5 5-4 5-1.6C17 8 14.5 8 12 8z" />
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
  truck: (
    <>
      <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.7" />
      <circle cx="17" cy="17.5" r="1.7" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.5-4M4 13a8 8 0 0 0 14.5 4" />
      <path d="M5.5 3v4h4M18.5 21v-4h-4" />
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

const ProductDetailsMain = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [notification, setNotification] = useState("");
  const [relatedWishlist, setRelatedWishlist] = useState([]);

  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [lightboxOrigin, setLightboxOrigin] = useState({ x: 50, y: 50 });

  const notificationTimer = useRef(null);
  const thumbsRef = useRef(null);
  const closeButtonRef = useRef(null);
  const lastFocused = useRef(null);
  const touchStartX = useRef(null);

  const total = gallery.length;
  const activeImage = gallery[activeIndex];
  const saving = product.oldPrice - product.price;
  const totalPrice = product.price * quantity;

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

  const changeQuantity = (next) => setQuantity(Math.min(product.maxQty, Math.max(1, next)));

  const handleQuantityInput = (e) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw === "") return setQuantity(1);
    changeQuantity(Number(raw));
  };

  const addToCart = () => showNotification(`${quantity} × ${product.name} added to cart!`);
  const buyNow = () => showNotification("Taking you to checkout...");

  const toggleWishlist = () => {
    showNotification(wishlisted ? "Removed from your wishlist" : "Added to your wishlist");
    setWishlisted(!wishlisted);
  };

  const toggleRelatedWishlist = (id) =>
    setRelatedWishlist((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));

  const addRelatedToCart = (item) => showNotification(`${item.name} added to cart!`);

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
        <a href="/">Home</a>
        <span>/</span>
        <a href="/products">Products</a>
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

            <span className="ProductDetailsMainBadge">{product.discount}% OFF</span>

            <button
              type="button"
              className={`ProductDetailsMainHeart ${wishlisted ? "ProductDetailsMainHeartActive" : ""}`}
              onClick={toggleWishlist}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wishlisted}
            >
              <Icon name={wishlisted ? "heart-fill" : "heart"} size={20} />
            </button>

            <button type="button" className="ProductDetailsMainArrow ProductDetailsMainArrowLeft" onClick={goPrev} aria-label="Previous image">
              <Icon name="left" size={20} />
            </button>
            <button type="button" className="ProductDetailsMainArrow ProductDetailsMainArrowRight" onClick={goNext} aria-label="Next image">
              <Icon name="right" size={20} />
            </button>

            <button type="button" className="ProductDetailsMainExpand" onClick={() => openLightbox(activeIndex)} aria-label="View image in full screen">
              <Icon name="expand" size={18} />
              <span>View Full Screen</span>
            </button>

            <span className="ProductDetailsMainCounter">
              <b>
                {activeIndex + 1} / {total}
              </b>
              <em>{activeImage.label}</em>
            </span>
          </div>

          {/* thumbnails at the bottom */}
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
        </div>

        {/* ---------- INFO ---------- */}
        <div className="ProductDetailsMainInfo">
          <div className="ProductDetailsMainTopLine">
            <span className="ProductDetailsMainCategory">{product.category}</span>
            <span className="ProductDetailsMainStock">
              <i /> In stock
            </span>
          </div>

          <h1 className="ProductDetailsMainTitle">{product.name}</h1>
          <p className="ProductDetailsMainSubtitle">{product.subtitle}</p>

          <div className="ProductDetailsMainRatingRow">
            <Stars value={product.rating} size={16} />
            <strong>{product.rating} / 5</strong>
            <button
              type="button"
              className="ProductDetailsMainReviewLink"
              onClick={() => {
                setActiveTab("reviews");
                document.getElementById("ProductDetailsMainTabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              ({product.reviews} Reviews)
            </button>
          </div>

          <div className="ProductDetailsMainPriceCard">
            <div className="ProductDetailsMainPriceRow">
              <strong className="ProductDetailsMainPrice">{formatPrice(product.price)}</strong>
              <del className="ProductDetailsMainOldPrice">{formatPrice(product.oldPrice)}</del>
              <span className="ProductDetailsMainDiscountPill">{product.discount}% OFF</span>
            </div>
            <div className="ProductDetailsMainSaving">
              <Icon name="tag" size={14} />
              <span>You save {formatPrice(saving)}</span>
              <small>Inclusive of all taxes</small>
            </div>
          </div>

          <p className="ProductDetailsMainDescription">{product.description}</p>

          <ul className="ProductDetailsMainFeatures">
            {features.map((feature) => (
              <li key={feature.title} className="ProductDetailsMainFeature">
                <span className="ProductDetailsMainFeatureIcon">
                  <Icon name={feature.icon} size={22} />
                </span>
                <span className="ProductDetailsMainFeatureText">
                  {feature.title}
                  <br />
                  {feature.text}
                </span>
              </li>
            ))}
          </ul>

          {/* actions */}
          <div className="ProductDetailsMainActions">
            <div className="ProductDetailsMainQuantityBox">
              <span className="ProductDetailsMainQuantityLabel">Quantity</span>
              <div className="ProductDetailsMainQuantity">
                <input type="text" inputMode="numeric" value={quantity} onChange={handleQuantityInput} aria-label="Quantity" />
                <div className="ProductDetailsMainQuantityButtons">
                  <button type="button" onClick={() => changeQuantity(quantity + 1)} disabled={quantity >= product.maxQty} aria-label="Increase quantity">
                    <Icon name="up" size={13} />
                  </button>
                  <button type="button" onClick={() => changeQuantity(quantity - 1)} disabled={quantity <= 1} aria-label="Decrease quantity">
                    <Icon name="down" size={13} />
                  </button>
                </div>
              </div>
            </div>

            <button type="button" className="ProductDetailsMainAddButton" onClick={addToCart}>
              <Icon name="cart" size={18} />
              <span>ADD TO CART</span>
            </button>
          </div>

          <div className="ProductDetailsMainSecondaryActions">
            <button type="button" className="ProductDetailsMainBuyButton" onClick={buyNow}>
              <Icon name="bolt" size={17} />
              <span>Buy Now</span>
            </button>

            <button
              type="button"
              className={`ProductDetailsMainWishlistButton ${wishlisted ? "ProductDetailsMainWishlistButtonActive" : ""}`}
              onClick={toggleWishlist}
              aria-pressed={wishlisted}
            >
              <Icon name={wishlisted ? "heart-fill" : "heart"} size={17} />
              <span>{wishlisted ? "Wishlisted" : "Add to Wishlist"}</span>
            </button>
          </div>

          {/* trust strip */}
          <ul className="ProductDetailsMainTrust">
            {trust.map((item) => (
              <li key={item.title}>
                <span className="ProductDetailsMainTrustIcon">
                  <Icon name={item.icon} size={20} />
                </span>
                <span className="ProductDetailsMainTrustText">
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
              </li>
            ))}
          </ul>

          <p className="ProductDetailsMainDelivery">
            <Icon name="truck" size={16} />
            Ships from Bhubaneswar, Odisha
          </p>

          <div className="ProductDetailsMainBanner">
            <span className="ProductDetailsMainBannerIcon">
              <Icon name="lotus" size={32} />
            </span>
            <div className="ProductDetailsMainBannerText">
              <h3>Bring Home Peace &amp; Positivity</h3>
              <p>Experience the divine fragrance of Devguru Agarbatti.</p>
            </div>
            <span className="ProductDetailsMainBannerSmoke" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* ====================== TABS ====================== */}
      <div className="ProductDetailsMainTabsSection" id="ProductDetailsMainTabs">
        <div className="ProductDetailsMainTabList" role="tablist" aria-label="Product information">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`ProductDetailsMainTab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`ProductDetailsMainPanel-${tab.id}`}
              className={`ProductDetailsMainTabButton ${activeTab === tab.id ? "ProductDetailsMainTabButtonActive" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.id === "reviews" ? ` (${product.reviews})` : ""}
            </button>
          ))}
        </div>

        <div
          className="ProductDetailsMainTabPanel"
          role="tabpanel"
          id={`ProductDetailsMainPanel-${activeTab}`}
          aria-labelledby={`ProductDetailsMainTab-${activeTab}`}
          key={activeTab}
        >
          {activeTab === "description" && (
            <div className="ProductDetailsMainDescriptionPanel">
              <h3>Fragrance that turns a home into a temple</h3>
              <p>
                The Devguru Pooja Gift Set brings together our most loved agarbatti, dhoop and fragrance sticks in one
                carefully packed collection. Every stick is hand-rolled from natural ingredients, so the aroma stays
                soft, rich and long lasting.
              </p>
              <p>
                It is ideal for daily pooja, festivals and special occasions, and the elegant packaging makes it a
                thoughtful gift for family and friends.
              </p>
              <ul className="ProductDetailsMainCheckList">
                <li><Icon name="check" size={16} /> Made with natural ingredients</li>
                <li><Icon name="check" size={16} /> Low smoke, calming fragrance</li>
                <li><Icon name="check" size={16} /> Gift-ready premium packaging</li>
              </ul>
            </div>
          )}

          {activeTab === "details" && (
            <dl className="ProductDetailsMainSpecs">
              {specs.map(([label, value]) => (
                <div key={label} className="ProductDetailsMainSpecRow">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === "usage" && (
            <ol className="ProductDetailsMainSteps">
              {usageSteps.map((step, index) => (
                <li key={step}>
                  <span>{index + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          )}

          {activeTab === "reviews" && (
            <div className="ProductDetailsMainReviews">
              <div className="ProductDetailsMainReviewSummary">
                <strong>{product.rating}</strong>
                <Stars value={product.rating} size={20} />
                <span>Based on {product.reviews} reviews</span>
                <div className="ProductDetailsMainRatingBars">
                  {ratingBars.map((bar) => (
                    <div key={bar.stars}>
                      <span>{bar.stars}★</span>
                      <div className="ProductDetailsMainBarTrack">
                        <i style={{ width: `${bar.percent}%` }} />
                      </div>
                      <span>{bar.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ProductDetailsMainReviewList">
                {customerReviews.map((review) => (
                  <article key={review.name} className="ProductDetailsMainReviewCard">
                    <div className="ProductDetailsMainReviewHead">
                      <span className="ProductDetailsMainAvatar">{review.name.charAt(0)}</span>
                      <div>
                        <h4>{review.name}</h4>
                        <small>{review.place} · Verified buyer</small>
                      </div>
                      <Stars value={review.rating} size={14} />
                    </div>
                    <p>{review.text}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================== RELATED ====================== */}
      <div className="ProductDetailsMainRelated">
        <div className="ProductDetailsMainRelatedTitle">
          <span className="ProductDetailsMainRelatedLine" />
          <Icon name="lotus" size={24} />
          <h2>Related Products</h2>
          <Icon name="lotus" size={24} />
          <span className="ProductDetailsMainRelatedLine" />
        </div>

        <div className="ProductDetailsMainRelatedGrid">
          {relatedProducts.map((item) => {
            const liked = relatedWishlist.includes(item.id);
            return (
              <article key={item.id} className="ProductDetailsMainRelatedCard">
                <div className="ProductDetailsMainRelatedImage">
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <button
                    type="button"
                    className={`ProductDetailsMainRelatedHeart ${liked ? "ProductDetailsMainRelatedHeartActive" : ""}`}
                    onClick={() => toggleRelatedWishlist(item.id)}
                    aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Icon name={liked ? "heart-fill" : "heart"} size={17} />
                  </button>
                </div>

                <div className="ProductDetailsMainRelatedBody">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <div className="ProductDetailsMainRelatedRating">
                    <Stars value={item.rating} size={13} />
                    <small>{item.rating}</small>
                  </div>
                  <div className="ProductDetailsMainRelatedPrice">
                    <strong>{formatPrice(item.price)}</strong>
                    <del>{formatPrice(item.oldPrice)}</del>
                  </div>
                  <button type="button" className="ProductDetailsMainRelatedButton" onClick={() => addRelatedToCart(item)}>
                    <Icon name="cart" size={16} />
                    Add to Cart
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* ====================== MOBILE STICKY BAR ====================== */}
      <div className="ProductDetailsMainStickyBar">
        <div className="ProductDetailsMainStickyPrice">
          <small>
            {quantity} item{quantity > 1 ? "s" : ""}
          </small>
          <strong>{formatPrice(totalPrice)}</strong>
        </div>
        <button type="button" onClick={addToCart}>
          <Icon name="cart" size={18} />
          Add to Cart
        </button>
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

export default ProductDetailsMain;