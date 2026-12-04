import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveMediaUrl } from "../../utils/media.js";
import "./AccountSidebar.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const STORAGE_KEY = "devguruAccountUser";

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

const UserIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const BoxIcon = () => (
  <svg {...iconProps}>
    <path d="M21 8l-9-5-9 5 9 5z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>
);

const PinIcon = () => (
  <svg {...iconProps}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

const LockIcon = () => (
  <svg {...iconProps}>
    <rect x="4" y="10" width="16" height="11" rx="2.5" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

const LogoutIcon = () => (
  <svg {...iconProps}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
  </svg>
);

const AccountSidebar = ({ user, activeKey = "profile", onSelectTab, onLogout }) => {
  const navigate = useNavigate();
  const [failedAvatarSrc, setFailedAvatarSrc] = useState("");

  const avatarUrl = resolveMediaUrl(user?.avatar);
  const showAvatar = Boolean(avatarUrl && failedAvatarSrc !== avatarUrl);
  const initial = (user?.name || "D").trim().charAt(0).toUpperCase();

  const handleNavClick = (key) => {
    if (onSelectTab) {
      onSelectTab(key);
      return;
    }
    navigate(key === "profile" ? "/profile" : `/profile?tab=${key}`);
  };

  const handleLogoutClick = async () => {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      if (API_URL) {
        await fetch(`${API_URL}/auth/logout`, {
          method: "POST",
          credentials: "include",
        });
      }
    } catch {
      /* ignore */
    }
    try {
      window.google?.accounts?.id?.disableAutoSelect?.();
    } catch {
      /* ignore */
    }
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event("devguru-store-updated"));
    } catch {
      /* ignore */
    }
    navigate("/login", { replace: true });
  };

  const navItems = [
    { key: "profile", label: "My Profile", icon: <UserIcon /> },
    { key: "orders", label: "My Orders", icon: <BoxIcon /> },
    { key: "address", label: "Saved Address", icon: <PinIcon /> },
    { key: "password", label: "Change Password", icon: <LockIcon /> },
  ];

  return (
    <aside className="AccountSidebar">
      <div className="AccountSidebar__profileCard">
        <div className="AccountSidebar__avatar" aria-hidden="true">
          {showAvatar ? (
            <img
              src={avatarUrl}
              alt={user?.name || "Account avatar"}
              className="AccountSidebar__avatarImg"
              referrerPolicy="no-referrer"
              onError={() => setFailedAvatarSrc(avatarUrl)}
            />
          ) : (
            initial
          )}
        </div>
        <div className="AccountSidebar__profileText">
          <p className="AccountSidebar__profileName">{user?.name || "Customer"}</p>
          {user?.email && <p className="AccountSidebar__profileEmail">{user.email}</p>}
        </div>
      </div>

      <nav className="AccountSidebar__nav" aria-label="Account sections">
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`AccountSidebar__navBtn${
              activeKey === item.key ? " AccountSidebar__navBtn--active" : ""
            }`}
            onClick={() => handleNavClick(item.key)}
            aria-current={activeKey === item.key ? "page" : undefined}
          >
            {item.icon}
            {item.label}
          </button>
        ))}

        <button
          type="button"
          className="AccountSidebar__navBtn AccountSidebar__navBtn--logout"
          onClick={handleLogoutClick}
        >
          <LogoutIcon />
          Logout
        </button>
      </nav>
    </aside>
  );
};

export default AccountSidebar;
