import { useEffect, useRef } from "react";

const AMBIENT_SPARKLES = [
  { top: "16%", left: "9%", size: 5, delay: "0s", duration: "5.2s" },
  { top: "28%", left: "86%", size: 4, delay: "1.1s", duration: "6.4s" },
  { top: "46%", left: "14%", size: 4, delay: "2.3s", duration: "5.8s" },
  { top: "58%", left: "91%", size: 5, delay: "0.7s", duration: "6.1s" },
  { top: "74%", left: "7%", size: 4, delay: "1.8s", duration: "5.6s" },
  { top: "82%", left: "82%", size: 5, delay: "2.9s", duration: "6.5s" },
];

const NIGHT_STARS = [
  { top: "8%", left: "12%", size: 2.5, delay: "0.2s", duration: "3.4s" },
  { top: "11%", left: "34%", size: 3.5, delay: "1.1s", duration: "4.2s" },
  { top: "7%", left: "58%", size: 2.5, delay: "2.0s", duration: "3.8s" },
  { top: "14%", left: "79%", size: 3.5, delay: "0.6s", duration: "4.5s" },
  { top: "21%", left: "92%", size: 2.5, delay: "1.7s", duration: "3.6s" },
  { top: "24%", left: "22%", size: 3, delay: "2.4s", duration: "4.1s" },
  { top: "30%", left: "66%", size: 2.5, delay: "0.9s", duration: "3.9s" },
  { top: "37%", left: "6%", size: 3, delay: "1.5s", duration: "4.4s" },
  { top: "41%", left: "47%", size: 2.5, delay: "2.8s", duration: "3.7s" },
  { top: "48%", left: "85%", size: 3.5, delay: "0.4s", duration: "4.6s" },
  { top: "56%", left: "18%", size: 2.5, delay: "1.9s", duration: "3.5s" },
  { top: "63%", left: "73%", size: 3, delay: "2.5s", duration: "4.3s" },
  { top: "71%", left: "39%", size: 2.5, delay: "0.7s", duration: "3.9s" },
  { top: "77%", left: "90%", size: 3, delay: "1.3s", duration: "4.1s" },
  { top: "84%", left: "11%", size: 3.5, delay: "2.2s", duration: "4.5s" },
  { top: "88%", left: "56%", size: 2.5, delay: "0.5s", duration: "3.8s" },
];

export default function InteractiveBackdrop({ theme = "light" }) {
  const sparkleCanvasRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Subtle lightweight pointer sparkle trail on fine-pointer desktop (no circular cursor ring)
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
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const scale = p.size * (0.45 + p.life * 0.55);
        drawFourPointSparkle(p.x, p.y, scale, p.life * 0.58, p.color);
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const spawnSparkle = (event) => {
      if (event.pointerType !== "mouse") return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (dx * dx + dy * dy < 220) return;

      lastX = event.clientX;
      lastY = event.clientY;

      const palette =
        themeRef.current === "night"
          ? ["#fde68a", "#fbbf77", "#f59e6b", "#ddd6fe"]
          : ["#ea580c", "#fb923c", "#fdba74", "#fed7aa"];

      particles.push({
        x: event.clientX + (Math.random() - 0.5) * 6,
        y: event.clientY + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.32 - Math.random() * 0.38,
        size: 2.8 + Math.random() * 2.4,
        life: 1,
        color: palette[Math.floor(Math.random() * palette.length)],
      });

      if (particles.length > 14) {
        particles.shift();
      }

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", spawnSparkle, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", spawnSparkle);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  const isNight = theme === "night";

  return (
    <>
      {/* Cozy Day / Magical Twilight Ambient Layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500 ${
          isNight
            ? "bg-linear-to-b from-[#0d1124] via-[#151732] to-[#1a1834]"
            : "bg-[#fffaf5]"
        }`}
      >
        <div
          className={`cozy-ambient-wash cozy-wash-top transition-opacity duration-500 ${
            isNight ? "opacity-65" : "opacity-100"
          }`}
        />
        <div
          className={`cozy-ambient-wash cozy-wash-mid transition-opacity duration-500 ${
            isNight ? "opacity-65" : "opacity-100"
          }`}
        />
        <div
          className={`cozy-ambient-wash cozy-wash-low transition-opacity duration-500 ${
            isNight ? "opacity-55" : "opacity-100"
          }`}
        />

        {/* Light mode subtle floating warm sparkles */}
        {!isNight &&
          AMBIENT_SPARKLES.map((sparkle, index) => (
            <span
              key={`day-sparkle-${index}`}
              className="cozy-float-sparkle hidden sm:block"
              style={{
                top: sparkle.top,
                left: sparkle.left,
                width: `${sparkle.size}px`,
                height: `${sparkle.size}px`,
                animationDelay: sparkle.delay,
                animationDuration: sparkle.duration,
              }}
            />
          ))}

        {/* Night mode gentle twinkling stars */}
        {isNight &&
          NIGHT_STARS.map((star, index) => (
            <span
              key={`night-star-${index}`}
              className="night-twinkle-star"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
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
