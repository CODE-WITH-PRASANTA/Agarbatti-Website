import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import AccountSidebar from "../AccountSidebar/AccountSidebar.jsx";
import {
  canRetryOrderPayment,
  formatHubStop,
  getOrderBadgeMeta,
  payForFailedOrder,
} from "../../utils/razorpay.js";
import { resolveMediaUrl } from "../../utils/media.js";
import "./AccountMain.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const HAS_GOOGLE_CLIENT_ID =
  Boolean(GOOGLE_CLIENT_ID) && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID";
const STORAGE_KEY = "devguruAccountUser";

const formatOrderNo = (ord) => `ORD-${String(ord?.orderNo || "").padStart(4, "0")}`;

const readUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeUser = (user) => {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("devguru-store-updated"));
  } catch {
    /* storage not available – ignore */
  }
};

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const phoneOk = (v) => /^[6-9]\d{9}$/.test(v.trim());
const pinOk = (v) => /^\d{6}$/.test(v.trim());

/* ---------- Icons ---------- */
const ip = {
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
  <svg {...ip}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);
const MailIcon = () => (
  <svg {...ip}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3 7l9 6 9-6" />
  </svg>
);
const PhoneIcon = () => (
  <svg {...ip}>
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M11 18.5h2" />
  </svg>
);
const LockIcon = () => (
  <svg {...ip}>
    <rect x="4" y="10" width="16" height="11" rx="2.5" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);
const EyeIcon = () => (
  <svg {...ip}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EyeOffIcon = () => (
  <svg {...ip}>
    <path d="M17.9 17.9A10.1 10.1 0 0 1 12 20C5 20 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9" />
    <path d="M9.9 4.2A9.7 9.7 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2" />
    <path d="M14.1 14.1a3 3 0 1 1-4.2-4.2" />
    <path d="M1 1l22 22" />
  </svg>
);
const HomeIcon = () => (
  <svg {...ip}>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h14V10" />
  </svg>
);
const PinIcon = () => (
  <svg {...ip}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
const BoxIcon = () => (
  <svg {...ip}>
    <path d="M21 8l-9-5-9 5 9 5z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>
);
const CartIcon = () => (
  <svg {...ip}>
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
    <path d="M2 3h3l2.6 12.4a1.6 1.6 0 0 0 1.6 1.2h8.2a1.6 1.6 0 0 0 1.6-1.2L21 7H6" />
  </svg>
);
const CheckIcon = () => (
  <svg {...ip} width="16" height="16" strokeWidth="2.4">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const ArrowIcon = () => (
  <svg {...ip} width="18" height="18">
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);
const LotusIcon = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3c1.6 2.2 2.4 4.4 2.4 6.6 0 2-1 3.8-2.4 5.2-1.4-1.4-2.4-3.2-2.4-5.2C9.6 7.4 10.4 5.2 12 3z" />
    <path d="M5 8c2.2.2 4.2 1.2 5.4 3-.6 2.2-2.2 3.8-4.4 4.4C4.2 14.2 3.4 12 3.6 9.8L5 8z" opacity=".75" />
    <path d="M19 8c-2.2.2-4.2 1.2-5.4 3 .6 2.2 2.2 3.8 4.4 4.4 1.8-1.2 2.6-3.4 2.4-5.6L19 8z" opacity=".75" />
    <path d="M12 21c-3.6 0-6.6-1.6-8-4 2.6-.4 5 .4 8 3 3-2.6 5.4-3.4 8-3-1.4 2.4-4.4 4-8 4z" opacity=".55" />
  </svg>
);
const GoogleLogo = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

/* ---------- Reusable input field ---------- */
const Field = ({
  id,
  label,
  icon,
  error,
  trailing,
  multiline = false,
  ...inputProps
}) => {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className="AccountMain__field">
      <label className="AccountMain__label" htmlFor={id}>
        {label}
      </label>
      <div className={`AccountMain__inputWrap${error ? " AccountMain__inputWrap--error" : ""}`}>
        <span className="AccountMain__inputIcon">{icon}</span>
        <Tag
          id={id}
          className={`AccountMain__input${multiline ? " AccountMain__textarea" : ""}`}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {trailing}
      </div>
      {error && (
        <p className="AccountMain__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

const PasswordToggle = ({ shown, onToggle }) => (
  <button
    type="button"
    className="AccountMain__eye"
    onClick={onToggle}
    aria-label={shown ? "Hide password" : "Show password"}
  >
    {shown ? <EyeOffIcon /> : <EyeIcon />}
  </button>
);

/* ---------- Dashboard (shown after login) ---------- */
const Dashboard = ({ user, initialTab = "profile", onUpdate, onLogout }) => {
  const navigate = useNavigate();
  const [tab, setTab] = useState(initialTab);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(Boolean(API_URL));
  const [payingOrderId, setPayingOrderId] = useState("");
  const [orderPayError, setOrderPayError] = useState("");
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(Boolean(API_URL));
  const [editingAddrId, setEditingAddrId] = useState("");
  const [profile, setProfile] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState("");
  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (!avatarPreview) return undefined;
    return () => {
      URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);
  const [address, setAddress] = useState({
    label: "Home",
    name: user.name || "",
    phone: user.phone || "",
    line: "",
    city: "",
    state: "",
    pin: "",
  });
  const [pwStep, setPwStep] = useState("idle"); // idle | sent | verified
  const [pwOtp, setPwOtp] = useState("");
  const [pwForm, setPwForm] = useState({ next: "", confirm: "" });
  const [pwShowNext, setPwShowNext] = useState(false);
  const [pwShowConfirm, setPwShowConfirm] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwCooldown, setPwCooldown] = useState(0);
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    if (pwCooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setPwCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [pwCooldown]);

  useEffect(() => {
    if (!API_URL) return undefined;
    let active = true;
    fetch(`${API_URL}/orders/my`, { credentials: "include", cache: "no-store" })
      .then((res) => res.json())
      .then((result) => {
        if (!active) return;
        if (result?.success && Array.isArray(result.data)) {
          setOrders(result.data);
        }
      })
      .catch(() => {
        /* ignore */
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user._id, user.id]);

  useEffect(() => {
    if (!API_URL) return undefined;
    let active = true;
    fetch(`${API_URL}/addresses`, { credentials: "include" })
      .then((res) => res.json())
      .then((result) => {
        if (!active) return;
        if (result?.success && Array.isArray(result.data)) {
          setSavedAddresses(result.data);
        }
      })
      .catch(() => {
        /* ignore */
      })
      .finally(() => {
        if (active) setAddressesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user._id, user.id]);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const userId = user._id || user.id;

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowed.has(file.type)) {
      setErrors((prev) => ({ ...prev, avatar: "Please select a JPG, PNG, or WEBP image." }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, avatar: "Profile picture must be under 5 MB." }));
      return;
    }
    setErrors((prev) => ({ ...prev, avatar: "" }));
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setRemoveAvatar(false);
    setFailedPreviewSrc("");
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview("");
    setRemoveAvatar(true);
    setFailedPreviewSrc("");
    if (avatarInputRef.current) avatarInputRef.current.value = "";
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profile.name.trim()) errs.name = "Please enter your name.";
    if (profile.phone && !phoneOk(profile.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setSaving(true);
      if (userId && API_URL) {
        const useFormData = Boolean(avatarFile || removeAvatar);
        let requestInit;
        if (useFormData) {
          const fd = new FormData();
          fd.append("name", profile.name.trim());
          fd.append("phone", profile.phone.trim());
          if (avatarFile) {
            fd.append("avatar", avatarFile);
          } else if (removeAvatar) {
            fd.append("removeAvatar", "true");
          }
          requestInit = {
            method: "PUT",
            credentials: "include",
            body: fd,
          };
        } else {
          requestInit = {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: profile.name.trim(),
              phone: profile.phone.trim(),
            }),
          };
        }

        const res = await fetch(`${API_URL}/auth/users/${userId}/profile`, requestInit);
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || "Failed to update profile");
        }
        onUpdate(data.data);
        setAvatarFile(null);
        setAvatarPreview("");
        setRemoveAvatar(false);
        if (avatarInputRef.current) avatarInputRef.current.value = "";
      } else {
        onUpdate({
          ...user,
          name: profile.name.trim(),
          phone: profile.phone.trim(),
          ...(removeAvatar ? { avatar: "" } : {}),
        });
      }
      flash("Profile updated successfully.");
    } catch (err) {
      setErrors({ name: err?.message || "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  const resetAddressForm = () => {
    setEditingAddrId("");
    setAddress({
      label: "Home",
      name: user.name || "",
      phone: user.phone || "",
      line: "",
      city: "",
      state: "",
      pin: "",
    });
    setErrors({});
  };

  const startEditAddress = (item) => {
    setEditingAddrId(item._id);
    setAddress({
      label: item.label || "Home",
      name: item.name || user.name || "",
      phone: item.phone || user.phone || "",
      line: item.line || "",
      city: item.city || "",
      state: item.state || "",
      pin: item.pin || "",
    });
    setErrors({});
  };

  const setDefaultAddress = async (addrId) => {
    try {
      const res = await fetch(`${API_URL}/addresses/${addrId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && Array.isArray(data.addresses)) {
        setSavedAddresses(data.addresses);
        flash("Default delivery address updated.");
      }
    } catch {
      /* ignore */
    }
  };

  const removeSavedAddress = async (addrId) => {
    try {
      const res = await fetch(`${API_URL}/addresses/${addrId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to remove address");
      }
      if (Array.isArray(data.addresses)) {
        setSavedAddresses(data.addresses);
      }
      if (editingAddrId === addrId) resetAddressForm();
      flash("Address deleted.");
    } catch (err) {
      setErrors({ line: err?.message || "Failed to remove address" });
    }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    const errs = {};
    if (address.name.trim().length < 2) errs.addrName = "Please enter recipient full name.";
    if (!phoneOk(address.phone)) errs.addrPhone = "Enter a valid 10-digit mobile number.";
    if (!address.line.trim()) errs.line = "Please enter your address.";
    if (!address.city.trim()) errs.city = "Please enter your city.";
    if (!address.state.trim()) errs.state = "Please enter your state.";
    if (!pinOk(address.pin)) errs.pin = "Enter a valid 6-digit pincode.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const cleanAddress = {
      label: address.label || "Home",
      name: address.name.trim(),
      phone: address.phone.trim(),
      line: address.line.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      pin: address.pin.trim(),
    };

    try {
      setSaving(true);
      const url = editingAddrId
        ? `${API_URL}/addresses/${editingAddrId}`
        : `${API_URL}/addresses`;
      const method = editingAddrId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanAddress),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to save address");
      }
      if (Array.isArray(data.addresses)) {
        setSavedAddresses(data.addresses);
      }
      resetAddressForm();
      flash(editingAddrId ? "Address updated successfully." : "New delivery address saved.");
    } catch (err) {
      setErrors({ line: err?.message || "Failed to save address" });
    } finally {
      setSaving(false);
    }
  };

  const switchTab = (t) => {
    setTab(t);
    setErrors({});
    setNotice("");
    setOrderPayError("");
    setPwError("");
  };

  const handleSendPasswordOtp = async () => {
    if (pwBusy) return;
    setPwError("");
    setNotice("");
    setPwBusy(true);
    try {
      const res = await fetch(`${API_URL}/auth/change-password/send-otp`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to send OTP");
      }
      setPwStep("sent");
      setPwOtp("");
      setPwCooldown(60);
      flash(data.message || `6-digit OTP sent to ${user.email}.`);
    } catch (err) {
      setPwError(err?.message || "Unable to send OTP to your Gmail.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleVerifyPasswordOtp = async (e) => {
    e.preventDefault();
    if (pwBusy) return;
    const cleanOtp = pwOtp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setPwError("Please enter the 6-digit OTP sent to your Gmail.");
      return;
    }
    setPwError("");
    setNotice("");
    setPwBusy(true);
    try {
      const res = await fetch(`${API_URL}/auth/change-password/verify-otp`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: cleanOtp }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Invalid OTP code");
      }
      setPwStep("verified");
      flash(data.message || "OTP verified! Set your new password below.");
    } catch (err) {
      setPwError(err?.message || "OTP verification failed.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (pwBusy) return;
    if (pwForm.next.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    if (pwForm.confirm !== pwForm.next) {
      setPwError("Confirm password does not match new password.");
      return;
    }
    setPwError("");
    setNotice("");
    setPwBusy(true);
    try {
      const res = await fetch(`${API_URL}/auth/change-password/reset`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPassword: pwForm.next,
          confirmPassword: pwForm.confirm,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to update password");
      }
      setPwStep("idle");
      setPwOtp("");
      setPwForm({ next: "", confirm: "" });
      setPwCooldown(0);
      flash(data.message || "Password changed successfully!");
    } catch (err) {
      setPwError(err?.message || "Unable to change password.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleRetryOrderPay = async (e, ord) => {
    e.stopPropagation();
    if (payingOrderId) return;
    setOrderPayError("");
    setNotice("");
    setPayingOrderId(ord._id);
    try {
      await payForFailedOrder({
        apiUrl: API_URL,
        order: ord,
        user,
        onUnauthorized: () => navigate("/login?redirect=/profile?tab=orders"),
        onOrderUpdate: (updated) => {
          if (!updated?._id) return;
          setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
        },
        onSuccess: (updated, msg) => {
          if (updated?._id) {
            setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
          }
          setNotice(msg || "Payment verified and order placed successfully!");
        },
        onError: (msg) => {
          setOrderPayError(msg || "Payment was not completed.");
        },
      });
    } catch (err) {
      setOrderPayError(err?.message || "Unable to start payment. Please try again.");
    } finally {
      setPayingOrderId("");
    }
  };

  return (
    <div className="AccountMain__dashboard">
      <AccountSidebar
        user={user}
        activeKey={tab}
        onSelectTab={switchTab}
        onLogout={onLogout}
      />

      <section className="AccountMain__content" aria-live="polite">
        {notice && (
          <div className="AccountMain__notice" role="status">
            <CheckIcon />
            <span>{notice}</span>
          </div>
        )}

        {tab === "profile" && (
          <>
            <h2 className="AccountMain__heading">My Profile</h2>
            <p className="AccountMain__subheading">Keep your details up to date for faster checkout.</p>
            <form className="AccountMain__form" onSubmit={saveProfile} noValidate>
              {(() => {
                const storedAvatar = removeAvatar ? "" : resolveMediaUrl(user.avatar);
                const previewSrc = avatarPreview || storedAvatar;
                const showPreview = Boolean(previewSrc && failedPreviewSrc !== previewSrc);
                const previewInitial = (profile.name || user.name || "D").trim().charAt(0).toUpperCase();

                return (
                  <div className="AccountMain__avatarEditor">
                    <div className="AccountMain__avatarPreview">
                      {showPreview ? (
                        <img
                          src={previewSrc}
                          alt={profile.name || "Profile picture"}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedPreviewSrc(previewSrc)}
                        />
                      ) : (
                        <span>{previewInitial}</span>
                      )}
                    </div>

                    <div className="AccountMain__avatarEditorInfo">
                      <strong>Profile Picture</strong>
                      <small>JPG, PNG or WEBP · Up to 5 MB</small>
                      <div className="AccountMain__avatarEditorBtns">
                        <input
                          ref={avatarInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="AccountMain__hiddenFile"
                          onChange={handleAvatarSelect}
                        />
                        <button
                          type="button"
                          className="AccountMain__addrBtn"
                          onClick={() => avatarInputRef.current?.click()}
                        >
                          {previewSrc ? "Change Photo" : "Upload Photo"}
                        </button>
                        {previewSrc && (
                          <button
                            type="button"
                            className="AccountMain__addrBtn AccountMain__addrBtn--danger"
                            onClick={handleRemoveAvatar}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      {errors.avatar && (
                        <p className="AccountMain__error" role="alert">
                          {errors.avatar}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              <Field
                id="AccountMain-p-name"
                label="Full Name"
                icon={<UserIcon />}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                error={errors.name}
                autoComplete="name"
              />
              <div className="AccountMain__row">
                <Field
                  id="AccountMain-p-email"
                  label="Email"
                  type="email"
                  icon={<MailIcon />}
                  value={profile.email}
                  readOnly
                  autoComplete="email"
                />
                <Field
                  id="AccountMain-p-phone"
                  label="Mobile Number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  icon={<PhoneIcon />}
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value.replace(/\D/g, "") })
                  }
                  error={errors.phone}
                  placeholder="10-digit number"
                  autoComplete="tel"
                />
              </div>
              <button
                type="submit"
                className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </>
        )}

        {tab === "orders" && (
          <>
            <h2 className="AccountMain__heading">My Orders</h2>
            <p className="AccountMain__subheading">
              Click any order to view full item breakdown, receipt, and delivery progress.
            </p>

            {orderPayError && (
              <p className="AccountMain__orderPayAlert" role="alert">
                {orderPayError}
              </p>
            )}

            {ordersLoading ? (
              <p className="AccountMain__subheading">Loading your orders...</p>
            ) : orders.length > 0 ? (
              <ul className="AccountMain__orderList">
                {orders.map((ord) => {
                  const badgeMeta = getOrderBadgeMeta(ord);
                  const isPayCancelled =
                    ord.paymentStatus === "Cancelled" ||
                    ord.paymentStatus === "Failed" ||
                    ord.status === "Cancelled";
                  const canPayNow = canRetryOrderPayment(ord);
                  const isPaying = payingOrderId === ord._id;

                  return (
                    <li
                      key={ord._id}
                      role="button"
                      tabIndex={0}
                      className={`AccountMain__orderCard${
                        isPayCancelled ? " is-cancelled" : ""
                      }`}
                      onClick={() => navigate(`/orders/${ord._id}`, { state: { order: ord } })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/orders/${ord._id}`, { state: { order: ord } });
                        }
                      }}
                    >
                      <div className="AccountMain__orderTop">
                        <div className="AccountMain__orderTitleRow">
                          <strong className="AccountMain__orderId">
                            {formatOrderNo(ord)}
                          </strong>
                          <span className="AccountMain__orderDate">
                            {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        <div className="AccountMain__orderBadges">
                          <span className={`AccountMain__payPill is-${badgeMeta.tone}`}>
                            {badgeMeta.label}
                          </span>
                        </div>
                      </div>

                      <ul className="AccountMain__orderItems">
                        {(() => {
                          const orderItems = Array.isArray(ord.items) ? ord.items : [];
                          const firstItem = orderItems[0];
                          const extraCount = Math.max(0, orderItems.length - 1);
                          if (!firstItem) return null;
                          const thumb = resolveMediaUrl(firstItem.image);
                          return (
                            <li key={`${ord._id}-0`}>
                              <div className="AccountMain__orderItemLeft">
                                <span className="AccountMain__orderThumb">
                                  {thumb ? (
                                    <img src={thumb} alt={firstItem.name} />
                                  ) : (
                                    <BoxIcon />
                                  )}
                                </span>
                                <span className="AccountMain__orderItemName">
                                  {firstItem.name}
                                </span>
                                <small className="AccountMain__orderItemQty">
                                  × {firstItem.qty}
                                </small>
                                {extraCount > 0 && (
                                  <button
                                    type="button"
                                    className="AccountMain__orderMoreBtn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/orders/${ord._id}`, { state: { order: ord } });
                                    }}
                                  >
                                    +{extraCount} more
                                  </button>
                                )}
                              </div>
                              <strong>
                                ₹{Number(firstItem.total || 0).toLocaleString("en-IN")}
                              </strong>
                            </li>
                          );
                        })()}
                      </ul>

                      {isPayCancelled && (
                        <p className="AccountMain__orderCancelNote">
                          {ord.notes ||
                            (ord.paymentStatus === "Failed"
                              ? "Payment failed during checkout."
                              : "Payment was cancelled before completion.")}
                        </p>
                      )}

                      {!isPayCancelled &&
                        (ord.currentCourierHub ||
                          ord.postalId ||
                          ord.shippedDate ||
                          ord.expectedDeliveryDate ||
                          (Array.isArray(ord.nearestHubs) && ord.nearestHubs.length > 0) ||
                          ord.deliveryDate ||
                          ord.agentNo ||
                          ord.agentNumber) && (
                          <p className="AccountMain__orderTrackNote">
                            {ord.status === "Out for Delivery" &&
                            (ord.deliveryDate || ord.agentNo || ord.agentNumber) ? (
                              <>
                                <strong>Out for Delivery:</strong>
                                {ord.deliveryDate ? ` ${ord.deliveryDate}` : ""}
                                {ord.agentNo ? ` · Agent ${ord.agentNo}` : ""}
                                {ord.agentNumber ? ` · 📞 ${ord.agentNumber}` : ""}
                              </>
                            ) : (
                              <>
                                {ord.currentCourierHub
                                  ? `Hub: ${ord.currentCourierHub}`
                                  : Array.isArray(ord.nearestHubs) && ord.nearestHubs.length > 0
                                    ? `Hubs: ${ord.nearestHubs.map(formatHubStop).filter(Boolean).join(" → ")}`
                                    : ""}
                                {ord.postalId
                                  ? `${ord.currentCourierHub || (Array.isArray(ord.nearestHubs) && ord.nearestHubs.length > 0) ? " · " : ""}Tracking ID: ${ord.postalId}`
                                  : ""}
                                {ord.expectedDeliveryDate
                                  ? `${ord.currentCourierHub || ord.postalId || (Array.isArray(ord.nearestHubs) && ord.nearestHubs.length > 0) ? " · " : ""}Expected: ${ord.expectedDeliveryDate}`
                                  : ord.shippedDate
                                    ? `${ord.currentCourierHub || ord.postalId || (Array.isArray(ord.nearestHubs) && ord.nearestHubs.length > 0) ? " · " : ""}Shipped ${ord.shippedDate}`
                                    : ""}
                              </>
                            )}
                          </p>
                        )}

                      <div className="AccountMain__orderFoot">
                        <span className="AccountMain__orderAddrPreview">
                          <PinIcon />
                          {ord.shippingAddress?.city}, {ord.shippingAddress?.state} -{" "}
                          {ord.shippingAddress?.pin}
                        </span>
                        <div className="AccountMain__orderFootRight">
                          <strong>
                            Total: ₹{Number(ord.totalAmount || 0).toLocaleString("en-IN")}
                          </strong>
                          {canPayNow && (
                            <button
                              type="button"
                              className="AccountMain__orderPayBtn"
                              disabled={Boolean(payingOrderId)}
                              onClick={(e) => handleRetryOrderPay(e, ord)}
                            >
                              {isPaying
                                ? "Opening..."
                                : `Pay ₹${Number(ord.totalAmount || 0).toLocaleString("en-IN")}`}
                            </button>
                          )}
                          <span className="AccountMain__orderDetailsBtn">
                            Details <ArrowIcon />
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="AccountMain__empty">
                <div className="AccountMain__emptyIcon">
                  <BoxIcon />
                </div>
                <h2 className="AccountMain__emptyTitle">No orders yet</h2>
                <p className="AccountMain__emptyText">
                  Your orders will appear here once you place one. Explore our premium agarbatti
                  and dhoop range.
                </p>
                <Link to="/product" className="AccountMain__btn AccountMain__btn--gold AccountMain__btn--auto">
                  <CartIcon />
                  Start Shopping
                </Link>
              </div>
            )}
          </>
        )}

        {tab === "address" && (
          <>
            {addressesLoading ? (
              <p className="AccountMain__subheading">Loading saved addresses...</p>
            ) : null}

            <div className="AccountMain__addrFormCard">
              <div className="AccountMain__addrFormHead">
                <h3 className="AccountMain__formSectionTitle">
                  {editingAddrId ? "Edit Saved Address" : "Add New Address"}
                </h3>
                <div className="AccountMain__labelPills">
                  {["Home", "Office", "Other"].map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      className={`AccountMain__labelPill${address.label === lbl ? " is-active" : ""}`}
                      onClick={() => setAddress({ ...address, label: lbl })}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <form className="AccountMain__form" onSubmit={saveAddress} noValidate>
                <div className="AccountMain__row">
                  <Field
                    id="AccountMain-a-name"
                    label="Recipient Full Name"
                    icon={<UserIcon />}
                    value={address.name}
                    onChange={(e) => setAddress({ ...address, name: e.target.value })}
                    error={errors.addrName}
                    placeholder="Full name"
                    autoComplete="name"
                  />
                  <Field
                    id="AccountMain-a-phone"
                    label="Mobile Number"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    icon={<PhoneIcon />}
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value.replace(/\D/g, "") })
                    }
                    error={errors.addrPhone}
                    placeholder="10-digit number"
                    autoComplete="tel"
                  />
                </div>

                <Field
                  id="AccountMain-a-line"
                  label="Street / House Address"
                  icon={<HomeIcon />}
                  multiline
                  rows={2}
                  value={address.line}
                  onChange={(e) => setAddress({ ...address, line: e.target.value })}
                  error={errors.line}
                  placeholder="House no., street, landmark, area"
                  autoComplete="street-address"
                />

                <div className="AccountMain__addrThree">
                  <Field
                    id="AccountMain-a-city"
                    label="City"
                    icon={<PinIcon />}
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    error={errors.city}
                    autoComplete="address-level2"
                  />
                  <Field
                    id="AccountMain-a-state"
                    label="State"
                    icon={<PinIcon />}
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    error={errors.state}
                    autoComplete="address-level1"
                  />
                  <Field
                    id="AccountMain-a-pin"
                    label="Pincode"
                    inputMode="numeric"
                    maxLength={6}
                    icon={<PinIcon />}
                    value={address.pin}
                    onChange={(e) => setAddress({ ...address, pin: e.target.value.replace(/\D/g, "") })}
                    error={errors.pin}
                    placeholder="6-digit"
                    autoComplete="postal-code"
                  />
                </div>

                <div className="AccountMain__addrSubmitRow">
                  <button
                    type="submit"
                    className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : editingAddrId ? "Update Address" : "Save Address"}
                  </button>
                  {editingAddrId && (
                    <button
                      type="button"
                      className="AccountMain__btn AccountMain__btn--outline AccountMain__btn--auto"
                      onClick={resetAddressForm}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            {!addressesLoading && savedAddresses.length > 0 && (
              <ul className="AccountMain__addrList">
                {savedAddresses.map((item) => (
                  <li
                    key={item._id}
                    className={`AccountMain__addrItem${item.isDefault ? " is-default" : ""}`}
                  >
                    <div className="AccountMain__addrHead">
                      <span className="AccountMain__addrTag">{item.label || "Home"}</span>
                      {item.isDefault && (
                        <span className="AccountMain__addrDefault">
                          <CheckIcon /> Default
                        </span>
                      )}
                    </div>

                    <div className="AccountMain__addrPerson">
                      <strong>{item.name}</strong>
                      <span>
                        <PhoneIcon /> +91 {item.phone}
                      </span>
                    </div>

                    <p className="AccountMain__addrBody">
                      {item.line}, {item.city}, {item.state} — <strong>{item.pin}</strong>
                    </p>

                    <div className="AccountMain__addrActions">
                      {!item.isDefault && (
                        <button
                          type="button"
                          className="AccountMain__addrBtn"
                          onClick={() => setDefaultAddress(item._id)}
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        className="AccountMain__addrBtn"
                        onClick={() => startEditAddress(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="AccountMain__addrBtn AccountMain__addrBtn--danger"
                        onClick={() => removeSavedAddress(item._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === "password" && (
          <>
            <h2 className="AccountMain__heading">Change Password</h2>
            <p className="AccountMain__subheading">
              Verify your identity with a 6-digit OTP sent to your Gmail before setting a new password.
            </p>

            <div className="AccountMain__pwCard">
              <div className="AccountMain__pwSteps" aria-label="Password change steps">
                <span className={`AccountMain__pwStep${pwStep === "idle" ? " is-active" : " is-done"}`}>
                  1. Send OTP
                </span>
                <span
                  className={`AccountMain__pwStep${
                    pwStep === "sent" ? " is-active" : pwStep === "verified" ? " is-done" : ""
                  }`}
                >
                  2. Verify OTP
                </span>
                <span className={`AccountMain__pwStep${pwStep === "verified" ? " is-active" : ""}`}>
                  3. New Password
                </span>
              </div>

              <div className="AccountMain__pwEmailBox">
                <MailIcon />
                <div>
                  <small>Registered Gmail / Email</small>
                  <strong>{user.email}</strong>
                </div>
              </div>

              {pwError && (
                <p className="AccountMain__orderPayAlert" role="alert">
                  {pwError}
                </p>
              )}

              {pwStep === "idle" && (
                <div className="AccountMain__pwActions">
                  <button
                    type="button"
                    className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto"
                    disabled={pwBusy}
                    onClick={handleSendPasswordOtp}
                  >
                    {pwBusy ? "Sending OTP..." : "Send OTP to Gmail"}
                  </button>
                </div>
              )}

              {pwStep === "sent" && (
                <form className="AccountMain__form" onSubmit={handleVerifyPasswordOtp} noValidate>
                  <Field
                    id="AccountMain-otp-code"
                    label="Enter 6-Digit OTP"
                    inputMode="numeric"
                    maxLength={6}
                    icon={<LockIcon />}
                    value={pwOtp}
                    onChange={(e) => {
                      setPwOtp(e.target.value.replace(/\D/g, ""));
                      if (pwError) setPwError("");
                    }}
                    placeholder="Enter 6-digit code from Gmail"
                    autoComplete="one-time-code"
                  />

                  <div className="AccountMain__pwActions">
                    <button
                      type="submit"
                      className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto"
                      disabled={pwBusy}
                    >
                      {pwBusy ? "Verifying..." : "Verify OTP"}
                    </button>

                    <button
                      type="button"
                      className="AccountMain__btn AccountMain__btn--outline AccountMain__btn--auto"
                      disabled={pwBusy || pwCooldown > 0}
                      onClick={handleSendPasswordOtp}
                    >
                      {pwCooldown > 0 ? `Resend OTP in ${pwCooldown}s` : "Resend OTP"}
                    </button>
                  </div>
                </form>
              )}

              {pwStep === "verified" && (
                <form className="AccountMain__form" onSubmit={handleUpdatePassword} noValidate>
                  <div className="AccountMain__pwVerified">
                    <CheckIcon />
                    <span>OTP verified for {user.email}. Create your new password.</span>
                  </div>

                  <div className="AccountMain__row">
                    <Field
                      id="AccountMain-new-pw"
                      label="New Password"
                      type={pwShowNext ? "text" : "password"}
                      icon={<LockIcon />}
                      value={pwForm.next}
                      onChange={(e) => {
                        setPwForm({ ...pwForm, next: e.target.value });
                        if (pwError) setPwError("");
                      }}
                      placeholder="Min. 6 characters"
                      autoComplete="new-password"
                      trailing={
                        <PasswordToggle
                          shown={pwShowNext}
                          onToggle={() => setPwShowNext((v) => !v)}
                        />
                      }
                    />
                    <Field
                      id="AccountMain-confirm-pw"
                      label="Confirm New Password"
                      type={pwShowConfirm ? "text" : "password"}
                      icon={<LockIcon />}
                      value={pwForm.confirm}
                      onChange={(e) => {
                        setPwForm({ ...pwForm, confirm: e.target.value });
                        if (pwError) setPwError("");
                      }}
                      placeholder="Re-enter new password"
                      autoComplete="new-password"
                      trailing={
                        <PasswordToggle
                          shown={pwShowConfirm}
                          onToggle={() => setPwShowConfirm((v) => !v)}
                        />
                      }
                    />
                  </div>

                  <div className="AccountMain__pwActions">
                    <button
                      type="submit"
                      className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto"
                      disabled={pwBusy}
                    >
                      {pwBusy ? "Updating..." : "Change Password"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

/* ---------- Main component ---------- */
const AccountMain = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get("redirect") || location.state?.from || "";
  const checkoutAfterLogin =
    searchParams.get("checkout") === "1" || Boolean(location.state?.openCheckout);
  const tabParam = searchParams.get("tab");
  const initialTab =
    tabParam === "orders"
      ? "orders"
      : tabParam === "address"
        ? "address"
        : tabParam === "password"
          ? "password"
          : "profile";

  const [user, setUser] = useState(readUser);
  const [sessionChecked, setSessionChecked] = useState(Boolean(!API_URL));
  const [view, setView] = useState("login"); // login | register
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [gisReady, setGisReady] = useState(false);

  const [login, setLogin] = useState({ email: "", password: "" });
  const [reg, setReg] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });

  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (!API_URL) return undefined;
    let active = true;
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then(async (res) => {
        if (!active) return;
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success && data?.data) {
          setUser(data.data);
          writeUser(data.data);
        } else if (res.status === 401 || res.status === 403) {
          setUser(null);
          writeUser(null);
        }
      })
      .catch(() => {
        /* ignore */
      })
      .finally(() => {
        if (active) setSessionChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user && location.pathname === "/login" && !redirectPath) {
      const qs =
        initialTab === "orders"
          ? "?tab=orders"
          : initialTab === "address"
            ? "?tab=address"
            : initialTab === "password"
              ? "?tab=password"
              : "";
      navigate(`/profile${qs}`, { replace: true });
    } else if (!user && sessionChecked && location.pathname === "/profile") {
      navigate("/login", { replace: true });
    }
  }, [user, sessionChecked, location.pathname, redirectPath, initialTab, navigate]);

  const goTo = (next) => {
    setView(next);
    setErrors({});
    setAuthError("");
    setShowPw(false);
  };

  const finishAuth = useCallback(
    (userData) => {
      setLoading(false);
      setAuthError("");
      setErrors({});
      setUser(userData);
      writeUser(userData);
      if (redirectPath) {
        const target = checkoutAfterLogin
          ? `${redirectPath}${redirectPath.includes("?") ? "&" : "?"}checkout=1`
          : redirectPath;
        navigate(target, { replace: true });
      } else {
        navigate("/profile", { replace: true });
      }
    },
    [redirectPath, checkoutAfterLogin, navigate]
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!emailOk(login.email)) errs.email = "Enter a valid email address.";
    if (!login.password) errs.password = "Please enter your password.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setLoading(true);
      setAuthError("");
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: login.email.trim(),
          password: login.password,
        }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success || !result?.data) {
        throw new Error(result?.message || "Invalid email or password");
      }
      finishAuth(result.data);
    } catch (err) {
      setLoading(false);
      setAuthError(err?.message || "Failed to sign in. Please try again.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const errs = {};
    if (reg.name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!emailOk(reg.email)) errs.email = "Enter a valid email address.";
    if (reg.phone && !phoneOk(reg.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (reg.password.length < 6) errs.password = "Password must be at least 6 characters.";
    if (reg.confirm !== reg.password) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      setLoading(true);
      setAuthError("");
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: reg.name.trim(),
          email: reg.email.trim(),
          phone: reg.phone.trim(),
          password: reg.password,
        }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !result?.success || !result?.data) {
        throw new Error(result?.message || "Failed to create account");
      }
      finishAuth(result.data);
    } catch (err) {
      setLoading(false);
      setAuthError(err?.message || "Failed to create account. Please try again.");
    }
  };

  const handleGoogleCredential = useCallback(
    async (response) => {
      const credential = response?.credential;
      if (!credential) {
        setAuthError("Google sign-in did not return credentials. Please try again.");
        return;
      }

      try {
        setLoading(true);
        setAuthError("");
        const res = await fetch(`${API_URL}/auth/google`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential }),
        });
        const result = await res.json().catch(() => null);
        if (!res.ok || !result?.success || !result?.data) {
          throw new Error(result?.message || "Failed to sign in with Google");
        }
        finishAuth(result.data);
      } catch (err) {
        setLoading(false);
        setAuthError(err?.message || "Google sign-in failed. Please try again.");
      }
    },
    [finishAuth]
  );

  useEffect(() => {
    if (user || !HAS_GOOGLE_CLIENT_ID) return undefined;

    let cancelled = false;
    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: 320,
        logo_alignment: "center",
      });
      setGisReady(true);
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => {
        cancelled = true;
      };
    }

    let script = document.getElementById("google-gsi-client");
    if (!script) {
      script = document.createElement("script");
      script.id = "google-gsi-client";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const onLoad = () => renderGoogleButton();
    const onError = () => {
      if (!cancelled) {
        setAuthError("Unable to load Google Sign-In. Please check your internet connection.");
      }
    };

    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);

    return () => {
      cancelled = true;
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };
  }, [user, handleGoogleCredential]);

  const handleFallbackGoogleClick = () => {
    setAuthError(
      "Google Client ID is not configured yet. Add VITE_GOOGLE_CLIENT_ID in Frontend/.env and GOOGLE_CLIENT_ID in Backend/.env."
    );
  };

  const handleLogout = async () => {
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
    setUser(null);
    writeUser(null);
    setGisReady(false);
    setLogin({ email: "", password: "" });
    goTo("login");
    navigate("/login", { replace: true });
  };

  const handleUpdate = (next) => {
    setUser(next);
    writeUser(next);
  };

  return (
    <section className="AccountMain" aria-label={user ? "Profile" : "Login"}>
      <span className="AccountMain__petal AccountMain__petal--one" aria-hidden="true" />
      <span className="AccountMain__petal AccountMain__petal--two" aria-hidden="true" />

      <div className="AccountMain__container">
        {user ? (
          <Dashboard
            key={initialTab}
            user={user}
            initialTab={initialTab}
            onUpdate={handleUpdate}
            onLogout={handleLogout}
          />
        ) : (
          <div className="AccountMain__auth">
            {/* Brand panel */}
            <div className="AccountMain__brand">
              <span className="AccountMain__brandLotus">
                <LotusIcon />
              </span>
              <h1 className="AccountMain__brandTitle">Welcome to Devguru Agarbatti</h1>
              <p className="AccountMain__brandText">
                Sign in or create an account to track orders, save delivery addresses and enjoy a
                faster shopping experience.
              </p>
              <ul className="AccountMain__perks">
                {[
                  "Track your orders easily",
                  "Faster checkout every time",
                  "One-tap Google sign-in support",
                ].map((perk) => (
                  <li key={perk} className="AccountMain__perk">
                    <span className="AccountMain__perkIcon">
                      <CheckIcon />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>

            {/* Form panel */}
            <div className="AccountMain__panel">
              <div className="AccountMain__tabs" role="tablist" aria-label="Sign in or create user">
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "login"}
                  className={`AccountMain__tab${view === "login" ? " AccountMain__tab--active" : ""}`}
                  onClick={() => goTo("login")}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "register"}
                  className={`AccountMain__tab${view === "register" ? " AccountMain__tab--active" : ""}`}
                  onClick={() => goTo("register")}
                >
                  Create Account
                </button>
              </div>

              {checkoutAfterLogin && !authError && (
                <div className="AccountMain__redirectNote" role="status">
                  Please sign in or create an account to place your order.
                </div>
              )}

              {authError && (
                <div className="AccountMain__authError" role="alert">
                  {authError}
                </div>
              )}

              {/* SIGN IN */}
              {view === "login" && (
                <>
                  <h2 className="AccountMain__heading">Welcome back</h2>
                  <p className="AccountMain__subheading">Sign in to continue to your account.</p>
                  <form className="AccountMain__form" onSubmit={handleLogin} noValidate>
                    <Field
                      id="AccountMain-l-email"
                      label="Email"
                      type="email"
                      icon={<MailIcon />}
                      value={login.email}
                      onChange={(e) => {
                        setLogin({ ...login, email: e.target.value });
                        if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      error={errors.email}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    <Field
                      id="AccountMain-l-password"
                      label="Password"
                      type={showPw ? "text" : "password"}
                      icon={<LockIcon />}
                      value={login.password}
                      onChange={(e) => {
                        setLogin({ ...login, password: e.target.value });
                        if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                      }}
                      error={errors.password}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      trailing={<PasswordToggle shown={showPw} onToggle={() => setShowPw(!showPw)} />}
                    />
                    <button type="submit" className="AccountMain__btn AccountMain__btn--primary" disabled={loading}>
                      {loading ? <span className="AccountMain__spinner" aria-hidden="true" /> : null}
                      {loading ? "Signing in..." : "Sign In"}
                      {!loading && <ArrowIcon />}
                    </button>
                  </form>
                </>
              )}

              {/* CREATE ACCOUNT */}
              {view === "register" && (
                <>
                  <h2 className="AccountMain__heading">Create your account</h2>
                  <p className="AccountMain__subheading">Join Devguru Agarbatti in under a minute.</p>
                  <form className="AccountMain__form" onSubmit={handleRegister} noValidate>
                    <Field
                      id="AccountMain-r-name"
                      label="Full Name"
                      icon={<UserIcon />}
                      value={reg.name}
                      onChange={(e) => {
                        setReg({ ...reg, name: e.target.value });
                        if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                      }}
                      error={errors.name}
                      placeholder="Your full name"
                      autoComplete="name"
                    />
                    <div className="AccountMain__row">
                      <Field
                        id="AccountMain-r-email"
                        label="Email"
                        type="email"
                        icon={<MailIcon />}
                        value={reg.email}
                        onChange={(e) => {
                          setReg({ ...reg, email: e.target.value });
                          if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                        }}
                        error={errors.email}
                        placeholder="you@example.com"
                        autoComplete="email"
                      />
                      <Field
                        id="AccountMain-r-phone"
                        label="Mobile Number"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        icon={<PhoneIcon />}
                        value={reg.phone}
                        onChange={(e) => {
                          setReg({ ...reg, phone: e.target.value.replace(/\D/g, "") });
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                        }}
                        error={errors.phone}
                        placeholder="Optional 10-digit"
                        autoComplete="tel"
                      />
                    </div>
                    <div className="AccountMain__row">
                      <Field
                        id="AccountMain-r-password"
                        label="Password"
                        type={showPw ? "text" : "password"}
                        icon={<LockIcon />}
                        value={reg.password}
                        onChange={(e) => {
                          setReg({ ...reg, password: e.target.value });
                          if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                        }}
                        error={errors.password}
                        placeholder="Min. 6 characters"
                        autoComplete="new-password"
                        trailing={<PasswordToggle shown={showPw} onToggle={() => setShowPw(!showPw)} />}
                      />
                      <Field
                        id="AccountMain-r-confirm"
                        label="Confirm Password"
                        type={showPw ? "text" : "password"}
                        icon={<LockIcon />}
                        value={reg.confirm}
                        onChange={(e) => {
                          setReg({ ...reg, confirm: e.target.value });
                          if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: "" }));
                        }}
                        error={errors.confirm}
                        placeholder="Re-enter password"
                        autoComplete="new-password"
                      />
                    </div>
                    <button type="submit" className="AccountMain__btn AccountMain__btn--primary" disabled={loading}>
                      {loading ? <span className="AccountMain__spinner" aria-hidden="true" /> : null}
                      {loading ? "Creating account..." : "Create Account"}
                      {!loading && <ArrowIcon />}
                    </button>
                  </form>
                </>
              )}

              {/* CONTINUE WITH GOOGLE */}
              <div className="AccountMain__divider AccountMain__divider--auth">or</div>

              <div className="AccountMain__googleBox AccountMain__googleBox--inline">
                {HAS_GOOGLE_CLIENT_ID ? (
                  <>
                    <div
                      ref={googleBtnRef}
                      className={`AccountMain__googleBtnSlot${
                        loading ? " AccountMain__googleBtnSlot--busy" : ""
                      }`}
                    />
                    {!gisReady && !authError && (
                      <button type="button" className="AccountMain__googleBtn" disabled>
                        <GoogleLogo />
                        Loading Google Sign-In...
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    className="AccountMain__googleBtn"
                    onClick={handleFallbackGoogleClick}
                  >
                    <GoogleLogo />
                    Continue with Google
                  </button>
                )}
              </div>

              <p className="AccountMain__switch">
                {view === "login" ? (
                  <>
                    New to Devguru?{" "}
                    <button type="button" className="AccountMain__linkBtn" onClick={() => goTo("register")}>
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button type="button" className="AccountMain__linkBtn" onClick={() => goTo("login")}>
                      Sign In
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AccountMain;
