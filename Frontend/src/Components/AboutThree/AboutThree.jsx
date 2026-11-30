import React from "react";
import "./AboutThree.css";
import aboutImage from "../../assets/about-3.png";

const features = [
  {
    id: "01",
    title: "Piety in Every Stick",
    text: "Each Devguru Agarbatti is made to deepen your prayer, aarti and meditation with calm, devotion and purity.",
  },
  {
    id: "02",
    title: "Natural & Pure Fragrance",
    text: "Crafted from natural ingredients and recycled temple flowers, with no harmful chemicals or synthetic dyes.",
  },
  {
    id: "03",
    title: "Blessed with Tradition",
    text: "Trusted by families across India for long-lasting fragrance, spiritual essence and positive energy.",
  },
];

const AboutThree = () => {
  return (
    <section className="AboutThree">
      <div className="AboutThree__container">
        {/* LEFT: IMAGE */}
        <div className="AboutThree__left">
          <div className="AboutThree__image-wrapper">
            <span className="AboutThree__leaf AboutThree__leaf--top" />
            <span className="AboutThree__leaf AboutThree__leaf--bottom" />

            <div className="AboutThree__image-frame">
              <img
                src={aboutImage}
                alt="Devguru Agarbatti - pure, pious and natural incense"
                className="AboutThree__image"
                loading="lazy"
              />
            </div>

            <div className="AboutThree__badge">
              <span className="AboutThree__badge-number">100%</span>
              <span className="AboutThree__badge-text">Natural &amp; Pure</span>
            </div>
          </div>
        </div>

        {/* RIGHT: CONTENT */}
        <div className="AboutThree__right">
          <div className="AboutThree__eyebrow">
            <span className="AboutThree__eyebrow-line" />
            <span className="AboutThree__eyebrow-text">DEVGURU AGARBATTI</span>
          </div>

          <h2 className="AboutThree__title">
            Where Piety Meets <span className="AboutThree__title-accent">Fragrance</span>
          </h2>

          <div className="AboutThree__divider">
            <span className="AboutThree__divider-line" />
            <svg
              className="AboutThree__divider-icon"
              viewBox="0 0 64 40"
              aria-hidden="true"
            >
              <path
                d="M32 4c3 8 3 16 0 24-3-8-3-16 0-24zM14 12c6 4 10 10 12 18-7-2-11-8-12-18zM50 12c-6 4-10 10-12 18 7-2 11-8 12-18zM4 22c7 1 13 5 18 12-8 0-15-4-18-12zM60 22c-7 1-13 5-18 12 8 0 15-4 18-12z"
                fill="currentColor"
              />
            </svg>
            <span className="AboutThree__divider-line" />
          </div>

          <p className="AboutThree__description">
            At Devguru Agarbatti, every fragrance is created with faith, piety
            and devotion. Our premium agarbatti turns your daily worship into a
            peaceful, spiritual experience that fills your home with positivity
            and blessings.
          </p>

          <ul className="AboutThree__list">
            {features.map((item) => (
              <li className="AboutThree__item" key={item.id}>
                <div className="AboutThree__item-icon">
                  <span className="AboutThree__item-number">{item.id}</span>
                </div>
                <div className="AboutThree__item-content">
                  <h3 className="AboutThree__item-title">{item.title}</h3>
                  <p className="AboutThree__item-text">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <a href="/product" className="AboutThree__button">
            Explore Our Products
            <span className="AboutThree__button-arrow">&rarr;</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default AboutThree;