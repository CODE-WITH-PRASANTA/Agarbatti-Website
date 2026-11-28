
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiHome, FiChevronRight } from "react-icons/fi";
import "./Breadcrumb.css";

import defaultImage from "../../assets/breadcrumb.png";

// Format URL text into readable labels
const formatLabel = (text) => {
  return decodeURIComponent(text)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const Breadcrumb = ({
  title,
  subtitle,
  items,
  image = defaultImage,
}) => {
  const { pathname } = useLocation();

  // Automatically generate breadcrumb items
  const segments = pathname.split("/").filter(Boolean);

  const autoItems = [
    {
      label: "Home",
      to: "/",
    },
    ...segments.map((segment, index) => ({
      label: formatLabel(segment),
      to:
        index !== segments.length - 1
          ? `/${segments.slice(0, index + 1).join("/")}`
          : undefined,
    })),
  ];

  // Use custom items if provided
  const trail = items?.length ? items : autoItems;

  const heading =
    title || trail[trail.length - 1]?.label || "Home";

  return (
    <section
      className="breadcrumb"
      aria-label={`${heading} page header`}
    >
      {/* Background Image */}
      <div
        className="breadcrumb__bg"
        style={{
          backgroundImage: `url(${image})`,
        }}
        aria-hidden="true"
      />

      {/* Overlay */}
      <div
        className="breadcrumb__overlay"
        aria-hidden="true"
      />

      {/* Background Pattern */}
      <div
        className="breadcrumb__pattern"
        aria-hidden="true"
      />

      {/* Main Content */}
      <div className="breadcrumb__inner">

        <span className="breadcrumb__eyebrow">
          Devguru Agarbatti
        </span>

        <h1 className="breadcrumb__title">
          {heading}
        </h1>

        {/* Decorative Divider */}
        <div
          className="breadcrumb__divider"
          aria-hidden="true"
        >
          <span className="breadcrumb__divider-line" />
          <span className="breadcrumb__divider-diamond" />
          <span className="breadcrumb__divider-line" />
        </div>

        {/* Subtitle */}
        {subtitle && (
          <p className="breadcrumb__subtitle">
            {subtitle}
          </p>
        )}

        {/* Breadcrumb Navigation */}
        <nav
          className="breadcrumb__nav"
          aria-label="Breadcrumb"
        >
          <ol className="breadcrumb__list">

            {trail.map((item, index) => {
              const isLast = index === trail.length - 1;

              return (
                <li
                  className="breadcrumb__item"
                  key={`${item.label}-${index}`}
                >
                  {isLast || !item.to ? (
                    <span
                      className="breadcrumb__current"
                      aria-current="page"
                    >
                      {item.label}
                    </span>
                  ) : (
                    <Link
                      to={item.to}
                      className="breadcrumb__link"
                    >
                      {index === 0 && (
                        <FiHome
                          className="breadcrumb__home"
                          aria-hidden="true"
                        />
                      )}

                      <span>{item.label}</span>
                    </Link>
                  )}

                  {!isLast && (
                    <FiChevronRight
                      className="breadcrumb__sep"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}

          </ol>
        </nav>

      </div>
    </section>
  );
};

export default Breadcrumb;
