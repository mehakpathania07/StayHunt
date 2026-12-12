import { useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const DAY_ROOM_PHOTO = "/assets/aistudio/5e4d882ef07de1454d128742cf6224b4_71632fbf.jpg";
const SUN_FLARE_PHOTO = "/assets/aistudio/d7d6732fd92cf7482717297b0c126c33_1089f1c1.jpg";

// Floating dust motes drifting across the sunlit / moonlit room air
const DUST_MOTES = [
  { left: "24%", top: "28%", size: 4, delay: "0s", duration: "6.4s" },
  { left: "36%", top: "44%", size: 5, delay: "1.1s", duration: "7.2s" },
  { left: "47%", top: "24%", size: 3.5, delay: "2.3s", duration: "6.1s" },
  { left: "58%", top: "38%", size: 4.5, delay: "0.7s", duration: "6.8s" },
  { left: "66%", top: "52%", size: 4, delay: "1.9s", duration: "7.3s" },
  { left: "31%", top: "62%", size: 4, delay: "0.5s", duration: "6.9s" },
  { left: "53%", top: "56%", size: 3.5, delay: "2.6s", duration: "6.2s" },
  { left: "73%", top: "32%", size: 4.5, delay: "1.4s", duration: "5.9s" },
  { left: "42%", top: "70%", size: 4, delay: "0.9s", duration: "7.0s" },
  { left: "62%", top: "68%", size: 3.5, delay: "2.1s", duration: "6.5s" },
  { left: "18%", top: "48%", size: 3.5, delay: "1.6s", duration: "7.5s" },
  { left: "79%", top: "47%", size: 4, delay: "0.3s", duration: "6.6s" },
];

// Twinkling stars visible inside the window night sky in Night mode
const NIGHT_SKY_STARS = [
  { left: "16%", top: "14%", size: 2.5, delay: "0.1s", duration: "3.4s" },
  { left: "28%", top: "22%", size: 3.2, delay: "1.2s", duration: "4.1s" },
  { left: "39%", top: "11%", size: 2.4, delay: "0.7s", duration: "3.8s" },
  { left: "48%", top: "28%", size: 3.5, delay: "1.9s", duration: "4.4s" },
  { left: "57%", top: "16%", size: 2.6, delay: "0.4s", duration: "3.6s" },
  { left: "64%", top: "34%", size: 2.5, delay: "2.2s", duration: "4.0s" },
  { left: "78%", top: "18%", size: 3.0, delay: "1.0s", duration: "3.7s" },
  { left: "86%", top: "29%", size: 2.5, delay: "1.6s", duration: "4.3s" },
  { left: "22%", top: "42%", size: 2.4, delay: "2.5s", duration: "3.9s" },
  { left: "44%", top: "45%", size: 3.0, delay: "0.9s", duration: "3.5s" },
  { left: "71%", top: "41%", size: 2.6, delay: "1.5s", duration: "4.2s" },
  { left: "54%", top: "54%", size: 2.4, delay: "2.8s", duration: "3.7s" },
  { left: "33%", top: "56%", size: 2.8, delay: "0.3s", duration: "4.1s" },
  { left: "82%", top: "49%", size: 2.2, delay: "2.0s", duration: "3.8s" },
];

// Tiny glowing 4-point stars gently bobbing across the room air
const WELCOME_STARS = [
  { top: "15%", left: "21%", size: 10, delay: "0.3s", duration: "5.8s" },
  { top: "22%", left: "78%", size: 11, delay: "1.5s", duration: "6.2s" },
  { top: "41%", left: "16%", size: 9, delay: "2.2s", duration: "6.0s", hideMobile: true },
  { top: "44%", left: "82%", size: 10, delay: "0.9s", duration: "5.6s", hideMobile: true },
  { top: "66%", left: "9%", size: 10, delay: "1.8s", duration: "6.4s" },
  { top: "69%", left: "90%", size: 11, delay: "0.5s", duration: "6.1s" },
];

function InteractiveWord({ text, startIndex = 0, highlight = false, poppedIndex, onPop }) {
  return (
    <span className="inline-flex whitespace-nowrap">
      {Array.from(text).map((char, idx) => {
        const keyIndex = startIndex + idx;
        const isPopped = poppedIndex === keyIndex;
        return (
          <span
            key={`${text}-${keyIndex}`}
            onMouseEnter={() => onPop(keyIndex)}
            onClick={() => onPop(keyIndex)}
            className={`inline-block cursor-default select-none transition-all duration-300 ease-out hover:-translate-y-1 ${
              isPopped ? "-translate-y-1" : ""
            } ${
              highlight
                ? "text-[#b87b22] drop-shadow-[0_4px_20px_rgba(245,208,108,0.5)] hover:text-[#9c6414] dark:text-[#fde68a] dark:drop-shadow-[0_4px_22px_rgba(253,230,138,0.42)] dark:hover:text-[#fef3c7]"
                : "text-[#443527] hover:text-[#785b3d] dark:text-[#fffaf3] dark:hover:text-[#ffedd5]"
            }`}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}

export default function WelcomeIntro({ theme, onToggleTheme, onExplore }) {
  const isNight = theme === "night";
  const canvasRef = useRef(null);
  const cursorElRef = useRef(null);
  const roomParallaxRef = useRef(null);
  const exploreBtnRef = useRef(null);
  const themeRef = useRef(theme);
  const popTimerRef = useRef(null);

  const [poppedIndex, setPoppedIndex] = useState(null);
  const [cursorActive, setCursorActive] = useState(false);
  const [cursorHoveringCta, setCursorHoveringCta] = useState(false);
  const [magneticOffset, setMagneticOffset] = useState({ x: 0, y: 0 });
  const [roomImgFailed, setRoomImgFailed] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  function triggerCharPop(index) {
    setPoppedIndex(index);
    window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => setPoppedIndex(null), 260);
  }

  useEffect(() => () => window.clearTimeout(popTimerRef.current), []);

  // Mouse-following tiny sparkling cursor, fading sparkle trail, occasional floating hearts & stars,
  // and gentle atmospheric room parallax on desktop fine-pointer devices
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const canvas = canvasRef.current;
    if (prefersReduced || !finePointer || !canvas) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const particles = [];
    let lastX = -999;
    let lastY = -999;
    let spawnCount = 0;
    let parallaxTargetX = 0;
    let parallaxTargetY = 0;
    let parallaxCurrentX = 0;
    let parallaxCurrentY = 0;
    let rafId = 0;

    const drawFourPointStar = (x, y, radius, rotation, alpha, color) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = radius * 0.28;
      ctx.moveTo(0, -radius);
      ctx.lineTo(inner, -inner);
      ctx.lineTo(radius, 0);
      ctx.lineTo(inner, inner);
      ctx.lineTo(0, radius);
      ctx.lineTo(-inner, inner);
      ctx.lineTo(-radius, 0);
      ctx.lineTo(-inner, -inner);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawHeart = (x, y, size, rotation, alpha, color) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.55;
      ctx.moveTo(0, s * 0.6);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.25, -s * 0.65, -s * 1.15, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.65, -s * 1.15, s * 1.15, -s * 0.25, 0, s * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.age += 1;
        p.x += p.vx + Math.sin(p.age * 0.08 + p.phase) * p.sway;
        p.y += p.vy;
        p.rotation += p.vr;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const scale = p.size * (0.55 + p.life * 0.55);
        const alpha = Math.min(1, p.life * p.maxAlpha);
        if (p.kind === "heart") {
          drawHeart(p.x, p.y, scale, p.rotation, alpha, p.color);
        } else {
          drawFourPointStar(p.x, p.y, scale, p.rotation, alpha, p.color);
        }
      }

      parallaxCurrentX += (parallaxTargetX - parallaxCurrentX) * 0.07;
      parallaxCurrentY += (parallaxTargetY - parallaxCurrentY) * 0.07;

      if (roomParallaxRef.current) {
        roomParallaxRef.current.style.transform = `scale(1.03) translate3d(${(-parallaxCurrentX * 14).toFixed(2)}px, ${(-parallaxCurrentY * 10).toFixed(2)}px, 0)`;
      }

      const stillMoving =
        particles.length > 0 ||
        Math.abs(parallaxTargetX - parallaxCurrentX) > 0.002 ||
        Math.abs(parallaxTargetY - parallaxCurrentY) > 0.002;

      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMove = (event) => {
      if (event.pointerType !== "mouse") return;

      setCursorActive(true);
      if (cursorElRef.current) {
        cursorElRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }

      parallaxTargetX = event.clientX / window.innerWidth - 0.5;
      parallaxTargetY = event.clientY / window.innerHeight - 0.5;

      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (dx * dx + dy * dy >= 170) {
        lastX = event.clientX;
        lastY = event.clientY;
        spawnCount += 1;

        const nightPalette = ["#fef3c7", "#fde68a", "#f9a8d4", "#ddd6fe"];
        const dayPalette = ["#fffbeb", "#fef08a", "#fde68a", "#f3d89b"];
        const palette = themeRef.current === "night" ? nightPalette : dayPalette;

        particles.push({
          kind: "star",
          x: event.clientX + (Math.random() - 0.5) * 8,
          y: event.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.35 - Math.random() * 0.4,
          sway: 0.08,
          phase: Math.random() * Math.PI * 2,
          size: 3.4 + Math.random() * 2.4,
          rotation: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.04,
          life: 1,
          decay: 0.03,
          maxAlpha: 0.85,
          age: 0,
          color: palette[Math.floor(Math.random() * palette.length)],
        });

        if (spawnCount % 8 === 0) {
          const spawnHeart = spawnCount % 16 === 0;
          particles.push({
            kind: spawnHeart ? "heart" : "star",
            x: event.clientX + (Math.random() - 0.5) * 14,
            y: event.clientY - 4,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -0.6 - Math.random() * 0.35,
            sway: 0.24,
            phase: Math.random() * Math.PI * 2,
            size: spawnHeart ? 7.4 : 5.6,
            rotation: (Math.random() - 0.5) * 0.25,
            vr: (Math.random() - 0.5) * 0.018,
            life: 1,
            decay: 0.018,
            maxAlpha: 0.85,
            age: 0,
            color: spawnHeart
              ? themeRef.current === "night"
                ? "#f9a8d4"
                : "#fda4af"
              : "#fef3c7",
          });
        }

        if (particles.length > 26) {
          particles.shift();
        }
      }

      ensureLoop();
    };

    const handleLeave = () => {
      setCursorActive(false);
      parallaxTargetX = 0;
      parallaxTargetY = 0;
      ensureLoop();
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("resize", resizeCanvas, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  function handleExplorePointerMove(event) {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const btn = exploreBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    setMagneticOffset({
      x: Math.max(-10, Math.min(10, relX * 0.16)),
      y: Math.max(-8, Math.min(8, relY * 0.22)),
    });
  }

  function handleExplorePointerLeave() {
    setCursorHoveringCta(false);
    setMagneticOffset({ x: 0, y: 0 });
  }

  return (
    <section
      aria-label="Welcome to StayHunt"
      className={`welcome-room-screen relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden transition-colors duration-1000 ease-in-out ${
        isNight ? "bg-[#060919] text-[#faf3eb]" : "bg-[#f6ede0] text-[#443527]"
      } ${cursorActive ? "md:cursor-none" : ""}`}
    >
      {/* =====================================================================
          FULL-VIEWPORT IMMERSIVE ROOM & WINDOW STAGE (NO CARD OR BOX)
         ===================================================================== */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Ambient blurred full-screen room wall & floor extension so ultra-wide screens feel seamless */}
        {!roomImgFailed && (
          <>
            <img
              src={DAY_ROOM_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setRoomImgFailed(true)}
              className={`absolute inset-0 h-full w-full scale-110 object-cover object-[center_36%] blur-2xl brightness-[1.12] contrast-[0.92] saturate-[0.82] transition-all duration-1000 ease-in-out ${
                isNight ? "opacity-0" : "opacity-80"
              }`}
            />
            <img
              src={DAY_ROOM_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full scale-110 object-cover object-[center_36%] blur-2xl brightness-[0.3] contrast-[1.2] saturate-[0.6] hue-rotate-[190deg] transition-all duration-1000 ease-in-out ${
                isNight ? "opacity-90" : "opacity-0"
              }`}
            />
          </>
        )}

        {/* Side ambient warmth/twilight wing gradients for seamless wall continuity on wide displays */}
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            isNight ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle at 50% 34%, rgba(30, 58, 138, 0.22) 0%, rgba(6, 9, 25, 0.88) 78%)",
          }}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            isNight ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "radial-gradient(circle at 54% 34%, rgba(254, 245, 204, 0.48) 0%, rgba(244, 230, 206, 0.52) 62%, rgba(239, 222, 194, 0.74) 100%)",
          }}
        />

        {/* Primary Edge-to-Edge Room Stage (native portrait full-bleed on mobile, feathered panoramic room on desktop) */}
        <div
          ref={roomParallaxRef}
          className="absolute inset-0 mx-auto h-full w-full max-w-[980px] transition-transform duration-300 ease-out md:[mask-image:linear-gradient(to_right,transparent_0%,black_16%,black_84%,transparent_100%)]"
          style={{ transform: "scale(1.03)" }}
        >
          {!roomImgFailed ? (
            <>
              {/* DAY SCENE PHOTOGRAPH (Bright, airy, creamy ivory & warm buttery morning sunlight) */}
              <img
                src={DAY_ROOM_PHOTO}
                alt="Sunlit cozy wooden bedroom window with sheer flowing curtains, flowers, wooden floorboards, and bright morning sky"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover object-[center_26%] brightness-[1.1] contrast-[0.94] saturate-[0.86] transition-all duration-1000 ease-in-out md:object-[center_16%] ${
                  isNight ? "opacity-0" : "opacity-100"
                }`}
              />

              {/* NIGHT SCENE TRANSFORMATION OF THE EXACT SAME ROOM */}
              <img
                src={DAY_ROOM_PHOTO}
                alt="Moonlit cozy wooden bedroom window at night with starry sky, glowing moon, and warm indoor lamp light"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover object-[center_26%] brightness-[0.3] contrast-[1.18] saturate-[0.6] sepia-[0.22] hue-rotate-[188deg] transition-all duration-1000 ease-in-out md:object-[center_16%] ${
                  isNight ? "opacity-100" : "opacity-0"
                }`}
              />
            </>
          ) : (
            <div
              className={`absolute inset-0 transition-colors duration-1000 ${
                isNight
                  ? "bg-linear-to-b from-[#090f28] via-[#131b3f] to-[#1e1628]"
                  : "bg-linear-to-b from-[#f9f1df] via-[#fef7d8] to-[#ebd8b7]"
              }`}
            />
          )}

          {/* ===============================================================
              DAY MODE LIVING EFFECTS: Warm Morning Sunbeams, Soft Curtains, Birds
             =============================================================== */}
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isNight ? "opacity-0" : "opacity-100"
            }`}
          >
            {/* Soft warm buttery morning light glaze */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 60% 28%, rgba(255, 250, 224, 0.26) 0%, rgba(250, 238, 210, 0.12) 55%, transparent 80%)",
              }}
            />

            {/* Soft golden morning flare accent blended gently from second reference */}
            <img
              src={SUN_FLARE_PHOTO}
              alt=""
              referrerPolicy="no-referrer"
              className="window-sun-shaft absolute -right-[6%] -top-[4%] h-[68%] w-[68%] object-cover opacity-[0.18] brightness-[1.18] saturate-[0.62] mix-blend-screen [mask-image:radial-gradient(circle_at_72%_28%,black_0%,rgba(0,0,0,0.45)_45%,transparent_75%)]"
            />

            {/* Diagonal creamy golden morning sunlight rays streaming into the room */}
            <div
              className="window-sun-shaft absolute -inset-6"
              style={{
                background:
                  "linear-gradient(128deg, transparent 20%, rgba(255, 252, 232, 0.44) 40%, rgba(254, 240, 178, 0.24) 56%, transparent 74%)",
              }}
            />

            {/* Gently moving sheer ivory curtain light waves */}
            <div
              className="window-curtain-shimmer-l absolute left-[12%] top-[10%] h-[54%] w-[32%]"
              style={{
                background:
                  "radial-gradient(ellipse at 58% 48%, rgba(255, 253, 245, 0.36), transparent 68%)",
              }}
            />
            <div
              className="window-curtain-shimmer-r absolute right-[6%] top-[10%] h-[54%] w-[28%]"
              style={{
                background:
                  "radial-gradient(ellipse at 40% 50%, rgba(255, 251, 234, 0.34), transparent 68%)",
              }}
            />

            {/* Tiny birds gliding gracefully across the open sky window */}
            <div className="window-bird-flight-1 absolute left-[52%] top-[24%]">
              <svg width="16" height="8" viewBox="0 0 24 10" fill="none" className="opacity-70">
                <path d="M2 7 Q7 1 12 6 Q17 1 22 7" stroke="#292524" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div className="window-bird-flight-2 absolute left-[57%] top-[29%]">
              <svg width="12" height="7" viewBox="0 0 24 10" fill="none" className="opacity-60">
                <path d="M2 7 Q7 1.5 12 6 Q17 1.5 22 7" stroke="#44403c" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </div>
            <div className="window-bird-flight-3 absolute left-[49%] top-[19%]">
              <svg width="11" height="6" viewBox="0 0 24 10" fill="none" className="opacity-55">
                <path d="M2 7 Q7 2 12 6 Q17 2 22 7" stroke="#44403c" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* ===============================================================
              NIGHT MODE TRANSFORMATION: Starry Window Sky, Moon & Warm Lamps
             =============================================================== */}
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isNight ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* Deep starry navy sky masked softly onto the window aperture */}
            <div
              className="absolute left-[31%] top-[12%] h-[42%] w-[52%] overflow-hidden [mask-image:radial-gradient(ellipse_at_54%_48%,black_44%,rgba(0,0,0,0.7)_66%,transparent_94%)]"
              style={{
                background:
                  "linear-gradient(180deg, rgba(6, 11, 34, 0.92) 0%, rgba(16, 28, 68, 0.84) 58%, rgba(23, 37, 84, 0.45) 100%)",
              }}
            >
              {/* Soft glowing crescent moon outside the window */}
              <div className="absolute left-[63%] top-[22%] -translate-x-1/2 -translate-y-1/2">
                <div
                  className="h-24 w-24 rounded-full blur-xl"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(254, 249, 195, 0.48) 0%, rgba(191, 219, 254, 0.16) 52%, transparent 74%)",
                  }}
                />
                <svg
                  viewBox="0 0 40 40"
                  className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_10px_rgba(254,243,199,0.9)]"
                >
                  <path
                    d="M25.5 29.8C18.6 29.8 13 24.2 13 17.3C13 13.5 14.7 10.1 17.4 7.8C11.4 8.9 6.9 14.1 6.9 20.4C6.9 27.4 12.6 33.1 19.6 33.1C24.2 33.1 28.3 30.6 30.5 26.9C29 28.7 27.3 29.8 25.5 29.8Z"
                    fill="#fef3c7"
                  />
                </svg>
              </div>

              {/* Twinkling stars across the midnight window sky */}
              {NIGHT_SKY_STARS.map((star, idx) => (
                <span
                  key={`night-sky-star-${idx}`}
                  className="window-night-twinkle absolute rounded-full bg-[#fffbeb]"
                  style={{
                    left: star.left,
                    top: star.top,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    animationDelay: star.delay,
                    animationDuration: star.duration,
                    boxShadow: "0 0 7px 1.5px rgba(254, 243, 199, 0.8)",
                  }}
                />
              ))}
            </div>

            {/* Soft silvery moonlight beam entering the darkened room */}
            <div
              className="window-sun-shaft absolute -inset-4"
              style={{
                background:
                  "linear-gradient(128deg, transparent 24%, rgba(191, 219, 254, 0.12) 44%, rgba(221, 214, 254, 0.08) 58%, transparent 76%)",
              }}
            />

            {/* Gently billowing curtain rim sheen under moonlight & warm lamplight */}
            <div
              className="window-curtain-shimmer-l absolute left-[12%] top-[10%] h-[54%] w-[32%]"
              style={{
                background:
                  "radial-gradient(ellipse at 58% 48%, rgba(219, 234, 254, 0.14), transparent 68%)",
              }}
            />

            {/* Warm amber indoor lamp light glowing on the wooden chest (left) and side table (right) */}
            <div
              className="window-lamp-glow absolute left-[2%] top-[44%] h-[42%] w-[34%] rounded-full mix-blend-screen blur-xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(251, 191, 36, 0.44) 0%, rgba(234, 88, 12, 0.2) 46%, transparent 74%)",
              }}
            />
            <div
              className="window-lamp-glow absolute right-[2%] top-[48%] h-[42%] w-[34%] rounded-full mix-blend-screen blur-xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(251, 191, 36, 0.42) 0%, rgba(217, 119, 6, 0.18) 46%, transparent 74%)",
              }}
            />
          </div>

          {/* ===============================================================
              GLOWING FLOATING DUST PARTICLES (DAY & NIGHT)
             =============================================================== */}
          {DUST_MOTES.map((mote, idx) => (
            <span
              key={`room-dust-${idx}`}
              className="window-dust-mote absolute rounded-full transition-colors duration-1000"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                animationDelay: mote.delay,
                animationDuration: mote.duration,
                background: isNight ? "#fde68a" : "#fffbeb",
                boxShadow: isNight
                  ? "0 0 10px 2px rgba(251, 191, 36, 0.65)"
                  : "0 0 10px 2px rgba(253, 224, 71, 0.72)",
              }}
            />
          ))}
        </div>

        {/* Seamless atmospheric luminance gradients for crisp text contrast without dark brown shadows */}
        <div
          className="absolute inset-x-0 top-0 h-28 transition-all duration-1000"
          style={{
            background: isNight
              ? "linear-gradient(to bottom, rgba(6, 9, 25, 0.72) 0%, transparent 100%)"
              : "linear-gradient(to bottom, rgba(250, 242, 228, 0.74) 0%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[56%] transition-all duration-1000"
          style={{
            background: isNight
              ? "linear-gradient(to top, rgba(6, 9, 25, 0.92) 0%, rgba(9, 13, 33, 0.68) 48%, transparent 100%)"
              : "linear-gradient(to top, rgba(248, 238, 220, 0.95) 0%, rgba(247, 235, 213, 0.78) 44%, rgba(250, 242, 225, 0.26) 76%, transparent 100%)",
          }}
        />

        {/* Tiny Glowing Stars gently bobbing across the Welcome Screen */}
        {WELCOME_STARS.map((star, idx) => (
          <span
            key={`welcome-star-${idx}`}
            className={`cozy-star-bob absolute ${star.hideMobile ? "hidden sm:block" : ""}`}
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              animationDuration: star.duration,
              color: isNight ? "#fde68a" : "#f3c969",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-full w-full fill-current opacity-80 drop-shadow-[0_0_6px_currentColor]"
            >
              <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
            </svg>
          </span>
        ))}
      </div>

      {/* =====================================================================
          TOP BAR: StayHunt Logo & Light/Night Toggle
         ===================================================================== */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <span className="welcome-display-font inline-flex items-center whitespace-nowrap shrink-0 text-xl font-extrabold tracking-tight text-[#443527] sm:text-2xl dark:text-[#fffaf3] dark:drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
          Stay<span className="text-[#b87b22] dark:text-[#fde68a]">Hunt</span>
        </span>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </header>

      {/* =====================================================================
          INTEGRATED SCENE TYPOGRAPHY & EXPLORE STAYS CTA (FLOATING IN THE ROOM)
         ===================================================================== */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-end px-5 pb-10 text-center sm:px-6 sm:pb-14">
        <h1
          aria-label="Welcome to StayHunt"
          className="welcome-enter welcome-display-font flex max-w-2xl flex-wrap items-center justify-center gap-x-[0.26em] text-[2.35rem] font-extrabold leading-[1.06] tracking-tight text-balance drop-shadow-[0_2px_18px_rgba(255,250,235,0.85)] sm:text-5xl md:text-[3.85rem] dark:drop-shadow-[0_6px_26px_rgba(0,0,0,0.62)]"
        >
          <span aria-hidden="true" className="contents">
            <InteractiveWord text="Welcome" startIndex={0} poppedIndex={poppedIndex} onPop={triggerCharPop} />
            <InteractiveWord text="to" startIndex={7} poppedIndex={poppedIndex} onPop={triggerCharPop} />
            <InteractiveWord text="StayHunt" startIndex={9} highlight poppedIndex={poppedIndex} onPop={triggerCharPop} />
          </span>
        </h1>

        <p className="welcome-enter-2 welcome-display-font mt-3.5 max-w-xl text-[15px] font-medium leading-7 text-[#5e4b39] sm:mt-4 sm:text-lg sm:leading-8 dark:text-[#fff4e6]/95 dark:drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)]">
          Find comfortable, student-friendly PGs and rooms near your college that
          truly feel like home.
        </p>

        <div className="welcome-enter-3 mt-6 sm:mt-8">
          <div
            onPointerMove={handleExplorePointerMove}
            onPointerEnter={() => setCursorHoveringCta(true)}
            onPointerLeave={handleExplorePointerLeave}
            className="inline-block -m-2 p-2"
          >
            <button
              ref={exploreBtnRef}
              type="button"
              onClick={onExplore}
              style={{
                transform: `translate3d(${magneticOffset.x.toFixed(1)}px, ${magneticOffset.y.toFixed(1)}px, 0)`,
              }}
              className={`welcome-explore-btn welcome-display-font group inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-[#d49635] via-[#c68426] to-[#b3731d] px-8 py-3.5 text-base font-bold tracking-wide text-[#fffdf8] whitespace-nowrap shrink-0 shadow-[0_14px_34px_rgba(166,118,46,0.28),0_0_26px_rgba(253,230,138,0.48)] transition-all duration-300 ease-out hover:shadow-[0_18px_42px_rgba(166,118,46,0.38),0_0_36px_rgba(254,240,138,0.62)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c68426] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6ede0] active:scale-[0.98] sm:px-10 sm:py-4 sm:text-lg dark:from-[#ea743d] dark:via-[#df622b] dark:to-[#c2410c] dark:shadow-[0_14px_38px_rgba(0,0,0,0.55),0_0_28px_rgba(251,191,119,0.34)] dark:hover:shadow-[0_18px_46px_rgba(0,0,0,0.65),0_0_40px_rgba(253,230,138,0.5)] dark:focus-visible:ring-[#fde68a] dark:focus-visible:ring-offset-[#060919] ${
                cursorActive ? "md:cursor-none" : ""
              }`}
            >
              <Sparkles size={17} className="welcome-btn-sparkle shrink-0" />
              <span>Explore Stays</span>
              <ArrowRight
                size={18}
                className="welcome-btn-arrow shrink-0 transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>
          </div>
        </div>
      </main>

      {/* Interactive Pointer Sparkle Trail + Floating Hearts & Stars Canvas (desktop fine pointer only) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[195] hidden md:block"
      />

      {/* Tiny Sparkling Custom Cursor (desktop fine pointer only) */}
      <div
        ref={cursorElRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[200] hidden -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 md:block ${
          cursorActive ? "opacity-100" : "opacity-0"
        }`}
      >
        <div
          className={`flex items-center justify-center transition-transform duration-200 ${
            cursorHoveringCta ? "scale-125" : "scale-100"
          }`}
        >
          <span
            className={`absolute h-6 w-6 rounded-full blur-[5px] transition-colors duration-500 ${
              isNight ? "bg-amber-200/45" : "bg-[#fef08a]/65"
            }`}
          />
          <svg
            viewBox="0 0 24 24"
            className={`relative h-4 w-4 transition-colors duration-300 ${
              isNight
                ? "text-[#fef3c7] drop-shadow-[0_0_7px_rgba(253,230,138,0.9)]"
                : "text-[#d49635] drop-shadow-[0_0_7px_rgba(253,224,71,0.8)]"
            }`}
            fill="currentColor"
          >
            <path d="M12 0L14.7 9.3L24 12L14.7 14.7L12 24L9.3 14.7L0 12L9.3 9.3L12 0Z" />
          </svg>
        </div>
      </div>
    </section>
  );
}
