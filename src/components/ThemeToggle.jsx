import { useEffect, useId, useRef, useState } from "react";

export default function ThemeToggle({ theme, onToggle }) {
  const isNight = theme === "night";
  const uid = useId().replace(/:/g, "");
  const woodGradId = `pull-wood-${uid}`;
  const brassGradId = `pull-brass-${uid}`;
  const capGradId = `pull-cap-${uid}`;

  const [pullOffset, setPullOffset] = useState(0);
  const [dragTilt, setDragTilt] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [recoilKey, setRecoilKey] = useState(0);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    maxDrag: 0,
    committed: false,
  });
  const suppressClickRef = useRef(false);
  const toggleTimerRef = useRef(null);
  const glowTimerRef = useRef(null);
  const pullTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      window.clearTimeout(toggleTimerRef.current);
      window.clearTimeout(glowTimerRef.current);
      window.clearTimeout(pullTimerRef.current);
    };
  }, []);

  function triggerGlowAndRecoil() {
    setIsSwitching(true);
    setRecoilKey((prev) => prev + 1);
    window.clearTimeout(glowTimerRef.current);
    glowTimerRef.current = window.setTimeout(() => setIsSwitching(false), 780);
  }

  function runTapPull() {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      onToggle();
      return;
    }

    window.clearTimeout(toggleTimerRef.current);
    window.clearTimeout(pullTimerRef.current);

    setPullOffset(18);
    setDragTilt(-1.8);

    toggleTimerRef.current = window.setTimeout(() => {
      onToggle();
      triggerGlowAndRecoil();
    }, 115);

    pullTimerRef.current = window.setTimeout(() => {
      setPullOffset(0);
      setDragTilt(0);
    }, 150);
  }

  function handlePointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    suppressClickRef.current = false;
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      maxDrag: 0,
      committed: false,
    };
    setIsDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore pointer capture errors on unsupported devices
    }
  }

  function handlePointerMove(event) {
    const state = dragRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    const rawDy = event.clientY - state.startY;
    const rawDx = event.clientX - state.startX;
    if (rawDy > state.maxDrag) state.maxDrag = rawDy;

    const stretched = Math.max(0, Math.min(34, rawDy * 0.72));
    const tilt = Math.max(-11, Math.min(11, -rawDx * 0.18));

    setPullOffset(stretched);
    setDragTilt(tilt);
  }

  function finishPointerDrag(event, cancelled = false) {
    const state = dragRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore pointer release errors
    }

    const draggedEnough = !cancelled && state.maxDrag >= 14;
    state.active = false;
    state.pointerId = null;
    setIsDragging(false);

    if (draggedEnough) {
      suppressClickRef.current = true;
      setPullOffset(0);
      setDragTilt(0);
      onToggle();
      triggerGlowAndRecoil();
      return;
    }

    setPullOffset(0);
    setDragTilt(0);
  }

  function handleClick(event) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      event.preventDefault();
      return;
    }
    runTapPull();
  }

  // Base cord heights (px) tuned so the switch sits gracefully in the header corner
  // without intruding on navigation links or page content.
  const cordScaleY = 1 + pullOffset / 46;

  return (
    <div
      className="pointer-events-none fixed right-2 top-0 z-[90] flex flex-col items-center sm:right-4 lg:right-6"
      aria-hidden="false"
    >
      {/* Antique brass ceiling rosette mount flush with the top edge */}
      <svg
        aria-hidden="true"
        width="26"
        height="8"
        viewBox="0 0 26 8"
        className="relative z-20 block drop-shadow-[0_1px_2px_rgba(34,22,16,0.28)]"
      >
        <defs>
          <linearGradient id={capGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isNight ? "#5d3b22" : "#9c6d3b"} />
            <stop offset="42%" stopColor={isNight ? "#c8965c" : "#f0d9a8"} />
            <stop offset="76%" stopColor={isNight ? "#8f5e34" : "#c7924f"} />
            <stop offset="100%" stopColor={isNight ? "#3f2616" : "#7e5126"} />
          </linearGradient>
        </defs>
        <path
          d="M1 0 H25 L23 4 C20 7 6 7 3 4 Z"
          fill={`url(#${capGradId})`}
        />
        <ellipse cx="13" cy="5.8" rx="3" ry="1.2" fill={isNight ? "#1c120e" : "#4a3124"} opacity="0.65" />
      </svg>

      {/* Pendulum container anchored right beneath the ceiling mount */}
      <div
        className={`pull-cord-pendulum -mt-[2px] flex origin-top flex-col items-center ${
          isDragging ? "pull-cord-dragging" : "pull-cord-sway"
        }`}
        style={
          isDragging || dragTilt !== 0
            ? {
                transform: `rotate(${dragTilt.toFixed(2)}deg)`,
                transition: isDragging
                  ? "transform 60ms linear"
                  : "transform 420ms cubic-bezier(0.22, 1.4, 0.36, 1)",
              }
            : undefined
        }
      >
        <div
          key={recoilKey}
          className={recoilKey > 0 && !isDragging ? "pull-cord-recoil flex origin-top flex-col items-center" : "flex origin-top flex-col items-center"}
        >
          {/* Thin braided hanging cord */}
          <div
            aria-hidden="true"
            className="h-[36px] w-[2px] origin-top sm:h-[44px]"
            style={{
              transform: `scaleY(${cordScaleY.toFixed(3)})`,
              transition: isDragging
                ? "transform 40ms linear"
                : "transform 340ms cubic-bezier(0.22, 1.48, 0.36, 1)",
              backgroundImage: isNight
                ? "repeating-linear-gradient(135deg, #c79a63 0px, #c79a63 2px, #6e4a2d 2px, #6e4a2d 4px)"
                : "repeating-linear-gradient(135deg, #f3e2be 0px, #f3e2be 2px, #a67847 2px, #a67847 4px)",
              boxShadow: isNight
                ? "0 0 6px rgba(230, 200, 138, 0.25)"
                : "0 1px 3px rgba(34, 22, 16, 0.22)",
            }}
          />

          {/* Interactive turned wood & brass pull knob */}
          <button
            type="button"
            role="switch"
            aria-checked={isNight}
            aria-label={isNight ? "Switch to Light Mode" : "Switch to Night Mode"}
            title={isNight ? "Pull for Light Mode" : "Pull for Night Mode"}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={(event) => finishPointerDrag(event, false)}
            onPointerCancel={(event) => finishPointerDrag(event, true)}
            onClick={handleClick}
            style={{
              transform: `translate3d(0, ${pullOffset.toFixed(1)}px, 0)`,
              transition: isDragging
                ? "transform 40ms linear"
                : "transform 340ms cubic-bezier(0.22, 1.48, 0.36, 1)",
              touchAction: "none",
            }}
            className="pull-cord-button group pointer-events-auto relative -mt-[2px] flex h-11 w-11 cursor-grab flex-col items-center justify-start rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#9e531a] active:cursor-grabbing dark:focus-visible:outline-[#e6c88a]"
          >
            {/* Subtle ambient & switch-pulse radial glow around the pull knob */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 top-[13px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${
                isSwitching
                  ? "pull-knob-glow-burst h-12 w-12 opacity-100"
                  : isNight
                    ? "h-9 w-9 opacity-60 group-hover:h-11 group-hover:w-11 group-hover:opacity-95"
                    : "h-8 w-8 opacity-40 group-hover:h-10 group-hover:w-10 group-hover:opacity-85"
              }`}
              style={{
                background: isNight
                  ? "radial-gradient(circle, rgba(230, 200, 138, 0.62) 0%, rgba(184, 107, 67, 0.28) 46%, transparent 74%)"
                  : "radial-gradient(circle, rgba(246, 224, 168, 0.78) 0%, rgba(214, 178, 110, 0.32) 48%, transparent 74%)",
              }}
            />

            {/* Tiny twinkling stars around the knob in Night mode (and on switch pulse) */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -left-0.5 top-1 transition-all duration-500 ${
                isNight || isSwitching ? "pull-star-twinkle opacity-90" : "opacity-0 scale-50"
              }`}
            >
              <svg width="7" height="7" viewBox="0 0 24 24" fill="#f0d9a8" className="drop-shadow-[0_0_4px_rgba(230,200,138,0.9)]">
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
              </svg>
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute right-0 top-[14px] transition-all duration-500 ${
                isNight || isSwitching ? "pull-star-twinkle opacity-85" : "opacity-0 scale-50"
              }`}
              style={{ animationDelay: "1.1s" }}
            >
              <svg width="6" height="6" viewBox="0 0 24 24" fill="#e6c88a" className="drop-shadow-[0_0_4px_rgba(230,200,138,0.85)]">
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
              </svg>
            </span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-1.5 top-[26px] transition-all duration-500 ${
                isNight || isSwitching ? "pull-star-twinkle opacity-75" : "opacity-0 scale-50"
              }`}
              style={{ animationDelay: "2s" }}
            >
              <svg width="5" height="5" viewBox="0 0 24 24" fill="#faf3e8" className="drop-shadow-[0_0_3px_rgba(240,217,168,0.85)]">
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
              </svg>
            </span>

            {/* Turned Wooden & Brushed Brass Acorn Pull Knob */}
            <svg
              aria-hidden="true"
              width="20"
              height="30"
              viewBox="0 0 20 30"
              className="relative z-10 overflow-visible drop-shadow-[0_4px_8px_rgba(34,22,16,0.34)] transition-transform duration-200 group-hover:scale-[1.06] dark:drop-shadow-[0_5px_10px_rgba(12,6,4,0.68)]"
            >
              <defs>
                <linearGradient id={brassGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isNight ? "#6e4625" : "#996a35"} />
                  <stop offset="38%" stopColor={isNight ? "#e6c88a" : "#f6e4bc"} />
                  <stop offset="72%" stopColor={isNight ? "#b87a42" : "#cfa05b"} />
                  <stop offset="100%" stopColor={isNight ? "#4c2c16" : "#7e4f23"} />
                </linearGradient>
                <radialGradient id={woodGradId} cx="35%" cy="34%" r="68%">
                  {isNight ? (
                    <>
                      <stop offset="0%" stopColor="#8e5a38" />
                      <stop offset="48%" stopColor="#4c2c1c" />
                      <stop offset="100%" stopColor="#24140d" />
                    </>
                  ) : (
                    <>
                      <stop offset="0%" stopColor="#f5dfb4" />
                      <stop offset="46%" stopColor="#c99357" />
                      <stop offset="100%" stopColor="#804f25" />
                    </>
                  )}
                </radialGradient>
              </defs>

              {/* Small brass eyelet ring where the cord ties in */}
              <circle
                cx="10"
                cy="2.6"
                r="2.1"
                fill="none"
                stroke={`url(#${brassGradId})`}
                strokeWidth="1.4"
              />

              {/* Flared brass ferrule collar */}
              <path
                d="M7.2 4.5 H12.8 L13.8 8.2 C11.4 9 8.6 9 6.2 8.2 Z"
                fill={`url(#${brassGradId})`}
              />
              <line
                x1="6.6"
                y1="6.6"
                x2="13.4"
                y2="6.6"
                stroke={isNight ? "#f0d9a8" : "#fff7e2"}
                strokeOpacity="0.45"
                strokeWidth="0.6"
              />

              {/* Sculpted wooden teardrop / acorn knob body */}
              <path
                d="M6.2 8.2 C3.8 11.4, 3.2 17.6, 5.2 21.8 C6.5 24.4, 8.2 25.5, 10 25.7 C11.8 25.5, 13.5 24.4, 14.8 21.8 C16.8 17.6, 16.2 11.4, 13.8 8.2 C11.4 9, 8.6 9, 6.2 8.2 Z"
                fill={`url(#${woodGradId})`}
              />

              {/* Subtle lathe-turned wooden ring accent */}
              <path
                d="M4.3 18.3 Q10 19.7 15.7 18.3"
                fill="none"
                stroke={isNight ? "#e6c88a" : "#fff3d6"}
                strokeOpacity={isNight ? "0.24" : "0.34"}
                strokeWidth="0.7"
              />

              {/* Warm specular sheen along left curve */}
              <path
                d="M7.2 10.6 C5.8 13.2, 5.6 16.6, 6.4 19.4"
                fill="none"
                stroke="#fffaf0"
                strokeOpacity={isNight ? "0.26" : "0.52"}
                strokeWidth="1.2"
                strokeLinecap="round"
              />

              {/* Bottom antique brass finial bead */}
              <circle cx="10" cy="26.8" r="2.1" fill={`url(#${brassGradId})`} />
              <circle
                cx="9.3"
                cy="26.1"
                r="0.7"
                fill={isNight ? "#fff5db" : "#ffffff"}
                opacity={isNight ? "0.7" : "0.85"}
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
