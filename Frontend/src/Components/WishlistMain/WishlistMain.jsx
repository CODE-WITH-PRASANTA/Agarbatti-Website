import { useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiTrash2, FiArrowRight } from "react-icons/fi";
import "./WishlistMain.css";

const WISHLIST_KEY = "devguru_wishlist";
const CART_KEY = "devguru_cart";

const readList = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const notifyStoreUpdate = () => {
  window.dispatchEvent(new Event("devguru-store-updated"));
};

const WishlistMain = () => {
  const [items, setItems] = useState(() => readList(WISHLIST_KEY));
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const removeFromWishlist = (id) => {
    const next = items.filter((item) => item.id !== id);
    setItems(next);
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      notifyStoreUpdate();
    } catch {
      /* ignore */
    }
    showToast("Removed from wishlist");
  };

  const moveToCart = (item) => {
    const cart = readList(CART_KEY);
    const existing = cart.find((c) => c.id === item.id);
    const nextCart = existing
      ? cart.map((c) => (c.id === item.id ? { ...c, qty: (Number(c.qty) || 1) + 1 } : c))
      : [
          ...cart,
          {
            id: item.id,
            slug: item.slug,
            name: item.name,
            fragrance: item.fragrance || item.category || "Natural",
            price: Number(item.price) || 0,
            image: item.image || "",
            qty: 1,
          },
        ];

    const nextWishlist = items.filter((w) => w.id !== item.id);
    setItems(nextWishlist);

    try {
      localStorage.setItem(CART_KEY, JSON.stringify(nextCart));
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(nextWishlist));
      notifyStoreUpdate();
    } catch {
      /* ignore */
    }
    showToast(`${item.name} moved to cart`);
  };

  return (
    <section className="WishlistMain">
      {toast && (
        <div className="WishlistMain__toast" role="status">
          {toast}
        </div>
      )}

      <div className="WishlistMain__container">
        {items.length === 0 ? (
          <div className="WishlistMain__empty">
            <span className="WishlistMain__emptyIcon">
              <FiHeart />
            </span>
            <h2>Your Wishlist is Empty</h2>
            <p>
              Save your favorite Devguru fragrances while browsing so you can
              revisit or add them to your cart anytime.
            </p>
            <Link to="/product" className="WishlistMain__exploreBtn">
              Explore Products <FiArrowRight />
            </Link>
          </div>
        ) : (
          <div className="WishlistMain__grid">
            {items.map((item) => (
              <article key={item.id} className="WishlistMain__card">
                <Link
                  to={item.slug ? `/product/${item.slug}` : "/product"}
                  state={{ product: item }}
                  className="WishlistMain__imageWrap"
                >
                  {item.image && <img src={item.image} alt={item.name} />}
                  {item.discount > 0 && (
                    <span className="WishlistMain__badge">{item.discount}% OFF</span>
                  )}
                </Link>

                <div className="WishlistMain__body">
                  {item.category && (
                    <span className="WishlistMain__category">{item.category}</span>
                  )}

                  <h3 className="WishlistMain__title">
                    <Link
                      to={item.slug ? `/product/${item.slug}` : "/product"}
                      state={{ product: item }}
                    >
                      {item.name}
                    </Link>
                  </h3>

                  {item.subtitle && (
                    <p className="WishlistMain__subtitle">{item.subtitle}</p>
                  )}

                  <div className="WishlistMain__priceRow">
                    <strong>₹{Number(item.price || 0).toLocaleString("en-IN")}</strong>
                    {item.oldPrice > item.price && (
                      <del>₹{Number(item.oldPrice).toLocaleString("en-IN")}</del>
                    )}
                  </div>

                  <div className="WishlistMain__actions">
                    <button
                      type="button"
                      className="WishlistMain__cartBtn"
                      onClick={() => moveToCart(item)}
                    >
                      <FiShoppingCart /> Add to Cart
                    </button>
                    <button
                      type="button"
                      className="WishlistMain__removeBtn"
                      onClick={() => removeFromWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default WishlistMain;
