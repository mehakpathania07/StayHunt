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
      className={`theme-toggle group relative inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-2.5 text-xs font-bold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e531a] dark:focus-visible:outline-[#e6c88a] sm:px-3 ${
        isNight
          ? "border-[#573d2f] bg-[#2c1d16] text-[#f0d9a8] shadow-[0_4px_16px_rgba(230,200,138,0.16)] hover:border-[#c67a4b]/70 hover:bg-[#38261d]"
          : "border-[#dfccb5] bg-[#faf3e8] text-[#4a3124] shadow-xs hover:border-[#c67a4b] hover:bg-[#f4e8d6]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-300 ${
          isNight ? "bg-[#462f23]" : "bg-[#e5d2ba]"
        }`}
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform duration-300 ${
            isNight
              ? "translate-x-5 bg-linear-to-br from-[#e6c88a] to-[#b86b43] text-[#221610]"
              : "translate-x-0 bg-[#fffdf9] text-[#9e531a]"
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
