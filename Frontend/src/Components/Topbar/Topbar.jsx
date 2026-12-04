import { useEffect, useMemo, useState } from "react";
import "./Topbar.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const startOfDay = (ts) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const endOfDay = (ts) => {
  const d = new Date(ts);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
};

const formatDiscount = (coupon) =>
  coupon.type === "percent"
    ? `${coupon.value}% OFF`
    : `₹${Number(coupon.value).toLocaleString("en-IN")} OFF`;

const Topbar = () => {
  const [coupons, setCoupons] = useState([]);
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    if (!API_URL) return undefined;
    let active = true;
    fetch(`${API_URL}/coupons?datePreset=today`)
      .then((res) =>
        res
          .json()
          .catch(() => null)
          .then((data) => ({ ok: res.ok, data }))
      )
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data?.success || !Array.isArray(data.data)) {
          setCoupons([]);
          return;
        }
        const todayStart = startOfDay(Date.now());
        const todayEnd = endOfDay(Date.now());
        const valid = data.data.filter((c) => {
          const fromTs = startOfDay(new Date(c.validFrom).getTime());
          const toTs = endOfDay(new Date(c.validTo).getTime());
          const used = Number(c.used) || 0;
          const limit = Number(c.limit) || 0;
          return fromTs <= todayEnd && toTs >= todayStart && used < limit;
        });
        setCoupons(valid);
      })
      .catch(() => {
        if (!active) return;
        setCoupons([]);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!copiedCode) return undefined;
    const timer = window.setTimeout(() => setCopiedCode(""), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedCode]);

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
    } catch {
      setCopiedCode(code);
    }
  };

  // Repeat items enough times so one half always exceeds viewport width cleanly
  const marqueeItems = useMemo(() => {
    if (coupons.length === 0) return [];
    const repeats = coupons.length >= 4 ? 1 : Math.ceil(4 / coupons.length);
    const out = [];
    for (let r = 0; r < repeats; r += 1) {
      coupons.forEach((c) => out.push({ coupon: c, key: `${c._id}-${r}` }));
    }
    return out;
  }, [coupons]);

  const renderGroup = (prefix) => (
    <div className="topbar__group" aria-hidden={prefix === "dup" ? "true" : undefined}>
      {marqueeItems.length > 0 ? (
        marqueeItems.map(({ coupon, key }) => (
          <div className="topbar__item" key={`${prefix}-${key}`}>
            <span className="topbar__star" aria-hidden="true">✦</span>
            <span className="topbar__badge">{formatDiscount(coupon)}</span>
            <span className="topbar__text">
              <strong>{coupon.title}</strong>
              {coupon.minOrder > 0 && (
                <span className="topbar__minOrder">
                  {" "}
                  · Min. order ₹{Number(coupon.minOrder).toLocaleString("en-IN")}
                </span>
              )}
            </span>
            <button
              type="button"
              className="topbar__codeBtn"
              onClick={() => handleCopy(coupon.code)}
              title="Click to copy coupon code"
              tabIndex={prefix === "dup" ? -1 : 0}
            >
              <span className="topbar__codeLabel">CODE:</span>
              <strong className="topbar__codeValue">
                {copiedCode === coupon.code ? "COPIED!" : coupon.code}
              </strong>
            </button>
          </div>
        ))
      ) : (
        [0, 1, 2].map((i) => (
          <div className="topbar__item" key={`${prefix}-fallback-${i}`}>
            <span className="topbar__star" aria-hidden="true">✦</span>
            <span className="topbar__brand">DEVGURU AGARBATTI</span>
            <span className="topbar__text">
              Light a stick. Take a moment. Pure natural fragrance crafted with devotion.
            </span>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="topbar" role="region" aria-label="Promotional offers">
      <div className="topbar__marquee">
        <div className="topbar__track">
          {renderGroup("main")}
          {renderGroup("dup")}
        </div>
      </div>

      <span className="topbar__fade" aria-hidden="true" />
      <span className="topbar__shine" aria-hidden="true" />
    </div>
  );
};

export default Topbar;
