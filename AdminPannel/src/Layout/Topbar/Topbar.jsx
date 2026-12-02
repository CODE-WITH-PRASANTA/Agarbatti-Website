import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  Menu,
  ChevronDown,
  Bell,
  Search,
  LogOut,
  X,
} from "lucide-react";

import "./Topbar.css";

const AUTH_KEY = "isAdminAuthenticated";

const DEFAULT_AVATAR =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";

const Topbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Static Admin Profile
  const currentProfile = {
    name: "Admin User",
    email: "admin@devguruagarbati.com",
    role: "Super Admin",
    avatar: DEFAULT_AVATAR,
  };

  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  // Close all dropdowns
  const closeAllMenus = () => {
    setDropdownOpen(false);
    setNotificationsOpen(false);
  };

  // Logout
  const handleLogout = () => {
    closeAllMenus();

    sessionStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(AUTH_KEY);

    navigate("/login", { replace: true });
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        closeAllMenus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeAllMenus();
        setMobileSearchOpen(false);
      }

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "/"
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Mobile search autofocus
  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  // Open menu
  const openMenu = (setter) => {
    closeAllMenus();
    setter(true);
  };

  return (
    <>
      <header className="Topbar">

        <div
          className={`Topbar-inner ${
            mobileSearchOpen ? "is-hidden" : ""
          }`}
        >

          {/* LEFT SECTION */}
          <div className="Topbar-left">

            <button
              type="button"
              className="Topbar-toggle-btn"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>

            {/* DESKTOP SEARCH */}
            <div className="Topbar-search-box">

              <Search
                size={16}
                className="Topbar-search-icon"
              />

              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search orders, products..."
                className="Topbar-search-input"
                aria-label="Search"
              />

              <kbd className="Topbar-search-shortcut">
                Ctrl /
              </kbd>

            </div>

          </div>

          {/* RIGHT SECTION */}
          <div className="Topbar-right" ref={dropdownRef}>

            {/* MOBILE SEARCH BUTTON */}
            <button
              type="button"
              className="Topbar-action-btn Topbar-mobile-search-btn"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={18} />
            </button>

            {/* NOTIFICATION SECTION */}
            <div className="Topbar-action-wrapper">

              <button
                type="button"
                className={`Topbar-action-btn ${
                  notificationsOpen ? "active" : ""
                }`}
                onClick={() =>
                  notificationsOpen
                    ? closeAllMenus()
                    : openMenu(setNotificationsOpen)
                }
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={18} />

                <span className="Topbar-badge">
                  3
                </span>

              </button>

              {notificationsOpen && (
                <div className="Topbar-dropdown Topbar-notifications-dropdown">

                  <div className="Topbar-dropdown-header">

                    <span className="Topbar-dropdown-title">
                      Notifications
                    </span>

                    <span className="Topbar-dropdown-badge">
                      3 New
                    </span>

                  </div>

                  <div className="Topbar-notification-list">

                    <div className="Topbar-notification-item">

                      <div className="Topbar-notification-dot" />

                      <div>
                        <p className="Topbar-notification-text">
                          New incense order <strong>#DGA-9402</strong> placed.
                        </p>

                        <span className="Topbar-notification-time">
                          5 mins ago
                        </span>
                      </div>

                    </div>

                    <div className="Topbar-notification-item">

                      <div className="Topbar-notification-dot" />

                      <div>
                        <p className="Topbar-notification-text">
                          New customer enquiry received.
                        </p>

                        <span className="Topbar-notification-time">
                          10 mins ago
                        </span>
                      </div>

                    </div>

                    <div className="Topbar-notification-item">

                      <div className="Topbar-notification-dot" />

                      <div>
                        <p className="Topbar-notification-text">
                          Welcome to Devguru Agarbati Admin Panel.
                        </p>

                        <span className="Topbar-notification-time">
                          Just now
                        </span>
                      </div>

                    </div>

                  </div>

                </div>
              )}

            </div>

            {/* ADMIN PROFILE */}
            <div
              className={`Topbar-user ${
                dropdownOpen ? "active" : ""
              }`}
              onClick={() =>
                dropdownOpen
                  ? closeAllMenus()
                  : openMenu(setDropdownOpen)
              }
              role="button"
              tabIndex={0}
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();

                  dropdownOpen
                    ? closeAllMenus()
                    : openMenu(setDropdownOpen);
                }
              }}
            >

              {/* PROFILE AVATAR */}
              <div className="Topbar-avatar-wrapper">

                <img
                  src={currentProfile.avatar}
                  alt="Admin Profile"
                  className="Topbar-avatar"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                />

                <span className="Topbar-status-indicator" />

              </div>

              {/* PROFILE DETAILS */}
              <div className="Topbar-user-info">

                <span className="Topbar-username">
                  {currentProfile.name}
                </span>

                <span className="Topbar-role">
                  {currentProfile.role}
                </span>

              </div>

              <ChevronDown
                size={15}
                className={`Topbar-chevron ${
                  dropdownOpen ? "open" : ""
                }`}
              />

              {/* PROFILE DROPDOWN */}
              {dropdownOpen && (
                <div
                  className="Topbar-dropdown Topbar-user-dropdown"
                  onClick={(e) => e.stopPropagation()}
                >

                  <div className="Topbar-user-card">

                    <p className="Topbar-card-name">
                      {currentProfile.name}
                    </p>

                    <p className="Topbar-card-email">
                      {currentProfile.email}
                    </p>

                  </div>

                  <div className="Topbar-dropdown-divider" />

                  <button
                    type="button"
                    className="Topbar-dropdown-item logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Log Out
                  </button>

                </div>
              )}

            </div>

          </div>

        </div>

        {/* MOBILE SEARCH OVERLAY */}
        {mobileSearchOpen && (
          <div className="Topbar-mobile-search-overlay">

            <Search
              size={16}
              className="Topbar-search-icon"
            />

            <input
              ref={mobileSearchInputRef}
              type="text"
              placeholder="Search orders, products..."
              className="Topbar-mobile-search-input"
              aria-label="Search"
            />

            <button
              type="button"
              className="Topbar-mobile-search-close"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
            >
              <X size={18} />
            </button>

          </div>
        )}

      </header>

      <div
        className="Topbar-spacer"
        aria-hidden="true"
      />

    </>
  );
};

export default Topbar;