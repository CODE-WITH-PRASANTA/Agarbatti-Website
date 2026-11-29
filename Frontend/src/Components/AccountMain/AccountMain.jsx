import React, { useState } from "react";
import "./AccountMain.css";

/* =====================================================================
   AccountMain – Login / Register / Forgot password + Account dashboard
   NOTE: Login & register are demo handlers. Replace the TODO blocks
   with your real API calls (fetch / axios).
   ===================================================================== */

const STORAGE_KEY = "devguruAccountUser";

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
  } catch {
    /* storage not available – ignore */
  }
};

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const phoneOk = (v) => /^[6-9]\d{9}$/.test(v.trim());
const pinOk = (v) => /^\d{6}$/.test(v.trim());

const nameFromEmail = (email) => {
  const part = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return part ? part.replace(/\b\w/g, (c) => c.toUpperCase()) : "Devotee";
};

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
const LogoutIcon = () => (
  <svg {...ip}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5" />
    <path d="M21 12H9" />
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
const BackIcon = () => (
  <svg {...ip} width="18" height="18">
    <path d="M19 12H5" />
    <path d="M11 6l-6 6 6 6" />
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
const Dashboard = ({ user, onUpdate, onLogout }) => {
  const [tab, setTab] = useState("profile");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState({});
  const [profile, setProfile] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [address, setAddress] = useState({
    line: user.address?.line || "",
    city: user.address?.city || "",
    state: user.address?.state || "",
    pin: user.address?.pin || "",
  });

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3500);
  };

  const saveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    if (!profile.name.trim()) errs.name = "Please enter your name.";
    if (!emailOk(profile.email)) errs.email = "Enter a valid email address.";
    if (profile.phone && !phoneOk(profile.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    // TODO: call your update-profile API here
    onUpdate({ ...user, ...profile });
    flash("Profile updated successfully.");
  };

  const saveAddress = (e) => {
    e.preventDefault();
    const errs = {};
    if (!address.line.trim()) errs.line = "Please enter your address.";
    if (!address.city.trim()) errs.city = "Please enter your city.";
    if (!address.state.trim()) errs.state = "Please enter your state.";
    if (!pinOk(address.pin)) errs.pin = "Enter a valid 6-digit pincode.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    // TODO: call your save-address API here
    onUpdate({ ...user, address });
    flash("Address saved successfully.");
  };

  const switchTab = (t) => {
    setTab(t);
    setErrors({});
    setNotice("");
  };

  const initial = (user.name || "D").trim().charAt(0).toUpperCase();

  return (
    <div className="AccountMain__dashboard">
      <aside className="AccountMain__sidebar">
        <div className="AccountMain__profileCard">
          <div className="AccountMain__avatar" aria-hidden="true">
            {initial}
          </div>
          <div className="AccountMain__profileText">
            <p className="AccountMain__profileName">{user.name}</p>
            <p className="AccountMain__profileEmail">{user.email}</p>
          </div>
        </div>
        <nav className="AccountMain__nav" aria-label="Account sections">
          {[
            { key: "profile", label: "My Profile", icon: <UserIcon /> },
            { key: "orders", label: "My Orders", icon: <BoxIcon /> },
            { key: "address", label: "Saved Address", icon: <PinIcon /> },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`AccountMain__navBtn${tab === item.key ? " AccountMain__navBtn--active" : ""}`}
              onClick={() => switchTab(item.key)}
              aria-current={tab === item.key ? "page" : undefined}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="AccountMain__navBtn AccountMain__navBtn--logout"
            onClick={onLogout}
          >
            <LogoutIcon />
            Logout
          </button>
        </nav>
      </aside>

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
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  error={errors.email}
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
              <button type="submit" className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto">
                Save Changes
              </button>
            </form>
          </>
        )}

        {tab === "orders" && (
          <div className="AccountMain__empty">
            <div className="AccountMain__emptyIcon">
              <BoxIcon />
            </div>
            <h2 className="AccountMain__emptyTitle">No orders yet</h2>
            <p className="AccountMain__emptyText">
              Your orders will appear here once you place one. Explore our premium agarbatti and
              dhoop range.
            </p>
            {/* Replace <a> with <Link to="/product"> if you use react-router-dom */}
            <a href="/product" className="AccountMain__btn AccountMain__btn--gold AccountMain__btn--auto">
              <CartIcon />
              Start Shopping
            </a>
          </div>
        )}

        {tab === "address" && (
          <>
            <h2 className="AccountMain__heading">Saved Address</h2>
            <p className="AccountMain__subheading">We will use this address for your deliveries.</p>
            <form className="AccountMain__form" onSubmit={saveAddress} noValidate>
              <Field
                id="AccountMain-a-line"
                label="Address"
                icon={<HomeIcon />}
                multiline
                rows={3}
                value={address.line}
                onChange={(e) => setAddress({ ...address, line: e.target.value })}
                error={errors.line}
                placeholder="House no., street, area"
                autoComplete="street-address"
              />
              <div className="AccountMain__row">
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
              </div>
              <Field
                id="AccountMain-a-pin"
                label="Pincode"
                inputMode="numeric"
                maxLength={6}
                icon={<PinIcon />}
                value={address.pin}
                onChange={(e) => setAddress({ ...address, pin: e.target.value.replace(/\D/g, "") })}
                error={errors.pin}
                placeholder="6-digit pincode"
                autoComplete="postal-code"
              />
              <button type="submit" className="AccountMain__btn AccountMain__btn--primary AccountMain__btn--auto">
                Save Address
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};

/* ---------- Main component ---------- */
const AccountMain = () => {
  const [user, setUser] = useState(readUser);
  const [view, setView] = useState("login"); // login | register | forgot
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [login, setLogin] = useState({ email: "", password: "", remember: true });
  const [reg, setReg] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [forgotEmail, setForgotEmail] = useState("");

  const goTo = (next) => {
    setView(next);
    setErrors({});
    setNotice("");
    setShowPw(false);
  };

  const startSession = (data) => {
    setLoading(false);
    setUser(data);
    writeUser(data);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const errs = {};
    if (!emailOk(login.email)) errs.email = "Enter a valid email address.";
    if (login.password.length < 6) errs.password = "Password must be at least 6 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    // TODO: replace this timeout with your login API call
    setTimeout(() => {
      startSession({
        name: nameFromEmail(login.email),
        email: login.email.trim(),
        phone: "",
        address: null,
      });
    }, 700);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const errs = {};
    if (reg.name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!emailOk(reg.email)) errs.email = "Enter a valid email address.";
    if (!phoneOk(reg.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (reg.password.length < 6) errs.password = "Password must be at least 6 characters.";
    if (reg.confirm !== reg.password) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    // TODO: replace this timeout with your register API call
    setTimeout(() => {
      startSession({
        name: reg.name.trim(),
        email: reg.email.trim(),
        phone: reg.phone.trim(),
        address: null,
      });
    }, 700);
  };

  const handleForgot = (e) => {
    e.preventDefault();
    if (!emailOk(forgotEmail)) {
      setErrors({ forgot: "Enter a valid email address." });
      return;
    }
    setErrors({});
    setLoading(true);
    // TODO: replace this timeout with your forgot-password API call
    setTimeout(() => {
      setLoading(false);
      setNotice(`If an account exists for ${forgotEmail.trim()}, a reset link has been sent.`);
    }, 700);
  };

  const handleLogout = () => {
    setUser(null);
    writeUser(null);
    setLogin({ email: "", password: "", remember: true });
    goTo("login");
  };

  const handleUpdate = (next) => {
    setUser(next);
    writeUser(next);
  };

  return (
    <section className="AccountMain" aria-label="Account">
      <span className="AccountMain__petal AccountMain__petal--one" aria-hidden="true" />
      <span className="AccountMain__petal AccountMain__petal--two" aria-hidden="true" />

      <div className="AccountMain__container">
        {/* Replace <a> with <Link> if you use react-router-dom */}
        <nav className="AccountMain__breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span className="AccountMain__crumbSep" aria-hidden="true">
            &rsaquo;
          </span>
          <span>Account</span>
        </nav>

        {user ? (
          <Dashboard user={user} onUpdate={handleUpdate} onLogout={handleLogout} />
        ) : (
          <div className="AccountMain__auth">
            {/* Brand panel */}
            <div className="AccountMain__brand">
              <span className="AccountMain__brandLotus">
                <LotusIcon />
              </span>
              <h1 className="AccountMain__brandTitle">Welcome to Devguru Agarbatti</h1>
              <p className="AccountMain__brandText">
                Sign in to track your orders, save your address and enjoy a faster, more peaceful
                shopping experience.
              </p>
              <ul className="AccountMain__perks">
                {["Track your orders easily", "Faster checkout every time", "Save your favourite fragrances"].map(
                  (perk) => (
                    <li key={perk} className="AccountMain__perk">
                      <span className="AccountMain__perkIcon">
                        <CheckIcon />
                      </span>
                      {perk}
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Form panel */}
            <div className="AccountMain__panel">
              {view !== "forgot" && (
                <div className="AccountMain__tabs" role="tablist" aria-label="Login or register">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === "login"}
                    className={`AccountMain__tab${view === "login" ? " AccountMain__tab--active" : ""}`}
                    onClick={() => goTo("login")}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === "register"}
                    className={`AccountMain__tab${view === "register" ? " AccountMain__tab--active" : ""}`}
                    onClick={() => goTo("register")}
                  >
                    Register
                  </button>
                </div>
              )}

              {/* LOGIN */}
              {view === "login" && (
                <>
                  <h2 className="AccountMain__heading">Welcome back</h2>
                  <p className="AccountMain__subheading">Login to continue to your account.</p>
                  <form className="AccountMain__form" onSubmit={handleLogin} noValidate>
                    <Field
                      id="AccountMain-l-email"
                      label="Email"
                      type="email"
                      icon={<MailIcon />}
                      value={login.email}
                      onChange={(e) => setLogin({ ...login, email: e.target.value })}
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
                      onChange={(e) => setLogin({ ...login, password: e.target.value })}
                      error={errors.password}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      trailing={<PasswordToggle shown={showPw} onToggle={() => setShowPw(!showPw)} />}
                    />
                    <div className="AccountMain__options">
                      <label className="AccountMain__check">
                        <input
                          type="checkbox"
                          checked={login.remember}
                          onChange={(e) => setLogin({ ...login, remember: e.target.checked })}
                        />
                        Remember me
                      </label>
                      <button type="button" className="AccountMain__linkBtn" onClick={() => goTo("forgot")}>
                        Forgot password?
                      </button>
                    </div>
                    <button type="submit" className="AccountMain__btn AccountMain__btn--primary" disabled={loading}>
                      {loading ? <span className="AccountMain__spinner" aria-hidden="true" /> : null}
                      {loading ? "Logging in..." : "Login"}
                      {!loading && <ArrowIcon />}
                    </button>
                  </form>
                  <p className="AccountMain__switch">
                    New to Devguru?{" "}
                    <button type="button" className="AccountMain__linkBtn" onClick={() => goTo("register")}>
                      Create an account
                    </button>
                  </p>
                </>
              )}

              {/* REGISTER */}
              {view === "register" && (
                <>
                  <h2 className="AccountMain__heading">Create your account</h2>
                  <p className="AccountMain__subheading">It only takes a minute to get started.</p>
                  <form className="AccountMain__form" onSubmit={handleRegister} noValidate>
                    <Field
                      id="AccountMain-r-name"
                      label="Full Name"
                      icon={<UserIcon />}
                      value={reg.name}
                      onChange={(e) => setReg({ ...reg, name: e.target.value })}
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
                        onChange={(e) => setReg({ ...reg, email: e.target.value })}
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
                        onChange={(e) => setReg({ ...reg, phone: e.target.value.replace(/\D/g, "") })}
                        error={errors.phone}
                        placeholder="10-digit number"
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
                        onChange={(e) => setReg({ ...reg, password: e.target.value })}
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
                        onChange={(e) => setReg({ ...reg, confirm: e.target.value })}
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
                  <p className="AccountMain__switch">
                    Already have an account?{" "}
                    <button type="button" className="AccountMain__linkBtn" onClick={() => goTo("login")}>
                      Login
                    </button>
                  </p>
                </>
              )}

              {/* FORGOT PASSWORD */}
              {view === "forgot" && (
                <>
                  <h2 className="AccountMain__heading">Forgot password?</h2>
                  <p className="AccountMain__subheading">
                    Enter your email and we will send you a link to reset your password.
                  </p>
                  {notice && (
                    <div className="AccountMain__notice" role="status">
                      <CheckIcon />
                      <span>{notice}</span>
                    </div>
                  )}
                  <form className="AccountMain__form" onSubmit={handleForgot} noValidate>
                    <Field
                      id="AccountMain-f-email"
                      label="Email"
                      type="email"
                      icon={<MailIcon />}
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      error={errors.forgot}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                    <button type="submit" className="AccountMain__btn AccountMain__btn--primary" disabled={loading}>
                      {loading ? <span className="AccountMain__spinner" aria-hidden="true" /> : null}
                      {loading ? "Sending..." : "Send Reset Link"}
                    </button>
                    <div className="AccountMain__divider">or</div>
                    <button type="button" className="AccountMain__btn AccountMain__btn--outline" onClick={() => goTo("login")}>
                      <BackIcon />
                      Back to Login
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AccountMain;