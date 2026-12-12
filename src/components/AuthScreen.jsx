import { ArrowLeft, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function AuthScreen({
  theme,
  onToggleTheme,
  onBackToWelcome,
  authMode,
  setAuthMode,
  signupRole,
  setSignupRole,
  authError,
  setAuthError,
  authMessage,
  setAuthMessage,
  authLoading,
  onSubmit,
  hasFirebase,
}) {
  return (
    <div className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip">
      {/* Separate Auth Top Bar */}
      <header className="relative z-10 border-b border-orange-100/80 bg-white/85 backdrop-blur-md transition-colors duration-300 dark:border-[#2e294e] dark:bg-[#141830]/88">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToWelcome}
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-orange-800 transition hover:bg-orange-50 sm:text-sm dark:border-[#3e3766] dark:bg-[#191d36] dark:text-[#f6d9b8] dark:hover:bg-[#23264a]"
            >
              <ArrowLeft size={15} />
              Welcome
            </button>
            <span className="inline-flex items-center text-xl font-extrabold tracking-tight text-stone-800 sm:text-2xl dark:text-[#faf3eb]">
              Stay<span className="text-orange-700 dark:text-[#fbbf77]">Hunt</span>
              <Sparkles size={13} className="ml-1 text-orange-500 dark:text-[#fbbf77]" />
            </span>
          </div>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>

      {/* Main Standalone Login / Signup Layout */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          {/* Left Side Context */}
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-orange-700 sm:text-sm dark:text-[#fbbf77]">
              <MapPin size={14} /> Palampur Student Stays
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-4xl dark:text-[#faf3eb]">
              Sign in to explore stays that feel like{" "}
              <span className="text-orange-700 dark:text-[#fbbf77]">home.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-stone-600 sm:text-base sm:leading-7 lg:mx-0 dark:text-[#cfc7de]">
              Log in or create your student or accommodation provider account to
              browse rooms and PGs, save your wishlist, and book property visits.
            </p>

            <div className="mt-6 hidden space-y-3 text-sm text-stone-600 lg:block dark:text-[#cfc7de]">
              <p className="flex items-center gap-2.5">
                <ShieldCheck size={17} className="shrink-0 text-orange-700 dark:text-[#fbbf77]" />
                Compare rent, furnishing, and facilities near Palampur colleges
              </p>
              <p className="flex items-center gap-2.5">
                <Sparkles size={17} className="shrink-0 text-orange-700 dark:text-[#fbbf77]" />
                Save favourites to your personal wishlist &amp; track visit requests
              </p>
            </div>
          </div>

          {/* Right Side Auth Card */}
          <section
            aria-label="Login or sign up"
            className="mx-auto w-full max-w-md rounded-3xl border border-orange-100 bg-white/95 p-6 shadow-[0_24px_70px_rgba(120,65,40,0.12)] backdrop-blur-md transition-colors sm:p-8 dark:border-[#342e57] dark:bg-[#191d36]/95 dark:text-[#faf3eb] dark:shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-700 dark:text-[#fbbf77]">
                StayHunt Account
              </p>
              <h2 className="mt-1 text-2xl font-extrabold">
                {authMode === "signup" ? "Create your account" : "Welcome back"}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-[#a69ec0]">
                {authMode === "signup"
                  ? "Sign up as a student or accommodation provider."
                  : "Log in to continue to Explore Stays."}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 rounded-xl bg-orange-50 p-1 text-sm font-semibold dark:bg-[#13172e]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                  setAuthMessage("");
                }}
                className={`rounded-lg px-2 py-2 transition-colors ${
                  authMode === "login"
                    ? "bg-white text-orange-800 shadow-sm dark:bg-[#2a2e56] dark:text-[#fbbf77]"
                    : "text-stone-600 dark:text-[#cfc7de]"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                  setAuthMessage("");
                }}
                className={`rounded-lg px-2 py-2 transition-colors ${
                  authMode === "signup"
                    ? "bg-white text-orange-800 shadow-sm dark:bg-[#2a2e56] dark:text-[#fbbf77]"
                    : "text-stone-600 dark:text-[#cfc7de]"
                }`}
              >
                Sign up
              </button>
            </div>

            {!hasFirebase && (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                Firebase is not configured yet. Add your Firebase keys to enable login.
              </p>
            )}
            {authError && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-rose-950/60 dark:text-rose-200">
                {authError}
              </p>
            )}
            {authMessage && (
              <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200">
                {authMessage}
              </p>
            )}

            <form className="mt-5 space-y-4" onSubmit={onSubmit}>
              <label className="block text-sm font-semibold">
                Email address
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-orange-100 bg-white px-3.5 py-3 font-normal outline-none transition-colors focus:border-orange-600 dark:border-[#3a3361] dark:bg-[#13172e] dark:text-[#faf3eb] dark:focus:border-[#fbbf77]"
                />
              </label>

              {authMode === "signup" && (
                <label className="block text-sm font-semibold">
                  I want to join as
                  <select
                    name="accountRole"
                    value={signupRole}
                    onChange={(event) => setSignupRole(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-orange-100 bg-white px-3.5 py-3 font-normal outline-none transition-colors focus:border-orange-600 dark:border-[#3a3361] dark:bg-[#13172e] dark:text-[#faf3eb] dark:focus:border-[#fbbf77]"
                  >
                    <option value="student">Student – Find accommodation</option>
                    <option value="provider">Accommodation provider – List my property</option>
                  </select>
                </label>
              )}

              <label className="block text-sm font-semibold">
                Password
                <input
                  required
                  name="password"
                  type="password"
                  minLength={6}
                  autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                  placeholder="At least 6 characters"
                  className="mt-1.5 w-full rounded-xl border border-orange-100 bg-white px-3.5 py-3 font-normal outline-none transition-colors focus:border-orange-600 dark:border-[#3a3361] dark:bg-[#13172e] dark:text-[#faf3eb] dark:focus:border-[#fbbf77]"
                />
              </label>

              <button
                disabled={authLoading}
                type="submit"
                className="w-full rounded-xl bg-orange-700 px-4 py-3.5 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-800 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#d9622b] dark:hover:bg-[#ea743d] dark:shadow-[0_6px_22px_rgba(245,158,11,0.25)]"
              >
                {authLoading ? "Please wait..." : authMode === "signup" ? "Create account" : "Login"}
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="relative z-10 py-4 text-center text-xs text-stone-500 dark:text-[#a69ec0]">
        Made for students, with care · Palampur, Himachal Pradesh
      </footer>
    </div>
  );
}
