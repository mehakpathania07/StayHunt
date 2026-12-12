import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ theme, onToggle }) {
  const isNight = theme === "night";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isNight ? "Switch to Light Mode" : "Switch to Night Mode"}
      aria-pressed={isNight}
      title={isNight ? "Switch to Light Mode" : "Switch to Night Mode"}
      className={`theme-toggle group relative inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-2.5 text-xs font-bold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 sm:px-3 ${
        isNight
          ? "border-[#463b72] bg-[#1e2140] text-[#fde68a] shadow-[0_4px_16px_rgba(251,191,119,0.2)] hover:border-[#fbbf77]/60 hover:bg-[#272a52]"
          : "border-orange-200 bg-[#fff5eb] text-orange-800 shadow-xs hover:border-orange-300 hover:bg-orange-100/80"
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-300 ${
          isNight ? "bg-[#2e2c58]" : "bg-orange-200/80"
        }`}
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform duration-300 ${
            isNight
              ? "translate-x-5 bg-linear-to-br from-[#fbbf77] to-[#d9622b] text-[#17122b]"
              : "translate-x-0 bg-white text-orange-600"
          }`}
        >
          {isNight ? (
            <Moon size={12} className="theme-icon-spin" />
          ) : (
            <Sun size={12} className="theme-icon-spin" />
          )}
        </span>
      </span>
      <span className="hidden whitespace-nowrap lg:inline">
        {isNight ? "Night" : "Light"}
      </span>
    </button>
  );
}
