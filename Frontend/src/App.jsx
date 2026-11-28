
import React, { useEffect } from "react";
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

// Scroll to top component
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

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Topbar />
      <Navbar />

      <Routes>
        {/* Home Page */}
        <Route path="/" element={<Home />} />

        {/* About Page */}
        <Route path="/about" element={<About />} />

        {/* FAQ Page */}
        <Route path="/faq" element={<Faq />} />

        {/* Contact Page */}
        <Route path="/contact" element={<Contact />} />

        {/* Account Page */}
        <Route path="/account" element={<Account />} />

        {/* Cart Page */}
        <Route path="/cart" element={<Cart />} />
        
        <Route path="/privacy-policy" element={<PrivacyPolicy/>} />
        <Route path="/terms-and-conditions" element={<TermCondition/>} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
};

export default App;
