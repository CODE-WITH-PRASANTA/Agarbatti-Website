
import React, { useEffect, useState } from "react";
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
import PrivacyPolicy from "./Pages/PrivacyPolicy/PrivacyPolicy.jsx";
import TermCondition from "./Pages/TermCondition/TermCondition.jsx";

import FloatingIcons from "./Components/FloatingIcons/FloatingIcons.jsx";
import PageLoader from "./Components/PageLoader/PageLoader.jsx";
import Products from "./Pages/Products/Products.jsx";
import ProductDetails from "./Pages/ProductDetails/ProductDetails.jsx";
import Blog from "./Pages/Blog/Blog.jsx";
import BlogDetails from "./Pages/BlogDetails/BlogDetails.jsx";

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
  return (
    <BrowserRouter>
      <ScrollToTop />

      <InitialPageLoader />

      <Topbar />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/account" element={<Account />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product" element={<Products/>} />
        <Route path="/product-details" element={<ProductDetails/>} />

        <Route path="/blog" element={<Blog/>} />
        <Route path="/blog-details" element={<BlogDetails/>} />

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
