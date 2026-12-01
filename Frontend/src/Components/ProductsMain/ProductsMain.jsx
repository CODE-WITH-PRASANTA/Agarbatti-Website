import React, { useEffect, useMemo, useRef, useState } from "react";
import "./ProductsMain.css";

import product1 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.01.jpeg";
import product2 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.02.jpeg";
import product3 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.04.jpeg";
import product4 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.06.jpeg";
import product5 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.07.jpeg";
import product6 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.09.jpeg";
import product7 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.11.jpeg";
import product8 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.13.jpeg";
import product9 from "../../assets/WhatsApp Image 2026-11-27 at 12.05.15.jpeg";

/* Products shown per page. Pagination appears once you have more than this. */
const ITEMS_PER_PAGE = 9;
const MAX_PRICE = 1500;

const products = [
  {
    id: 1,
    name: "Devguru Pooja Gift Set",
    category: "Gift Sets",
    subtitle: "Premium Agarbatti Collection",
    image: product1,
    price: 475,
    oldPrice: 600,
    discount: 21,
    sticks: "90 Sticks",
    duration: "2 hours+",
    fragrance: "Nostalgia",
    tag: "Bestseller",
    rating: 4.9,
  },
  {
    id: 2,
    name: "Bulgarian Rose",
    category: "Dhoop Sticks",
    subtitle: "Premium Long Dhoop",
    image: product2,
    price: 165,
    oldPrice: 195,
    discount: 15,
    sticks: "20 Sticks",
    duration: "90 minutes",
    fragrance: "Rose",
    tag: "Popular",
    rating: 4.8,
  },
  {
    id: 3,
    name: "Festive Mini Gift Box",
    category: "Gift Sets",
    subtitle: "Perfect Festival Gifting",
    image: product3,
    price: 1199,
    oldPrice: 2499,
    discount: 52,
    sticks: "7 Gift Sticks",
    duration: "2 hours+",
    fragrance: "Multiple",
    tag: "Special Offer",
    rating: 4.9,
  },
  {
    id: 4,
    name: "Divine Dhoop & Cones Set",
    category: "Gift Sets",
    subtitle: "Traditional Fragrance",
    image: product4,
    price: 1399,
    oldPrice: 1899,
    discount: 26,
    sticks: "120 Sticks",
    duration: "2 hours+",
    fragrance: "Multiple",
    tag: "Limited Offer",
    rating: 4.7,
  },
  {
    id: 5,
    name: "Premium Devguru Dhoop",
    category: "Dhoop Sticks",
    subtitle: "Long Lasting Fragrance",
    image: product5,
    price: 199,
    oldPrice: 249,
    discount: 20,
    sticks: "40 Sticks",
    duration: "90 minutes",
    fragrance: "Traditional",
    tag: "Popular",
    rating: 4.8,
  },
  {
    id: 6,
    name: "Natural Mogra Agarbatti",
    category: "Agarbatti",
    subtitle: "Fresh Floral Fragrance",
    image: product6,
    price: 149,
    oldPrice: 179,
    discount: 17,
    sticks: "100 Sticks",
    duration: "45 minutes",
    fragrance: "Mogra",
    tag: "Bestseller",
    rating: 4.9,
  },
  {
    id: 7,
    name: "Premium Kasturi",
    category: "Agarbatti",
    subtitle: "Rich & Elegant Aroma",
    image: product7,
    price: 225,
    oldPrice: 275,
    discount: 18,
    sticks: "100 Sticks",
    duration: "60 minutes",
    fragrance: "Kasturi",
    tag: "Trending",
    rating: 4.8,
  },
  {
    id: 8,
    name: "Sandalwood Agarbatti",
    category: "Agarbatti",
    subtitle: "Calming Sandalwood Aroma",
    image: product8,
    price: 175,
    oldPrice: 220,
    discount: 20,
    sticks: "100 Sticks",
    duration: "45 minutes",
    fragrance: "Sandalwood",
    tag: "Popular",
    rating: 4.7,
  },
  {
    id: 9,
    name: "Divine Dhoop Collection",
    category: "Dhoop Sticks",
    subtitle: "A Sacred Fragrance Experience",
    image: product9,
    price: 299,
    oldPrice: 349,
    discount: 14,
    sticks: "50 Sticks",
    duration: "90 minutes",
    fragrance: "Divine",
    tag: "New Arrival",
    rating: 4.8,
  },
];

const categories = ["All Products", "Agarbatti", "Dhoop Sticks", "Gift Sets"];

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

const ProductsMain = () => {
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [wishlist, setWishlist] = useState([]);
  const [cartCount, setCartCount] = useState(0);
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

  const toggleGroup = (key) =>
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const activeFilterCount =
    (activeCategory !== "All Products" ? 1 : 0) +
    (search.trim() ? 1 : 0) +
    (maxPrice < MAX_PRICE ? 1 : 0);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory !== "All Products") {
      result = result.filter((item) => item.category === activeCategory);
    }

    if (search.trim()) {
      result = result.filter((item) =>
        item.name.toLowerCase().includes(search.trim().toLowerCase())
      );
    }

    result = result.filter((item) => item.price <= maxPrice);

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [activeCategory, search, sort, maxPrice]);

  /* PAGINATION */
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const showingFrom = filteredProducts.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredProducts.length
  );

  /* Go back to page 1 whenever filters change */
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, search, sort, maxPrice]);

  /* Safety: never stay on a page that no longer exists */
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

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

  /* Clear timer on unmount */
  useEffect(() => {
    return () => window.clearTimeout(notificationTimer.current);
  }, []);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);

    window.requestAnimationFrame(() => {
      toolbarRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const addToCart = (product) => {
    setCartCount((prev) => prev + 1);
    setNotification(`${product.name} added to cart!`);

    window.clearTimeout(notificationTimer.current);
    notificationTimer.current = window.setTimeout(() => {
      setNotification("");
    }, 2500);
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setActiveCategory("All Products");
    setSearch("");
    setSort("featured");
    setMaxPrice(MAX_PRICE);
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
      {/* PAGE INTRO */}
      <div className="ProductsMainIntro">
        <span className="ProductsMainEyebrow">✦ DEV GURU AGARBATTI ✦</span>

        <h2>
          Discover Our <span>Collection</span>
        </h2>

        <p>
          Explore premium fragrances crafted to bring peace, positivity and
          divine moments into your home.
        </p>

        <div className="ProductsMainIntroLine">
          <span></span>
          <i>✦</i>
          <span></span>
        </div>
      </div>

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
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      type="button"
                      className="ProductsMainSearchClear"
                      onClick={() => setSearch("")}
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
                maxPrice < MAX_PRICE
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
                  max={MAX_PRICE}
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="ProductsMainPriceRange"
                  aria-label="Maximum price"
                  style={{
                    "--ProductsMainFill": `${(maxPrice / MAX_PRICE) * 100}%`,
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
          {filteredProducts.length > 0 ? (
            <>
              <div className="ProductsMainGrid" key={currentPage}>
                {paginatedProducts.map((product) => (
                  <article className="ProductsMainCard" key={product.id}>
                    {/* IMAGE */}
                    <div className="ProductsMainImageBox">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                      />

                      <span className="ProductsMainDiscount">
                        {product.discount}% OFF
                      </span>

                      <span className="ProductsMainTag">{product.tag}</span>

                      <button
                        className={`ProductsMainWishlist ${
                          wishlist.includes(product.id)
                            ? "ProductsMainWishlistActive"
                            : ""
                        }`}
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={
                          wishlist.includes(product.id)
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                      >
                        {wishlist.includes(product.id) ? "♥" : "♡"}
                      </button>

                      <div className="ProductsMainImageOverlay">
                        <span>✦ Premium Fragrance ✦</span>
                      </div>
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="ProductsMainDetails">
                      <div className="ProductsMainProductCategory">
                        {product.category}
                        <span>✦</span>
                      </div>

                      <h3>{product.name}</h3>

                      <p className="ProductsMainSubtitle">
                        {product.subtitle}
                      </p>

                      <div className="ProductsMainRating">
                        <span>★★★★★</span>
                        <small>{product.rating} / 5</small>
                      </div>

                      <div className="ProductsMainFeatures">
                        <span>♧ {product.sticks}</span>
                        <span>◷ {product.duration}</span>
                        <span>✧ {product.fragrance}</span>
                      </div>

                      <div className="ProductsMainPrice">
                        <strong>
                          ₹{product.price.toLocaleString("en-IN")}
                        </strong>
                        <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
                      </div>

                      <div className="ProductsMainSaving">
                        You save ₹
                        {(product.oldPrice - product.price).toLocaleString(
                          "en-IN"
                        )}
                      </div>

                      <button
                        className="ProductsMainAddButton"
                        onClick={() => addToCart(product)}
                      >
                        <span>🛒</span>
                        ADD TO CART
                        <span className="ProductsMainButtonArrow">→</span>
                      </button>
                    </div>
                  </article>
                ))}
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
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <span aria-hidden="true">‹</span>
                    <em>Previous</em>
                  </button>

                  <ul className="ProductsMainPageList">
                    {getPageNumbers(currentPage, totalPages).map((page) =>
                      typeof page === "number" ? (
                        <li key={page}>
                          <button
                            className={`ProductsMainPageNumber ${
                              page === currentPage
                                ? "ProductsMainPageActive"
                                : ""
                            }`}
                            onClick={() => goToPage(page)}
                            aria-label={`Page ${page}`}
                            aria-current={
                              page === currentPage ? "page" : undefined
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
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                  >
                    <em>Next</em>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>

                <p className="ProductsMainPaginationPage">
                  Page {currentPage} of {totalPages}
                </p>
              </nav>
            </>
          ) : (
            <div className="ProductsMainEmpty">
              <span>✧</span>
              <h3>No Products Found</h3>
              <p>
                We couldn't find products matching your filters. Try changing
                your search or category.
              </p>
              <button onClick={resetFilters}>View All Products</button>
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