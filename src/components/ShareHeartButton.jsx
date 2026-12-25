import { useEffect, useId, useRef, useState } from "react";

const HEART_PATH =
  "M12 20.6C11.65 20.6 11.31 20.47 11.04 20.23C8.26 17.72 2.4 12.66 2.4 8.2C2.4 5.1 4.86 2.8 7.75 2.8C9.47 2.8 11.07 3.63 12 4.92C12.93 3.63 14.53 2.8 16.25 2.8C19.14 2.8 21.6 5.1 21.6 8.2C21.6 12.66 15.74 17.72 12.96 20.23C12.69 20.47 12.35 20.6 12 20.6Z";

const SPARKLES = [
  {
    id: "sp1",
    className: "left-0 top-1/2 h-2.5 w-2.5 text-[#f4a7b9]",
    style: {
      "--sp-x": "-9px",
      "--sp-y-mid": "-10px",
      "--sp-x-end": "-14px",
      "--sp-y-end": "-22px",
      "--sp-delay": "180ms",
    },
  },
  {
    id: "sp2",
    className: "right-0 top-1/2 h-2.5 w-2.5 text-[#f2c67c]",
    style: {
      "--sp-x": "9px",
      "--sp-y-mid": "-11px",
      "--sp-x-end": "14px",
      "--sp-y-end": "-24px",
      "--sp-delay": "280ms",
    },
  },
  {
    id: "sp3",
    className: "left-1/2 top-0 h-2 w-2 -translate-x-1/2 text-[#f6b89e]",
    style: {
      "--sp-x": "2px",
      "--sp-y-mid": "-10px",
      "--sp-x-end": "4px",
      "--sp-y-end": "-23px",
      "--sp-delay": "380ms",
    },
  },
  {
    id: "sp4",
    className: "left-2 top-1 h-1.5 w-1.5 text-[#f4d28b]",
    style: {
      "--sp-x": "-6px",
      "--sp-y-mid": "-9px",
      "--sp-x-end": "-10px",
      "--sp-y-end": "-20px",
      "--sp-delay": "460ms",
    },
  },
  {
    id: "sp5",
    className: "right-2 top-1.5 h-1.5 w-1.5 text-[#f7a8b8]",
    style: {
      "--sp-x": "7px",
      "--sp-y-mid": "-8px",
      "--sp-x-end": "12px",
      "--sp-y-end": "-19px",
      "--sp-delay": "540ms",
    },
  },
];

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function ShareHeartButton({
  stay,
  onShareReady,
  variant = "card",
  className = "",
}) {
  const uniqueId = useId().replace(/:/g, "");
  const clipId = `share-heart-clip-${uniqueId}`;
  const gradId = `share-heart-grad-${uniqueId}`;

  const [phase, setPhase] = useState("idle"); // idle | filling | filled
  const busyRef = useRef(false);
  const timersRef = useRef([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    timersRef.current.push(id);
    return id;
  }

  function handleClick(event) {
    event.preventDefault();
    event.stopPropagation();

    if (busyRef.current || !stay) return;
    busyRef.current = true;

    const reduceMotion = prefersReducedMotion();

    if (reduceMotion) {
      setPhase("filled");
      onShareReady(stay);
      schedule(() => {
        setPhase("idle");
        busyRef.current = false;
      }, 360);
      return;
    }

    setPhase("filling");

    // Wait for the liquid-fill animation to complete before opening share options
    schedule(() => {
      setPhase("filled");
      onShareReady(stay);

      // Calmly return to thin outlined heart so it can be shared again cleanly
      schedule(() => {
        setPhase("idle");
        busyRef.current = false;
      }, 520);
    }, 920);
  }

  const stateClass =
    phase === "filling" ? "is-filling" : phase === "filled" ? "is-filled" : "";
  const isDetail = variant === "detail";
  const label = `Share ${stay?.name || stay?.title || "accommodation"}`;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={phase !== "idle"}
      aria-label={label}
      title="Share this stay"
      className={`share-heart-btn relative inline-flex shrink-0 cursor-pointer items-center justify-center overflow-visible transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6a49a] disabled:cursor-default ${
        isDetail
          ? "gap-2 rounded-full border border-[#e6cfc5] bg-[#fffaf7] px-4 py-2 text-sm font-semibold text-[#5a3731] shadow-xs hover:border-[#e6a49a] hover:bg-[#fff2ec] dark:border-[#5e413b] dark:bg-[#2d1e19] dark:text-[#f6dfd6] dark:hover:border-[#e6b3a1] dark:hover:bg-[#3a2620]"
          : "gap-1.5 rounded-full border border-[#ead6ce] bg-[#fffaf7]/95 px-3 py-1.5 text-xs font-semibold text-[#6e463e] hover:border-[#e6a49a] hover:bg-[#fff2ec] dark:border-[#543a33] dark:bg-[#2b1d18] dark:text-[#f0d9cf] dark:hover:border-[#e6b3a1] dark:hover:bg-[#38251f]"
      } ${stateClass} ${className}`}
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        {/* Subtle romantic glow halo */}
        <span
          aria-hidden="true"
          className="share-heart-glow absolute -inset-2.5 rounded-full"
        />

        {/* Delicate floating sparkles */}
        {SPARKLES.map((sp) => (
          <svg
            key={sp.id}
            aria-hidden="true"
            viewBox="0 0 12 12"
            fill="currentColor"
            className={`share-sparkle ${sp.className}`}
            style={sp.style}
          >
            <path d="M6 0L7.35 4.65L12 6L7.35 7.35L6 12L4.65 7.35L0 6L4.65 4.65L6 0Z" />
          </svg>
        ))}

        {/* Thin outlined heart with liquid pink-peach-gold bottom-to-top fill */}
        <svg
          viewBox="0 0 24 24"
          className="share-heart-svg relative h-5 w-5 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId}>
              <path d={HEART_PATH} />
            </clipPath>
            <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59ab2" />
              <stop offset="52%" stopColor="#f6b593" />
              <stop offset="100%" stopColor="#f3d285" />
            </linearGradient>
          </defs>

          {/* Liquid fill rising inside the heart clip path */}
          <g clipPath={`url(#${clipId})`}>
            <g className="share-heart-liquid">
              <path
                className="share-heart-wave"
                d="M-4 3 Q 2 0, 8 3 T 20 3 T 32 3 T 44 3 T 56 3 L 56 32 L -4 32 Z"
                fill={`url(#${gradId})`}
              />
            </g>
          </g>

          {/* Crisp thin outline always visible for an elegant silhouette */}
          <path
            d={HEART_PATH}
            fill="none"
            stroke={phase === "idle" ? "currentColor" : "#df8f8e"}
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      <span className={isDetail ? "" : "tracking-wide"}>Share</span>
    </button>
  );
}
