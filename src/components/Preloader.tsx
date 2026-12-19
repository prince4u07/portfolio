import { useEffect, useRef, useState } from "react";

export default function Preloader({ onEnter }: { onEnter: () => void }) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const queued = useRef(false);
  const ready = count >= 100;

  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1000);
      setCount(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const enter = () => {
    if (leaving) return;
    // Clicks during loading are remembered and applied once loading finishes.
    if (!ready) {
      queued.current = true;
      return;
    }
    setLeaving(true);
    onEnter();
    window.setTimeout(() => setGone(true), 1500);
  };

  useEffect(() => {
    if (ready && queued.current) enter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (gone) return null;

  return (
    <div
      className={`preloader ${leaving ? "is-leaving" : ""} ${ready ? "is-ready" : ""}`}
      onClick={enter}
      onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && enter()}
      role="button"
      tabIndex={0}
      aria-label="Enter the experience"
    >
      <div className="preloader-bars">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} style={{ transitionDelay: `${index * 70}ms` }} />
        ))}
      </div>
      <div className="preloader-content">
        <p className="preloader-kicker">Prince Kumar Vishwakarma · Portfolio</p>
        <div className="preloader-count">{String(count).padStart(3, "0")}</div>
        <p className="preloader-hint">Click anywhere to enter</p>
      </div>
    </div>
  );
}
