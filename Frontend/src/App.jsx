
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Topbar from "./Components/Topbar/Topbar.jsx";
import Navbar from "./Components/Navbar/Navbar.jsx";
import Footer from "./Components/Footer/Footer.jsx";

import Home from "./Pages/Home/Home.jsx";
import About from "./Pages/About/About.jsx";
import Faq from "./Pages/Faq/Faq.jsx";
import Contact from "./Pages/Contact/Contact.jsx";
import Account from "./Pages/Account/Account.jsx";
import Cart from "./Pages/Cart/Cart.jsx";
import Wishlist from "./Pages/Wishlist/Wishlist.jsx";
import PrivacyPolicy from "./Pages/PrivacyPolicy/PrivacyPolicy.jsx";
import TermCondition from "./Pages/TermCondition/TermCondition.jsx";

import FloatingIcons from "./Components/FloatingIcons/FloatingIcons.jsx";
import PageLoader from "./Components/PageLoader/PageLoader.jsx";

import Products from "./Pages/Products/Products.jsx";
import ProductDetails from "./Pages/ProductDetails/ProductDetails.jsx";

import Blog from "./Pages/Blog/Blog.jsx";
import BlogDetails from "./Pages/BlogDetails/BlogDetails.jsx";
import OrderDetails from "./Pages/OrderDetails/OrderDetails.jsx";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const ACCOUNT_KEY = "devguruAccountUser";

// Scroll to top
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname]);

  return null;
};

// Show loader only on initial page load / refresh
const InitialPageLoader = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return <PageLoader />;
};

const App = () => {
  useEffect(() => {
    if (!API_URL) return undefined;

    let active = true;

    fetch(`${API_URL}/auth/me`, {
      credentials: "include",
    })
      .then(async (res) => {
        if (!active) return;

        const data = await res.json().catch(() => null);

        if (res.ok && data?.success && data?.data) {
          localStorage.setItem(
            ACCOUNT_KEY,
            JSON.stringify(data.data)
          );
        } else if (res.status === 401 || res.status === 403) {
          localStorage.removeItem(ACCOUNT_KEY);
        }

        window.dispatchEvent(
          new Event("devguru-store-updated")
        );
      })
      .catch(() => {
        // Ignore offline error
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />

      <InitialPageLoader />

      <Topbar />
      <Navbar />

      <Routes>
        {/* Home and General Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />

        {/* Account Pages */}
        <Route path="/login" element={<Account />} />
        <Route path="/profile" element={<Account />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders/:id" element={<OrderDetails />} />

        {/* Product Pages */}
        <Route path="/product" element={<Products />} />
        <Route path="/product/:slug" element={<ProductDetails />} />

        {/* Blog Pages */}
        <Route path="/blog" element={<Blog />} />
        <Route path="/blogs/:slug" element={<BlogDetails />} />

        {/* Policy Pages */}
        <Route
          path="/privacy-policy"
          element={<PrivacyPolicy />}
        />

        <Route
          path="/terms-and-conditions"
          element={<TermCondition />}
        />
      </Routes>

      <Footer />
      <FloatingIcons />
    </BrowserRouter>
  );
};

export default App;
