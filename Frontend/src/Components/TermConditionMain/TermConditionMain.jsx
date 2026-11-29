import React from "react";
import "./TermConditionMain.css";

/* ---------- Simple inline SVG icons (no extra packages needed) ---------- */
const iconProps = {
  width: 30,
  height: 30,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

const CheckIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l3 3 5-6" />
  </svg>
);

const GlobeIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
  </svg>
);

const TagIcon = () => (
  <svg {...iconProps}>
    <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
    <circle cx="7.5" cy="7.5" r="1.3" />
  </svg>
);

const CardIcon = () => (
  <svg {...iconProps}>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 10h19" />
    <path d="M6 15h4" />
  </svg>
);

const TruckIcon = () => (
  <svg {...iconProps}>
    <path d="M2 6h11v10H2z" />
    <path d="M13 10h4.5L21 13v3h-8" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);

const ReturnIcon = () => (
  <svg {...iconProps}>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </svg>
);

const CopyrightIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <path d="M14.8 9.5a3.5 3.5 0 1 0 0 5" />
  </svg>
);

const ShieldIcon = () => (
  <svg {...iconProps}>
    <path d="M12 3l8 3v5.5c0 5-3.4 8.4-8 9.5-4.6-1.1-8-4.5-8-9.5V6z" />
    <path d="M12 8v5" />
    <circle cx="12" cy="16" r="0.6" />
  </svg>
);

const RefreshIcon = () => (
  <svg {...iconProps}>
    <path d="M21 4v5h-5" />
    <path d="M3 20v-5h5" />
    <path d="M19.5 9A8 8 0 0 0 5.6 6.6L3 9m18 6l-2.6 2.4A8 8 0 0 1 4.5 15" />
  </svg>
);

const MailIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);

const LotusIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3c1.6 2.2 2.4 4.4 2.4 6.6 0 2-1 3.8-2.4 5.2-1.4-1.4-2.4-3.2-2.4-5.2C9.6 7.4 10.4 5.2 12 3z" />
    <path d="M5 8c2.2.2 4.2 1.2 5.4 3-.6 2.2-2.2 3.8-4.4 4.4C4.2 14.2 3.4 12 3.6 9.8L5 8z" opacity=".75" />
    <path d="M19 8c-2.2.2-4.2 1.2-5.4 3 .6 2.2 2.2 3.8 4.4 4.4 1.8-1.2 2.6-3.4 2.4-5.6L19 8z" opacity=".75" />
    <path d="M12 21c-3.6 0-6.6-1.6-8-4 2.6-.4 5 .4 8 3 3-2.6 5.4-3.4 8-3-1.4 2.4-4.4 4-8 4z" opacity=".55" />
  </svg>
);

/* ---------- Terms content ---------- */
const sections = [
  {
    id: "acceptance-of-terms",
    title: "Acceptance of Terms",
    icon: <CheckIcon />,
    text: "By visiting or placing an order on our website, you agree to follow these Terms & Conditions. If you do not agree with any part, please do not use our website or services.",
  },
  {
    id: "use-of-website",
    title: "Use of Our Website",
    icon: <GlobeIcon />,
    text: "You may use this website only for lawful purposes. Please do not misuse the site, attempt to disturb its working, or use it in a way that harms other visitors or Devguru Agarbatti.",
  },
  {
    id: "products-and-pricing",
    title: "Products & Pricing",
    icon: <TagIcon />,
    text: "We try to show our agarbatti, dhoop and puja products with accurate descriptions, images and prices. Fragrance, packaging and colour may vary slightly, and prices may change without prior notice.",
  },
  {
    id: "orders-and-payments",
    title: "Orders & Payments",
    icon: <CardIcon />,
    text: "An order is confirmed only after successful payment or acceptance by us. We reserve the right to cancel or refuse any order in case of stock issues, pricing errors or suspected misuse.",
  },
  {
    id: "shipping-and-delivery",
    title: "Shipping & Delivery",
    icon: <TruckIcon />,
    text: "We deliver through trusted courier partners. Delivery times are estimates and may be affected by location, weather or festival rush. Please give a correct address and phone number.",
  },
  {
    id: "returns-and-refunds",
    title: "Returns & Refunds",
    icon: <ReturnIcon />,
    text: "If you receive a damaged or wrong product, contact us within 48 hours of delivery with photos. Opened or used incense products cannot be returned for hygiene and quality reasons.",
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property",
    icon: <CopyrightIcon />,
    text: "All logos, images, text and designs on this website belong to Devguru Agarbatti. You may not copy, reuse or distribute them without our written permission.",
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of Liability",
    icon: <ShieldIcon />,
    text: "Our products should be used as directed and kept away from children and flammable items. Devguru Agarbatti is not liable for any loss arising from misuse of products or from delays beyond our control.",
  },
  {
    id: "changes-to-terms",
    title: "Changes to These Terms",
    icon: <RefreshIcon />,
    text: "We may update these Terms & Conditions from time to time. The latest version will always be available on this page, and continued use of the website means you accept the changes.",
  },
  {
    id: "contact-us",
    title: "Contact Us",
    icon: <MailIcon />,
    text: "If you have any questions about our Terms & Conditions, feel free to contact us at support@devguruagarbatti.com and we will be happy to help.",
  },
];

/* ---------- Component ---------- */
const TermConditionMain = () => {
  return (
    <section className="TermConditionMain" aria-labelledby="TermConditionMain-heading">
      <span className="TermConditionMain__petal TermConditionMain__petal--one" aria-hidden="true" />
      <span className="TermConditionMain__petal TermConditionMain__petal--two" aria-hidden="true" />

      <div className="TermConditionMain__container">
        <header className="TermConditionMain__header">
          <div className="TermConditionMain__lotus" aria-hidden="true">
            <span className="TermConditionMain__lotusLine" />
            <LotusIcon />
            <span className="TermConditionMain__lotusLine TermConditionMain__lotusLine--right" />
          </div>
          <h1 id="TermConditionMain-heading" className="TermConditionMain__title">
            Terms &amp; Conditions
          </h1>
          <p className="TermConditionMain__updated">Last updated: November 30, 2026</p>
        </header>

        <p className="TermConditionMain__intro">
          Welcome to <span className="TermConditionMain__brand">Devguru Agarbatti</span>. These
          Terms &amp; Conditions explain the rules for using our website and buying our products.
          Please read them carefully before you shop with us.
        </p>

        <ul className="TermConditionMain__list">
          {sections.map((item) => (
            <li key={item.id} id={item.id} className="TermConditionMain__card">
              <div className="TermConditionMain__iconWrap">{item.icon}</div>
              <div className="TermConditionMain__content">
                <h2 className="TermConditionMain__cardTitle">{item.title}</h2>
                <p className="TermConditionMain__cardText">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <footer className="TermConditionMain__footer">
          <span className="TermConditionMain__footerLotus" aria-hidden="true">
            <LotusIcon />
          </span>
          <p className="TermConditionMain__footerText">Thank you for choosing Devguru Agarbatti.</p>
        </footer>
      </div>
    </section>
  );
};

export default TermConditionMain;