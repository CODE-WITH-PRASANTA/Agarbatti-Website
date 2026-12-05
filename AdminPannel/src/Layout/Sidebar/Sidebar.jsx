import { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  FiGrid,
  FiPackage,
  FiPlusSquare,
  FiLayers,
  FiTag,
  FiShoppingBag,
  FiUsers,
  FiMail,
  FiPercent,
  FiSettings,
  FiChevronDown,
  FiX,
  FiBookOpen,
  FiEdit3,
  FiFileText,
  FiMessageSquare,
  FiStar,
} from "react-icons/fi";

import logo from "../../assets/Devguru.png";
import "./Sidebar.css";

const menuItems = [
  {
    text: "Dashboard",
    path: "/",
    icon: <FiGrid size={20} />,
  },
  {
    type: "dropdown",
    text: "Products",
    icon: <FiPackage size={20} />,
    children: [
      {
        text: "Posting Product",
        path: "/products/add",
        icon: <FiPlusSquare size={16} />,
      },
      {
        text: "Manage Product",
        path: "/products",
        icon: <FiLayers size={16} />,
      },
      {
        text: "Category",
        path: "/products/category",
        icon: <FiTag size={16} />,
      },
      {
        text: "Product Reviews",
        path: "/products/reviews",
        icon: <FiStar size={16} />,
      },
    ],
  },
  {
    type: "dropdown",
    text: "Blog Management",
    icon: <FiBookOpen size={20} />,
    children: [
      {
        text: "Add Blog",
        path: "/blogs/add",
        icon: <FiEdit3 size={16} />,
      },
      {
        text: "Manage Blog",
        path: "/blogs",
        icon: <FiFileText size={16} />,
      },
      {
        text: "Blog Reviews",
        path: "/blogs/reviews",
        icon: <FiStar size={16} />,
      },
    ],
  },
  {
    text: "Testimonial",
    path: "/testimonials",
    icon: <FiMessageSquare size={20} />,
  },
  {
    text: "Order Management",
    path: "/orders",
    icon: <FiShoppingBag size={20} />,
  },
  {
    text: "User Management",
    path: "/users",
    icon: <FiUsers size={20} />,
  },
  {
    text: "Enquiry",
    path: "/enquiry",
    icon: <FiMail size={20} />,
  },
  {
    text: "Discount Coupon Management",
    path: "/coupons",
    icon: <FiPercent size={20} />,
  },
  {
    text: "Settings",
    path: "/settings",
    icon: <FiSettings size={20} />,
  },
];

const isPathActive = (pathname, path) =>
  pathname === path || pathname.startsWith(path + "/");

const Sidebar = ({ isCollapsed, isMobileOpen, onClose }) => {
  const location = useLocation();
  const matchedDropdown = useMemo(() => {
    const active = menuItems.find(
      (item) =>
        item.type === "dropdown" &&
        item.children?.some((child) => isPathActive(location.pathname, child.path))
    );
    return active?.text || "";
  }, [location.pathname]);

  const [manualDropdown, setManualDropdown] = useState({
    path: null,
    name: "",
  });

  const openDropdown =
    manualDropdown.path === location.pathname
      ? manualDropdown.name
      : matchedDropdown;

  const showText = !isCollapsed || isMobileOpen;

  const handleNavClick = () => {
    if (isMobileOpen && onClose) onClose();
  };

  const handleDropdownToggle = (text) => {
    if (isCollapsed && !isMobileOpen) return;
    setManualDropdown((prev) => {
      const current = prev.path === location.pathname ? prev.name : matchedDropdown;
      return {
        path: location.pathname,
        name: current === text ? "" : text,
      };
    });
  };

  const isChildActive = (children) =>
    children?.some((child) => isPathActive(location.pathname, child.path));

  return (
    <aside
      className={`Sidebar ${isCollapsed ? "collapsed" : ""} ${
        isMobileOpen ? "mobile-open" : ""
      }`}
    >
      <div className="Sidebar-sheen" />

      {/* LOGO */}
      <div className="Sidebar-logo">
        <div className="Sidebar-logo-iconWrap">
          <img
            src={logo}
            alt="Devguru Agarbati logo"
            className="Sidebar-logo-img"
          />
        </div>

        {showText && (
          <div className="Sidebar-logo-text-group">
            <span className="Sidebar-logo-text">Devguru Agarbati</span>
            <span className="Sidebar-logo-tagline">Admin Panel</span>
          </div>
        )}

        {isMobileOpen && (
          <button
            type="button"
            className="Sidebar-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <FiX size={20} />
          </button>
        )}
      </div>

      {/* NAVIGATION */}
      <nav className="Sidebar-nav">
        {showText && <span className="Sidebar-section-label">Main Menu</span>}

        {menuItems.map((item) => {
          // DROPDOWN MENU
          if (item.type === "dropdown") {
            const isOpen = openDropdown === item.text;
            const isActive = isChildActive(item.children);

            return (
              <div
                key={item.text}
                className={`Sidebar-dropdown-wrapper ${
                  isOpen || isActive ? "is-open" : ""
                }`}
              >
                <button
                  type="button"
                  className={`Sidebar-link Sidebar-dropdown-toggle ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => handleDropdownToggle(item.text)}
                  title={!showText ? item.text : undefined}
                  aria-expanded={isOpen}
                >
                  <span className="Sidebar-icon">{item.icon}</span>

                  {showText && (
                    <>
                      <span className="Sidebar-text">{item.text}</span>
                      <FiChevronDown
                        size={16}
                        className={`Sidebar-chevron ${isOpen ? "rotated" : ""}`}
                      />
                    </>
                  )}
                </button>

                {/* SUBMENU */}
                {showText && isOpen && (
                  <div className="Sidebar-submenu">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        end
                        onClick={handleNavClick}
                        className={({ isActive }) =>
                          `Sidebar-submenu-link ${isActive ? "active" : ""}`
                        }
                      >
                        {child.icon}
                        <span>{child.text}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          // NORMAL MENU
          return (
            <NavLink
              key={item.text}
              to={item.path}
              end={item.path === "/"}
              title={!showText ? item.text : undefined}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `Sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="Sidebar-icon">{item.icon}</span>
              {showText && <span className="Sidebar-text">{item.text}</span>}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;