import React from "react";
import "./PrivacyPolicyMain.css";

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

const LockIcon = () => (
  <svg {...iconProps}>
    <rect x="4" y="10" width="16" height="11" rx="2.5" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    <circle cx="12" cy="15.5" r="1.3" />
  </svg>
);

const GearIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </svg>
);

const EyeOffIcon = () => (
  <svg {...iconProps}>
    <path d="M17.9 17.9A10.1 10.1 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9" />
    <path d="M9.9 4.2A9.7 9.7 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2" />
    <path d="M14.1 14.1a3 3 0 1 1-4.2-4.2" />
    <path d="M1 1l22 22" />
  </svg>
);

const HandshakeIcon = () => (
  <svg {...iconProps}>
    <path d="M11 17l2 2a1.4 1.4 0 0 0 2-2" />
    <path d="M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2L15 11" />
    <path d="M2 11l4-4 5 1 3-2 4 3 4-1" />
    <path d="M2 11l6 6a1.4 1.4 0 0 0 2-2" />
    <path d="M8 13l3 3" />
  </svg>
);

const MailIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);

const CookieIcon = () => (
  <svg {...iconProps}>
    <path d="M21 12a9 9 0 1 1-9-9 3.5 3.5 0 0 0 4 4 3 3 0 0 0 4 4 2 2 0 0 0 1 1z" />
    <circle cx="8.5" cy="10" r="1" />
    <circle cx="11" cy="15" r="1" />
    <circle cx="15.5" cy="15.5" r="1" />
  </svg>
);

const ShareIcon = () => (
  <svg {...iconProps}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);

const RefreshIcon = () => (
  <svg {...iconProps}>
    <path d="M21 4v5h-5" />
    <path d="M3 20v-5h5" />
    <path d="M19.5 9A8 8 0 0 0 5.6 6.6L3 9m18 6l-2.6 2.4A8 8 0 0 1 4.5 15" />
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

/* ---------- Policy content ---------- */
const sections = [
  {
    id: "information-we-collect",
    title: "Information We Collect",
    icon: <LockIcon />,
    text: "We may collect basic information like your name, email address, phone number, delivery address and your browsing activity on our website when you place an order, create an account or contact us.",
  },
  {
    id: "how-we-use-your-information",
    title: "How We Use Your Information",
    icon: <GearIcon />,
    text: "We use your information to improve our website, process and deliver your orders, send order updates and provide a better shopping experience with our incense and puja products.",
  },
  {
    id: "cookies",
    title: "Cookies & Tracking",
    icon: <CookieIcon />,
    text: "Our website uses cookies to remember your cart, understand how visitors use the site and show relevant products. You can turn cookies off in your browser settings at any time.",
  },
  {
    id: "sharing",
    title: "Sharing of Information",
    icon: <ShareIcon />,
    text: "We never sell your personal data. We only share what is needed with trusted delivery partners and payment gateways so that your order reaches you safely and on time.",
  },
  {
    id: "your-privacy-rights",
    title: "Your Privacy Rights",
    icon: <EyeOffIcon />,
    text: "You can update or delete your personal information, or opt out of promotional communications anytime by writing to us or using the unsubscribe link in our emails.",
  },
  {
    id: "data-security",
    title: "Data Security",
    icon: <HandshakeIcon />,
    text: "We take reasonable steps to protect your data from unauthorized access, alteration or disclosure. Payments are handled through secure, encrypted gateways.",
  },
  {
    id: "policy-updates",
    title: "Changes to This Policy",
    icon: <RefreshIcon />,
    text: "We may update this Privacy Policy from time to time. Any changes will be posted on this page with a new effective date, so please check back occasionally.",
  },
  {
    id: "contact-us",
    title: "Contact Us",
    icon: <MailIcon />,
    text: "If you have any questions about our Privacy Policy, feel free to contact us at support@devguruagarbatti.com and we will be happy to help.",
  },
];

/* ---------- Component ---------- */
const PrivacyPolicyMain = () => {
  return (
    <section className="PrivacyPolicyMain" aria-labelledby="PrivacyPolicyMain-heading">

      <span className="PrivacyPolicyMain__petal PrivacyPolicyMain__petal--one" aria-hidden="true" />
      <span className="PrivacyPolicyMain__petal PrivacyPolicyMain__petal--two" aria-hidden="true" />

      <div className="PrivacyPolicyMain__container">
        <header className="PrivacyPolicyMain__header">
          <div className="PrivacyPolicyMain__lotus" aria-hidden="true">
            <span className="PrivacyPolicyMain__lotusLine" />
            <LotusIcon />
            <span className="PrivacyPolicyMain__lotusLine PrivacyPolicyMain__lotusLine--right" />
          </div>
          <h1 id="PrivacyPolicyMain-heading" className="PrivacyPolicyMain__title">
            Privacy Policy
          </h1>
          <p className="PrivacyPolicyMain__updated">Last updated: November 30, 2026</p>
        </header>

        <p className="PrivacyPolicyMain__intro">
          At <span className="PrivacyPolicyMain__brand">Devguru Agarbatti</span>, we value your
          privacy and are committed to protecting your personal information. This Privacy Policy
          explains how we collect, use, and safeguard your data when you visit our website or use
          our services.
        </p>

        <ul className="PrivacyPolicyMain__list">
          {sections.map((item) => (
            <li key={item.id} id={item.id} className="PrivacyPolicyMain__card">
              <div className="PrivacyPolicyMain__iconWrap">{item.icon}</div>
              <div className="PrivacyPolicyMain__content">
                <h2 className="PrivacyPolicyMain__cardTitle">{item.title}</h2>
                <p className="PrivacyPolicyMain__cardText">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <footer className="PrivacyPolicyMain__footer">
          <span className="PrivacyPolicyMain__footerLotus" aria-hidden="true">
            <LotusIcon />
          </span>
          <p className="PrivacyPolicyMain__footerText">Your privacy is important to us.</p>
        </footer>
      </div>
    </section>
  );
};

export default PrivacyPolicyMain;