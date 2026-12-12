import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const SPARKLING_LIGHTS = [
  { top: "12%", left: "10%", size: 10, delay: "0s", duration: "3.2s" },
  { top: "18%", left: "26%", size: 7, delay: "0.9s", duration: "4.1s" },
  { top: "14%", left: "74%", size: 9, delay: "0.4s", duration: "3.6s" },
  { top: "24%", left: "86%", size: 11, delay: "1.3s", duration: "4.4s" },
  { top: "36%", left: "14%", size: 8, delay: "1.8s", duration: "3.8s" },
  { top: "42%", left: "82%", size: 7, delay: "0.6s", duration: "4.0s" },
  { top: "58%", left: "9%", size: 10, delay: "1.1s", duration: "3.5s" },
  { top: "64%", left: "89%", size: 9, delay: "2.1s", duration: "4.3s" },
  { top: "74%", left: "22%", size: 8, delay: "0.3s", duration: "3.9s" },
  { top: "72%", left: "72%", size: 10, delay: "1.5s", duration: "3.7s" },
  { top: "28%", left: "48%", size: 6, delay: "2.4s", duration: "4.2s" },
  { top: "80%", left: "50%", size: 7, delay: "0.8s", duration: "3.4s" },
];

const FLOATING_ORBS = [
  { top: "16%", left: "18%", size: 72, delay: "0s", duration: "7.5s" },
  { top: "22%", left: "76%", size: 96, delay: "1.4s", duration: "8.8s" },
  { top: "62%", left: "15%", size: 88, delay: "2.1s", duration: "8.2s" },
  { top: "58%", left: "78%", size: 80, delay: "0.7s", duration: "7.8s" },
];

export default function WelcomeIntro({ theme, onToggleTheme, onExplore }) {
  const isNight = theme === "night";

  return (
    <section
      aria-label="Welcome to StayHunt"
      className={`welcome-intro-screen relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden transition-colors duration-500 ${
        isNight
          ? "bg-linear-to-b from-[#0d1124] via-[#1b1938] to-[#2c1f3d] text-[#faf3eb]"
          : "bg-linear-to-br from-[#fff5eb] via-[#ffe8d4] to-[#fff7ef] text-stone-900"
      }`}
    >
      {/* Sparkling Lights & Warm Glow Layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Soft warm ambient orbs */}
        {FLOATING_ORBS.map((orb, idx) => (
          <span
            key={`welcome-orb-${idx}`}
            className="welcome-light-orb absolute rounded-full blur-2xl"
            style={{
              top: orb.top,
              left: orb.left,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              animationDelay: orb.delay,
              animationDuration: orb.duration,
              background: isNight
                ? "radial-gradient(circle, rgba(251, 191, 119, 0.24), rgba(167, 139, 250, 0.08) 70%, transparent)"
                : "radial-gradient(circle, rgba(251, 146, 60, 0.28), rgba(253, 186, 116, 0.1) 70%, transparent)",
            }}
          />
        ))}

        {/* Twinkling four-point sparkling lights */}
        {SPARKLING_LIGHTS.map((light, idx) => (
          <span
            key={`welcome-sparkle-${idx}`}
            className="welcome-sparkle-star absolute"
            style={{
              top: light.top,
              left: light.left,
              width: `${light.size}px`,
              height: `${light.size}px`,
              animationDelay: light.delay,
              animationDuration: light.duration,
              color: isNight ? "#fde68a" : "#ea580c",
            }}
          >
            <svg viewBox="0 0 24 24" className="h-full w-full fill-current drop-shadow-[0_0_8px_currentColor]">
              <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z" />
            </svg>
          </span>
        ))}

        {/* Bottom Dhauladhar mountain silhouette */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 h-28 w-full sm:h-36 md:h-44"
          viewBox="0 0 1440 190"
          preserveAspectRatio="none"
        >
          <path
            d="M0 132 L145 48 L235 96 L360 16 L498 112 L625 46 L768 128 L912 30 L1060 112 L1194 42 L1328 106 L1440 58 L1440 190 L0 190Z"
            fill={isNight ? "#262348" : "#f3c5a8"}
            opacity={isNight ? "0.85" : "0.68"}
          />
          <path
            d="M312 42 L360 16 L406 49 L380 42 L360 27 L340 48Z M862 56 L912 30 L962 63 L932 52 L912 41 L892 59Z M1156 60 L1194 42 L1230 67 L1206 59 L1194 50 L1180 65Z"
            fill={isNight ? "#5a4d7d" : "#fffaf5"}
            opacity="0.88"
          />
          <path
            d="M0 152 Q240 112 460 148 T900 146 T1440 138 L1440 190 L0 190Z"
            fill={isNight ? "#151732" : "#fffaf5"}
            opacity="0.72"
          />
        </svg>
      </div>

      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <div className="inline-flex items-center text-xl font-extrabold tracking-tight sm:text-2xl">
          Stay<span className="text-orange-700 dark:text-[#fbbf77]">Hunt</span>
          <Sparkles size={14} className="ml-1 text-orange-500 dark:text-[#fbbf77]" />
        </div>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </header>

      {/* Centered Welcome Presentation */}
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 pb-16 pt-4 text-center sm:pb-24">
        {/* Glowing Sparkle Crest */}
        <div className="welcome-enter relative mb-7 flex items-center justify-center">
          <span
            aria-hidden="true"
            className={`welcome-glow-ring absolute h-28 w-28 rounded-full blur-md sm:h-32 sm:w-32 ${
              isNight ? "bg-[#fbbf77]/25" : "bg-orange-400/30"
            }`}
          />
          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-3xl border shadow-xl sm:h-24 sm:w-24 ${
              isNight
                ? "border-[#4c427a] bg-linear-to-br from-[#23264a] to-[#171a33] text-[#fde68a] shadow-[0_14px_40px_rgba(251,191,119,0.22)]"
                : "border-orange-200/90 bg-linear-to-br from-white to-[#fff1e3] text-orange-600 shadow-[0_14px_40px_rgba(194,65,12,0.16)]"
            }`}
          >
            <Sparkles size={36} className="sm:h-10 sm:w-10" />
          </div>
        </div>

        <p className="welcome-enter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-orange-700 sm:text-sm dark:text-[#fbbf77]">
          <MapPin size={14} /> Palampur · Himachal Pradesh
        </p>

        <h1 className="welcome-enter-2 mt-4 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
          Welcome to{" "}
          <span className="text-orange-700 dark:text-[#fbbf77]">StayHunt</span>
        </h1>

        <p className="welcome-enter-3 mt-4 max-w-lg text-base leading-7 text-stone-600 sm:mt-5 sm:text-lg dark:text-[#cfc7de]">
          Find comfortable, student-friendly PGs and rooms near your college that
          truly feel like home.
        </p>

        <div className="welcome-enter-3 mt-8 flex flex-col items-center gap-3 sm:mt-10">
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-orange-700 px-8 py-4 text-base font-bold text-white shadow-[0_14px_34px_rgba(194,65,12,0.3)] transition hover:-translate-y-0.5 hover:bg-orange-800 active:scale-[0.985] sm:px-10 sm:text-lg dark:bg-[#d9622b] dark:shadow-[0_12px_34px_rgba(245,158,11,0.32)] dark:hover:bg-[#ea743d]"
          >
            <Sparkles size={19} />
            Explore Stays
            <ArrowRight size={19} />
          </button>
          <p className="text-xs font-medium text-stone-500 dark:text-[#a69ec0]">
            Your stay. Your comfort. Your choice.
          </p>
        </div>
      </div>

      <div className="relative z-10 h-6 sm:h-8" aria-hidden="true" />
    </section>
  );
}
