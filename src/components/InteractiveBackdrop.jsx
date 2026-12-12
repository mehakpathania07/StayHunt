import { useEffect, useRef } from "react";

const WINDOW_BACKDROP_PHOTO = "/assets/aistudio/5e4d882ef07de1454d128742cf6224b4_71632fbf.jpg";
const SUN_FLARE_PHOTO = "/assets/aistudio/d7d6732fd92cf7482717297b0c126c33_1089f1c1.jpg";

// Soft glowing 4-point sparkles bobbing gently in both Day and Night modes
const AMBIENT_SPARKLES = [
  { top: "18%", left: "10%", size: 10, delay: "0.2s", duration: "5.8s" },
  { top: "29%", left: "87%", size: 11, delay: "1.3s", duration: "6.4s" },
  { top: "49%", left: "8%", size: 9, delay: "2.3s", duration: "6.0s" },
  { top: "61%", left: "91%", size: 10, delay: "0.7s", duration: "6.2s" },
  { top: "77%", left: "12%", size: 9, delay: "1.8s", duration: "5.9s" },
  { top: "85%", left: "83%", size: 11, delay: "2.7s", duration: "6.6s" },
];

// Tiny glowing stars (soft golden-peach in Day, luminous starlight in Night)
const GLOWING_STARS = [
  { top: "9%", left: "18%", size: 3.5, delay: "0.3s", duration: "3.6s" },
  { top: "13%", left: "42%", size: 3, delay: "1.1s", duration: "4.2s" },
  { top: "11%", left: "72%", size: 3.5, delay: "2.0s", duration: "3.9s" },
  { top: "19%", left: "81%", size: 4, delay: "0.6s", duration: "4.5s" },
  { top: "27%", left: "24%", size: 3, delay: "1.7s", duration: "3.8s" },
  { top: "36%", left: "76%", size: 3.5, delay: "2.4s", duration: "4.1s" },
  { top: "45%", left: "15%", size: 3, delay: "0.9s", duration: "4.0s" },
  { top: "53%", left: "88%", size: 3.5, delay: "1.5s", duration: "4.4s" },
  { top: "64%", left: "6%", size: 3, delay: "2.6s", duration: "3.7s" },
  { top: "73%", left: "79%", size: 3.5, delay: "0.5s", duration: "4.3s" },
  { top: "84%", left: "22%", size: 3, delay: "1.9s", duration: "3.8s" },
  { top: "89%", left: "64%", size: 3.5, delay: "1.2s", duration: "4.1s" },
];

export default function InteractiveBackdrop({ theme = "light" }) {
  const sparkleCanvasRef = useRef(null);
  const ambientFloatLayerRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Subtle pointer sparkle trail + gentle ambient parallax on desktop fine-pointer
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const canvas = sparkleCanvasRef.current;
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
    let parallaxTargetX = 0;
    let parallaxTargetY = 0;
    let parallaxCurrentX = 0;
    let parallaxCurrentY = 0;
    let rafId = 0;

    const drawFourPointSparkle = (x, y, radius, alpha, color) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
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

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.age += 1;
        p.x += p.vx + Math.sin(p.age * 0.08 + p.phase) * p.sway;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const scale = p.size * (0.5 + p.life * 0.5);
        drawFourPointSparkle(p.x, p.y, scale, p.life * 0.62, p.color);
      }

      parallaxCurrentX += (parallaxTargetX - parallaxCurrentX) * 0.06;
      parallaxCurrentY += (parallaxTargetY - parallaxCurrentY) * 0.06;

      if (ambientFloatLayerRef.current) {
        ambientFloatLayerRef.current.style.transform = `translate3d(${(parallaxCurrentX * 14).toFixed(2)}px, ${(parallaxCurrentY * 10).toFixed(2)}px, 0)`;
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

    const spawnTrail = (event) => {
      if (event.pointerType !== "mouse") return;
      parallaxTargetX = event.clientX / window.innerWidth - 0.5;
      parallaxTargetY = event.clientY / window.innerHeight - 0.5;

      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (dx * dx + dy * dy >= 210) {
        lastX = event.clientX;
        const isNightMode = themeRef.current === "night";
        const palette = isNightMode
          ? ["#fde68a", "#fbbf77", "#e0d7ff", "#bae6fd"]
          : ["#fef08a", "#fde68a", "#f3d078", "#e6ba5c"];

        particles.push({
          x: event.clientX + (Math.random() - 0.5) * 8,
          y: event.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.34 - Math.random() * 0.42,
          sway: 0.08,
          phase: Math.random() * Math.PI * 2,
          size: 3.0 + Math.random() * 2.3,
          life: 1,
          decay: 0.036,
          age: 0,
          color: palette[Math.floor(Math.random() * palette.length)],
        });

        if (particles.length > 16) {
          particles.shift();
        }
      }

      ensureLoop();
    };

    const handleLeave = () => {
      parallaxTargetX = 0;
      parallaxTargetY = 0;
      ensureLoop();
    };

    window.addEventListener("pointermove", spawnTrail, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("resize", resizeCanvas, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", spawnTrail);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  const isNight = theme === "night";

  return (
    <>
      {/* Full-Page Cozy Bedroom-Window Background Atmosphere (Seamless, NOT a card) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700 ${
          isNight
            ? "bg-linear-to-b from-[#0b1024] via-[#111530] to-[#161731]"
            : "bg-[#faf3e6]"
        }`}
      >
        {/* Seamless Cozy Wooden Window & Sheer Curtain Room Backdrop */}
        <img
          src={WINDOW_BACKDROP_PHOTO}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full scale-[1.03] object-cover object-[center_22%] brightness-[1.12] contrast-[0.94] saturate-[0.84] transition-all duration-1000 ease-in-out ${
            isNight ? "opacity-0" : "opacity-[0.22]"
          }`}
        />
        <img
          src={WINDOW_BACKDROP_PHOTO}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full scale-[1.03] object-cover object-[center_22%] brightness-[0.38] contrast-[1.16] saturate-[0.65] sepia-[0.2] hue-rotate-[188deg] transition-all duration-1000 ease-in-out ${
            isNight ? "opacity-[0.26]" : "opacity-0"
          }`}
        />

        {/* Soft Day Sunbeam Wash & Golden-Hour Flare / Night Deep Blue & Warm Ambient Light */}
        <img
          src={SUN_FLARE_PHOTO}
          alt=""
          referrerPolicy="no-referrer"
          className={`window-sun-shaft absolute -right-[8%] -top-[6%] h-[58%] w-[58%] object-cover brightness-[1.18] saturate-[0.62] mix-blend-multiply transition-opacity duration-1000 [mask-image:radial-gradient(circle_at_75%_25%,black_0%,transparent_72%)] ${
            isNight ? "opacity-0" : "opacity-[0.11]"
          }`}
        />

        {/* Soft readability veil keeping StayHunt cards & copy effortless to read */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            isNight ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle at 72% 16%, rgba(30, 58, 138, 0.24) 0%, rgba(13, 17, 36, 0.78) 54%, rgba(15, 19, 38, 0.9) 100%)",
          }}
        />
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            isNight ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "radial-gradient(circle at 68% 14%, rgba(255, 250, 224, 0.56) 0%, rgba(250, 242, 227, 0.8) 52%, rgba(247, 238, 219, 0.92) 100%)",
          }}
        />

        {/* Ambient Warm / Twilight Glow Washes */}
        <div
          className={`cozy-ambient-wash cozy-wash-top transition-opacity duration-700 ${
            isNight ? "opacity-75" : "opacity-100"
          }`}
        />
        <div
          className={`cozy-ambient-wash cozy-wash-mid transition-opacity duration-700 ${
            isNight ? "opacity-70" : "opacity-100"
          }`}
        />
        <div
          className={`cozy-ambient-wash cozy-wash-low transition-opacity duration-700 ${
            isNight ? "opacity-65" : "opacity-100"
          }`}
        />

        {/* Subtle Night Mode Moon & Ambient Lamp Glow in Upper/Lower Room Corners */}
        <div
          className={`absolute right-[7%] top-[7%] transition-all duration-1000 ${
            isNight ? "translate-y-0 opacity-90" : "-translate-y-4 opacity-0"
          }`}
        >
          <div
            className="h-24 w-24 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(254, 243, 199, 0.35), rgba(147, 197, 253, 0.14) 55%, transparent 75%)",
            }}
          />
          <svg
            viewBox="0 0 40 40"
            className="absolute left-1/2 top-1/2 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_12px_rgba(254,243,199,0.7)] sm:block"
          >
            <path
              d="M25.5 29.8C18.6 29.8 13 24.2 13 17.3C13 13.5 14.7 10.1 17.4 7.8C11.4 8.9 6.9 14.1 6.9 20.4C6.9 27.4 12.6 33.1 19.6 33.1C24.2 33.1 28.3 30.6 30.5 26.9C29 28.7 27.3 29.8 25.5 29.8Z"
              fill="#fef3c7"
            />
          </svg>
        </div>

        {/* Tiny Glowing Stars & Sparkles Layer (with gentle mouse parallax) */}
        <div ref={ambientFloatLayerRef} className="absolute inset-0 will-change-transform">
          {/* Tiny glowing stars gently bobbing & twinkling */}
          {GLOWING_STARS.map((star, idx) => (
            <span
              key={`page-star-${idx}`}
              className="cozy-star-bob absolute rounded-full transition-colors duration-700"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
                animationDuration: star.duration,
                background: isNight
                  ? "radial-gradient(circle, #fffbeb 0%, #fde68a 60%, transparent 100%)"
                  : "radial-gradient(circle, #fffef5 0%, #fef08a 58%, #f3d078 100%)",
                boxShadow: isNight
                  ? "0 0 8px 1.5px rgba(253, 230, 138, 0.55)"
                  : "0 0 8px 1.5px rgba(243, 208, 120, 0.48)",
              }}
            />
          ))}

          {/* Four-point dreamy sparkles */}
          {AMBIENT_SPARKLES.map((sparkle, index) => (
            <span
              key={`page-sparkle-${index}`}
              className="cozy-star-bob hidden sm:block absolute"
              style={{
                top: sparkle.top,
                left: sparkle.left,
                width: `${sparkle.size}px`,
                height: `${sparkle.size}px`,
                animationDelay: sparkle.delay,
                animationDuration: sparkle.duration,
                color: isNight ? "#fde68a" : "#e6ba5c",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-full w-full fill-current opacity-65 drop-shadow-[0_0_6px_currentColor]"
              >
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
              </svg>
            </span>
          ))}
        </div>
      </div>

      {/* Subtle Pointer Sparkle Trail (desktop fine pointer only) */}
      <canvas
        ref={sparkleCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[190] hidden md:block"
      />
    </>
  );
}
