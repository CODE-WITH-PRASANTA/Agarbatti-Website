import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiClock,
  FiFeather,
  FiHeart,
  FiMinus,
  FiPackage,
  FiPlus,
  FiShoppingCart,
} from "react-icons/fi";
import "./ProductsMain.css";
import {
  WISHLIST_STORAGE_KEY,
  MAX_CART_ITEM_QTY,
  getCartQtyMap,
  readStoredList,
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

/* Products shown per page. Pagination appears once you have more than this. */
const ITEMS_PER_PAGE = 9;

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "low", label: "Price: Low to High" },
  { value: "high", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

/* Builds [1, "...", 4, 5, 6, "...", 12] style page list */
const getPageNumbers = (current, total) => {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("start-ellipsis");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("end-ellipsis");

  pages.push(total);
  return pages;
};

const WISHLIST_KEY = WISHLIST_STORAGE_KEY;

const ProductsMain = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All Products"]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [priceCeiling, setPriceCeiling] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(0);
  const [wishlist, setWishlist] = useState(() =>
    readStoredList(WISHLIST_KEY).map((w) => w.id)
  );
  const [cartQtyMap, setCartQtyMap] = useState(() => getCartQtyMap());
  const [mobileFilter, setMobileFilter] = useState(false);
  const [notification, setNotification] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  /* Dropdown (accordion) filter sections */
  const [openGroups, setOpenGroups] = useState({
    search: true,
    categories: true,
    price: true,
  });

  /* Custom sort dropdown */
  const [sortOpen, setSortOpen] = useState(false);

  const toolbarRef = useRef(null);
  const sortRef = useRef(null);
  const notificationTimer = useRef(null);

  const applyLoadedCatalog = useCallback((prodList) => {
    setProducts(prodList);
    const categoryNames = Array.from(
      new Set(prodList.map((p) => p.category).filter(Boolean))
    );
    setCategories(["All Products", ...categoryNames]);
    const highest = prodList.reduce(
      (max, p) => Math.max(max, Number(p.price) || 0),
      0
    );
    const ceiling = highest > 0 ? Math.ceil(highest / 100) * 100 : 0;
    setPriceCeiling(ceiling);
    setMaxPrice(ceiling);
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const res = await fetch(`${API_URL}/products?status=Active`);
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to load products");
      }
      const prodList = (Array.isArray(data.data) ? data.data : []).map(mapProduct);
      applyLoadedCatalog(prodList);
    } catch (err) {
      setLoadError(err?.message || "Could not load products");
    } finally {
      setLoading(false);
    }
  }, [applyLoadedCatalog]);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/products?status=Active`)
      .then((res) => res.json().catch(() => null).then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data?.success) {
          throw new Error(data?.message || "Failed to load products");
        }
        const prodList = (Array.isArray(data.data) ? data.data : []).map(mapProduct);
        applyLoadedCatalog(prodList);
        setLoadError("");
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err?.message || "Could not load products");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyLoadedCatalog]);

  const toggleGroup = (key) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const activeFilterCount =
    (activeCategory !== "All Products" ? 1 : 0) +
    (search.trim() ? 1 : 0) +
    (maxPrice < priceCeiling ? 1 : 0);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory !== "All Products") {
      result = result.filter((item) => item.category === activeCategory);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.fragrance.toLowerCase().includes(q)
      );
    }

    if (priceCeiling > 0) {
      result = result.filter((item) => item.price <= maxPrice);
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, activeCategory, search, sort, maxPrice, priceCeiling]);

  /* PAGINATION */
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const showingFrom = filteredProducts.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredProducts.length
  );

  /* Close sort dropdown on outside click / Escape */
  useEffect(() => {
    if (!sortOpen) return undefined;

    const handleClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setSortOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [sortOpen]);

  /* Keep inline quantity counters synced with global cart changes */
  useEffect(() => {
    const syncCartState = () => {
      setCartQtyMap(getCartQtyMap());
    };
    window.addEventListener("devguru-store-updated", syncCartState);
    window.addEventListener("storage", syncCartState);
    return () => {
      window.removeEventListener("devguru-store-updated", syncCartState);
      window.removeEventListener("storage", syncCartState);
    };
  }, []);

  const cartCount = useMemo(
    () => Object.values(cartQtyMap).reduce((sum, qty) => sum + qty, 0),
    [cartQtyMap]
  );

  /* Clear timer on unmount */
  useEffect(() => {
    return () => window.clearTimeout(notificationTimer.current);
  }, []);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === safePage) return;
    setCurrentPage(page);

    window.requestAnimationFrame(() => {
      toolbarRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const handleCartDelta = (product, delta) => {
    const { qty, capped, maxQty } = updateProductCartQty({
      product,
      delta,
      apiUrl: API_URL,
    });
    setCartQtyMap(getCartQtyMap());

    let message = "";
    if (delta > 0 && capped) {
      message = `Maximum ${maxQty} units allowed per order for ${product.name}`;
    } else if (delta > 0 && qty === 1) {
      message = `${product.name} added to cart!`;
    } else if (delta < 0 && qty === 0) {
      message = `${product.name} removed from cart`;
    }

    if (message) {
      setNotification(message);
      window.clearTimeout(notificationTimer.current);
      notificationTimer.current = window.setTimeout(() => {
        setNotification("");
      }, 2500);
    }
  };

  const toggleWishlist = (product) => {
    const currentWish = readStoredList(WISHLIST_KEY);
    const exists = currentWish.some((item) => item.id === product.id);
    const nextWish = exists
      ? currentWish.filter((item) => item.id !== product.id)
      : [
          ...currentWish,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            subtitle: product.subtitle,
            fragrance: product.fragrance,
            price: product.price,
            oldPrice: product.oldPrice,
            discount: product.discount,
            image: product.image,
          },
        ];

    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(nextWish));
      window.dispatchEvent(new Event("devguru-store-updated"));
    } catch {
      /* ignore */
    }

    setWishlist(nextWish.map((item) => item.id));
    setNotification(
      exists
        ? `${product.name} removed from wishlist`
        : `${product.name} added to wishlist`
    );
    window.clearTimeout(notificationTimer.current);
    notificationTimer.current = window.setTimeout(() => {
      setNotification("");
    }, 2500);
  };

  const resetFilters = () => {
    setActiveCategory("All Products");
    setSearch("");
    setSort("featured");
    setMaxPrice(priceCeiling);
    setCurrentPage(1);
  };

  const currentSortLabel =
    sortOptions.find((option) => option.value === sort)?.label || "Featured";

  /* Small helper for the dropdown section header */
  const renderGroupHeader = ({ id, title, hint }) => (
    <button
      type="button"
      className="ProductsMainGroupToggle"
      onClick={() => toggleGroup(id)}
      aria-expanded={openGroups[id]}
      aria-controls={`ProductsMainGroup-${id}`}
    >
      <span className="ProductsMainGroupTitle">
        {title}
        {hint ? <small>{hint}</small> : null}
      </span>
      <span
        className={`ProductsMainChevron ${
          openGroups[id] ? "ProductsMainChevronOpen" : ""
        }`}
        aria-hidden="true"
      >
        ⌄
      </span>
    </button>
  );

  return (
    <section className="ProductsMain">
      {/* CART NOTIFICATION */}
      {notification && (
        <div className="ProductsMainNotification" role="status">
          <span>✓</span> {notification}
        </div>
      )}

      {/* MAIN PRODUCT AREA */}
      <div className="ProductsMainContainer">
        {/* MOBILE FILTER BUTTON */}
        <button
          className="ProductsMainMobileFilter"
          onClick={() => setMobileFilter(!mobileFilter)}
        >
          ☰ {mobileFilter ? "Hide Filters" : "Show Filters"}
          {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </button>

        {/* LEFT FILTER SIDEBAR (sticky) */}
        <aside
          className={`ProductsMainSidebar ${
            mobileFilter ? "ProductsMainSidebarOpen" : ""
          }`}
        >
          <div className="ProductsMainSidebarHeader">
            <div>
              <span className="ProductsMainSmallTitle">PERSONALIZE</span>
              <h3>
                Filters
                {activeFilterCount > 0 && (
                  <em className="ProductsMainBadge">{activeFilterCount}</em>
                )}
              </h3>
            </div>

            <button onClick={resetFilters}>Clear All</button>
          </div>

          {/* SEARCH */}
          <div className="ProductsMainFilterGroup">
            {renderGroupHeader({ id: "search", title: "Search Products" })}

            <div
              id="ProductsMainGroup-search"
              className={`ProductsMainAccordionBody ${
                openGroups.search ? "ProductsMainAccordionOpen" : ""
              }`}
            >
              <div className="ProductsMainAccordionInner">
                <div className="ProductsMainSearchBox">
                  <span>⌕</span>
                  <input
                    type="text"
                    placeholder="Search fragrance..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  {search && (
                    <button
                      type="button"
                      className="ProductsMainSearchClear"
                      onClick={() => {
                        setSearch("");
                        setCurrentPage(1);
                      }}
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* CATEGORIES */}
          <div className="ProductsMainFilterGroup">
            {renderGroupHeader({
              id: "categories",
              title: "Categories",
              hint: activeCategory !== "All Products" ? activeCategory : "",
            })}

            <div
              id="ProductsMainGroup-categories"
              className={`ProductsMainAccordionBody ${
                openGroups.categories ? "ProductsMainAccordionOpen" : ""
              }`}
            >
              <div className="ProductsMainAccordionInner">
                <div className="ProductsMainCategoryList">
                  {categories.map((category) => (
                    <button
                      key={category}
                      className={
                        activeCategory === category
                          ? "ProductsMainCategoryActive"
                          : ""
                      }
                      onClick={() => {
                        setActiveCategory(category);
                        setCurrentPage(1);
                        setMobileFilter(false);
                      }}
                    >
                      <span>{category}</span>
                      <span className="ProductsMainCategoryArrow">›</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* PRICE FILTER */}
          <div className="ProductsMainFilterGroup">
            {renderGroupHeader({
              id: "price",
              title: "Price Range",
              hint:
                maxPrice < priceCeiling
                  ? `Up to ₹${maxPrice.toLocaleString("en-IN")}`
                  : "",
            })}

            <div
              id="ProductsMainGroup-price"
              className={`ProductsMainAccordionBody ${
                openGroups.price ? "ProductsMainAccordionOpen" : ""
              }`}
            >
              <div className="ProductsMainAccordionInner">
                <div className="ProductsMainPriceValue">
                  <span>₹0</span>
                  <strong>₹{maxPrice.toLocaleString("en-IN")}</strong>
                </div>

                <input
                  type="range"
                  min="0"
                  max={priceCeiling}
                  step="50"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="ProductsMainPriceRange"
                  aria-label="Maximum price"
                  style={{
                    "--ProductsMainFill": `${
                      priceCeiling > 0 ? (maxPrice / priceCeiling) * 100 : 100
                    }%`,
                  }}
                />

                <div className="ProductsMainPriceLabels">
                  <span>Budget Friendly</span>
                  <span>Premium</span>
                </div>
              </div>
            </div>
          </div>

          {/* SPECIAL OFFER */}
          <div className="ProductsMainOffer">
            <span className="ProductsMainOfferIcon">✦</span>
            <span>DIVINE MOMENTS</span>
            <h3>Bring Home Peace & Positivity</h3>
            <p>
              Discover our specially curated collection of premium fragrances.
            </p>
            <button onClick={resetFilters}>Explore Collection →</button>
          </div>
        </aside>

        {/* RIGHT PRODUCT CONTENT (scrolls with the page) */}
        <main className="ProductsMainContent">
          {/* TOOLBAR */}
          <div className="ProductsMainToolbar" ref={toolbarRef}>
            <div className="ProductsMainResults">
              <span>OUR COLLECTION</span>
              <h3>
                {activeCategory}
                <small> ({filteredProducts.length} Items)</small>
              </h3>
            </div>

            {/* CUSTOM SORT DROPDOWN */}
            <div className="ProductsMainSort" ref={sortRef}>
              <span className="ProductsMainSortLabel">Sort By:</span>

              <div className="ProductsMainDropdown">
                <button
                  type="button"
                  className={`ProductsMainDropdownButton ${
                    sortOpen ? "ProductsMainDropdownButtonOpen" : ""
                  }`}
                  onClick={() => setSortOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                >
                  <span>{currentSortLabel}</span>
                  <i
                    className={`ProductsMainChevron ${
                      sortOpen ? "ProductsMainChevronOpen" : ""
                    }`}
                    aria-hidden="true"
                  >
                    ⌄
                  </i>
                </button>

                <ul
                  className={`ProductsMainDropdownMenu ${
                    sortOpen ? "ProductsMainDropdownMenuOpen" : ""
                  }`}
                  role="listbox"
                  aria-label="Sort products"
                >
                  {sortOptions.map((option) => (
                    <li key={option.value} role="presentation">
                      <button
                        type="button"
                        role="option"
                        aria-selected={sort === option.value}
                        className={
                          sort === option.value
                            ? "ProductsMainDropdownActive"
                            : ""
                        }
                        onClick={() => {
                          setSort(option.value);
                          setCurrentPage(1);
                          setSortOpen(false);
                        }}
                      >
                        <span>{option.label}</span>
                        {sort === option.value && <b>✓</b>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* PRODUCT GRID */}
          {loading ? (
            <div className="ProductsMainEmpty">
              <span>✧</span>
              <h3>Loading Products...</h3>
              <p>Fetching our fragrance collection from the store.</p>
            </div>
          ) : loadError ? (
            <div className="ProductsMainEmpty">
              <span>✧</span>
              <h3>Could Not Load Products</h3>
              <p>{loadError}</p>
              <button onClick={loadCatalog}>Retry</button>
            </div>
          ) : filteredProducts.length > 0 ? (
            <>
              <div className="ProductsMainGrid" key={safePage}>
                {paginatedProducts.map((product) => {
                  const cartQty = cartQtyMap[product.id] || 0;
                  const maxQty =
                    product.stock > 0
                      ? Math.min(MAX_CART_ITEM_QTY, product.stock)
                      : MAX_CART_ITEM_QTY;
                  const hoverImage = product.gallery?.[1]?.src || "";
                  const liked = wishlist.includes(product.id);
                  const saving =
                    product.oldPrice > product.price
                      ? product.oldPrice - product.price
                      : 0;

                  return (
                    <article className="ProductsMainCard" key={product.id}>
                    {/* IMAGE */}
                    <div className="ProductsMainImageBox">
                      <Link
                        to={`/product/${product.slug}`}
                        state={{ product }}
                        className="ProductsMainCardLink"
                        aria-label={`View ${product.name}`}
                      >
                        {product.image && (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="ProductsMainImgMain"
                            loading="lazy"
                          />
                        )}
                        {hoverImage && (
                          <img
                            src={hoverImage}
                            alt=""
                            aria-hidden="true"
                            className="ProductsMainImgHover"
                            loading="lazy"
                          />
                        )}
                      </Link>

                      {product.discount > 0 && (
                        <span className="ProductsMainDiscount">
                          {product.discount}% OFF
                        </span>
                      )}

                      {product.isBestSeller && product.status !== "Inactive" && (
                        <span className="ProductsMainTag">★ Best Seller</span>
                      )}

                      <button
                        type="button"
                        className={`ProductsMainWishlist ${
                          liked ? "ProductsMainWishlistActive" : ""
                        }`}
                        onClick={() => toggleWishlist(product)}
                        aria-label={
                          liked ? "Remove from wishlist" : "Add to wishlist"
                        }
                        title={liked ? "Saved in wishlist" : "Save to wishlist"}
                      >
                        <FiHeart />
                      </button>

                      <div className="ProductsMainImageOverlay" aria-hidden="true">
                        <span>
                          {product.fragrance
                            ? `✦ ${product.fragrance}`
                            : "View Details"}{" "}
                          <FiArrowRight />
                        </span>
                      </div>
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="ProductsMainDetails">
                      {product.category && (
                        <div className="ProductsMainProductCategory">
                          <span>{product.category}</span>
                          <i aria-hidden="true" />
                        </div>
                      )}

                      <h3>
                        <Link
                          to={`/product/${product.slug}`}
                          state={{ product }}
                          className="ProductsMainTitleLink"
                        >
                          {product.name}
                        </Link>
                      </h3>

                      {product.subtitle && (
                        <p className="ProductsMainSubtitle">
                          {product.subtitle}
                        </p>
                      )}

                      {product.rating > 0 && (
                        <div className="ProductsMainRating">
                          <span
                            className="ProductsMainStars"
                            aria-label={`${product.rating} out of 5 stars`}
                          >
                            <em className="ProductsMainStarsBase">★★★★★</em>
                            <em
                              className="ProductsMainStarsFill"
                              style={{ width: `${(product.rating / 5) * 100}%` }}
                            >
                              ★★★★★
                            </em>
                          </span>
                          <small>
                            {product.rating.toFixed(1)}
                            {product.reviews > 0
                              ? ` (${product.reviews} ${
                                  product.reviews === 1 ? "review" : "reviews"
                                })`
                              : ""}
                          </small>
                        </div>
                      )}

                      {(product.sticks || product.duration || product.fragrance) && (
                        <div className="ProductsMainFeatures">
                          {product.sticks && (
                            <span title={product.sticks}>
                              <FiPackage className="ProductsMainFeatureIcon" />
                              <em>{product.sticks}</em>
                            </span>
                          )}
                          {product.duration && (
                            <span title={product.duration}>
                              <FiClock className="ProductsMainFeatureIcon" />
                              <em>{product.duration}</em>
                            </span>
                          )}
                          {product.fragrance && (
                            <span title={product.fragrance}>
                              <FiFeather className="ProductsMainFeatureIcon" />
                              <em>{product.fragrance}</em>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="ProductsMainPrice">
                        <div className="ProductsMainPriceNums">
                          <strong>
                            ₹{product.price.toLocaleString("en-IN")}
                          </strong>
                          {product.oldPrice > product.price && (
                            <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
                          )}
                        </div>
                        {saving > 0 && (
                          <span className="ProductsMainSaving">
                            Save ₹{saving.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>

                      {cartQty > 0 ? (
                        <div
                          className="ProductsMainQtyControl"
                          role="group"
                          aria-label={`${product.name} quantity in cart`}
                        >
                          <button
                            type="button"
                            className="ProductsMainQtyBtn"
                            onClick={() => handleCartDelta(product, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                          >
                            <FiMinus />
                          </button>
                          <span className="ProductsMainQtyValue" aria-live="polite">
                            {cartQty} in cart
                          </span>
                          <button
                            type="button"
                            className="ProductsMainQtyBtn"
                            onClick={() => handleCartDelta(product, 1)}
                            disabled={cartQty >= maxQty}
                            aria-label={`Increase ${product.name} quantity`}
                          >
                            <FiPlus />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="ProductsMainAddButton"
                          onClick={() => handleCartDelta(product, 1)}
                        >
                          <FiShoppingCart className="ProductsMainCartIcon" />
                          <span>Add to Cart</span>
                          <FiArrowRight className="ProductsMainButtonArrow" />
                        </button>
                      )}
                    </div>
                  </article>
                  );
                })}
              </div>

              {/* PAGINATION */}
              <nav
                className="ProductsMainPagination"
                aria-label="Product pages"
              >
                <p className="ProductsMainPaginationInfo">
                  Showing{" "}
                  <strong>
                    {showingFrom}–{showingTo}
                  </strong>{" "}
                  of <strong>{filteredProducts.length}</strong> products
                </p>

                <div className="ProductsMainPaginationControls">
                  <button
                    className="ProductsMainPageNav"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                    aria-label="Previous page"
                  >
                    <span aria-hidden="true">‹</span>
                    <em>Previous</em>
                  </button>

                  <ul className="ProductsMainPageList">
                    {getPageNumbers(safePage, totalPages).map((page) =>
                      typeof page === "number" ? (
                        <li key={page}>
                          <button
                            className={`ProductsMainPageNumber ${
                              page === safePage
                                ? "ProductsMainPageActive"
                                : ""
                            }`}
                            onClick={() => goToPage(page)}
                            aria-label={`Page ${page}`}
                            aria-current={
                              page === safePage ? "page" : undefined
                            }
                          >
                            {page}
                          </button>
                        </li>
                      ) : (
                        <li key={page} className="ProductsMainPageDots">
                          …
                        </li>
                      )
                    )}
                  </ul>

                  <button
                    className="ProductsMainPageNav"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                    aria-label="Next page"
                  >
                    <em>Next</em>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>

                <p className="ProductsMainPaginationPage">
                  Page {safePage} of {totalPages}
                </p>
              </nav>
            </>
          ) : (
            <div className="ProductsMainEmpty">
              <span>✧</span>
              <h3>No Products Found</h3>
              <p>
                {products.length === 0
                  ? "No products are currently available in the store."
                  : "We couldn't find products matching your filters. Try changing your search or category."}
              </p>
              {products.length > 0 && (
                <button onClick={resetFilters}>View All Products</button>
              )}
            </div>
          )}

          {/* BOTTOM NOTE */}
          <div className="ProductsMainBottomNote">
            <span>✦</span>
            Crafted with devotion. Made to create beautiful moments.
            <span>✦</span>
          </div>
        </main>
      </div>

      {/* FLOATING CART COUNT */}
      <div className="ProductsMainCartCount" aria-label="Cart items">
        <span>🛒</span>
        <strong>{cartCount}</strong>
      </div>
    </section>
  );
};

export default ProductsMain;