import React from 'react'
import { Link } from 'react-router-dom'
import { FiPhone, FiMail, FiMapPin, FiInstagram, FiFacebook, FiYoutube } from 'react-icons/fi'
import './Footer.css'
import logo from '../../assets/Devguru.png'

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__glow" aria-hidden="true" />

      <div className="footer__container">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__col footer__col--brand">
            <Link to="/" className="footer__logo" aria-label="Devguru Agarbatti home">
              <img src={logo} alt="Devguru Agarbatti" className="footer__logo-img" />
            </Link>

            <p className="footer__about">
              Pure, handcrafted incense made to bring calm, devotion and
              fragrance into every home. Light a stick and take a moment.
            </p>

            <div className="footer__social">
              <a href="#" className="footer__social-link" aria-label="Instagram">
                <FiInstagram />
              </a>
              <a href="#" className="footer__social-link" aria-label="Facebook">
                <FiFacebook />
              </a>
              <a href="#" className="footer__social-link" aria-label="YouTube">
                <FiYoutube />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="footer__col">
            <h4 className="footer__title">Quick Links</h4>
            <ul className="footer__list">
              <li><Link to="/" className="footer__link">Home</Link></li>
              <li><Link to="/about" className="footer__link">About</Link></li>
              <li><Link to="/product" className="footer__link">Product</Link></li>
              <li><Link to="/faq" className="footer__link">FAQ</Link></li>
              <li><Link to="/contact" className="footer__link">Contact</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="footer__col">
            <h4 className="footer__title">My Account</h4>
            <ul className="footer__list">
              <li><Link to="/account" className="footer__link">Account</Link></li>
              <li><Link to="/cart" className="footer__link">Add to Cart</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer__col">
            <h4 className="footer__title">Get in Touch</h4>
            <ul className="footer__list footer__list--contact">
              <li className="footer__contact-item">
                <FiPhone className="footer__contact-icon" />
                <a href="tel:+910000000000" className="footer__link">+91 00000 00000</a>
              </li>
              <li className="footer__contact-item">
                <FiMail className="footer__contact-icon" />
                <a href="mailto:info@devguruagarbatti.com" className="footer__link">
                  info@devguruagarbatti.com
                </a>
              </li>
              <li className="footer__contact-item">
                <FiMapPin className="footer__contact-icon" />
                <span className="footer__text">Your address here, Odisha, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__divider" aria-hidden="true" />

        {/* Bottom bar */}
        <div className="footer__bottom">
          <p className="footer__developed">
            Developed by{' '}
            <a
              href="https://prwebstock.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__developer"
            >
              PR WEBSTOCK
            </a>
          </p>

          <p className="footer__copy">
            &copy; {year} Devguru Agarbatti. All rights reserved.
          </p>

          <div className="footer__legal">
            <Link to="/privacy-policy" className="footer__legal-link">Privacy Policy</Link>
            <span className="footer__legal-dot" aria-hidden="true" />
            <Link to="/terms-and-conditions" className="footer__legal-link">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer