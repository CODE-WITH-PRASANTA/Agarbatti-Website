import React, { useEffect, useRef, useState } from "react";
/* Change this path to wherever your Devguru logo is stored */
import logo from "../../assets/Devguru.png";
import "./PageLoader.css";

const FADE_OUT_MS = 600;
const SPARKS = Array.from({ length: 8 }, (_, i) => i);

/**
 * PageLoader
 * Shows the Devguru Agarbatti loader for `duration` ms (default 2s),
 * then fades out smoothly and removes itself from the page.
 */
const PageLoader = ({ duration = 2000, onFinish }) => {
  const [exiting, setExiting] = useState(false);
  const [finished, setFinished] = useState(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitTimer = setTimeout(() => setExiting(true), Math.max(duration - FADE_OUT_MS, 0));
    const doneTimer = setTimeout(() => {
      document.body.style.overflow = previousOverflow;
      setFinished(true);
      if (onFinishRef.current) onFinishRef.current();
    }, duration);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [duration]);

  if (finished) return null;

  return (
    <div
      className={`PageLoader${exiting ? " PageLoader--exit" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className="PageLoader__sr">Loading Devguru Agarbatti</span>

      <div className="PageLoader__glow" aria-hidden="true" />

      <div className="PageLoader__stage" aria-hidden="true">
        <span className="PageLoader__ring" />
        <span className="PageLoader__ringInner" />
        <span className="PageLoader__ripple" />
        <span className="PageLoader__ripple PageLoader__ripple--two" />

        <div className="PageLoader__sparks">
          {SPARKS.map((i) => (
            <span
              key={i}
              className="PageLoader__spark"
              style={{ "--angle": `${i * 45}deg`, "--delay": `${0.3 + (i % 4) * 0.2}s` }}
            />
          ))}
        </div>

        <div className="PageLoader__logoWrap">
          <img className="PageLoader__logo" src={logo} alt="" draggable="false" />
        </div>
      </div>
    </div>
  );
};

export default PageLoader;