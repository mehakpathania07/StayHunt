import { useState } from "react";
import { ArrowLeft, Mail, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { CONTACT_EMAIL } from "../data/legalPolicies";
import ManualVerificationFields from "./ManualVerificationFields";

export default function AuthScreen({
  onBackToWelcome,
  authMode,
  setAuthMode,
  signupRole,
  setSignupRole,
  providerVerificationForm,
  setProviderVerificationForm,
  authError,
  setAuthError,
  authMessage,
  setAuthMessage,
  authLoading,
  onSubmit,
  hasFirebase,
  firebaseError,
  acceptedTerms,
  setAcceptedTerms,
  acceptedPrivacy,
  setAcceptedPrivacy,
  onOpenLegal,
}) {
  const [emailInput, setEmailInput] = useState("");
  const isSignup = authMode === "signup";
  const isProviderSignup = isSignup && signupRole === "provider";
  const legalAccepted = acceptedTerms && acceptedPrivacy;
  const submitDisabled = authLoading || (isSignup && !legalAccepted);

  function switchMode(nextMode) {
    setAuthMode(nextMode);
    setAuthError("");
    setAuthMessage("");
    setAcceptedTerms(false);
    setAcceptedPrivacy(false);
  }

  return (
    <div className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip">
      {/* Separate Auth Top Bar */}
      <header className="relative z-10 border-b border-[#e8dac8]/85 bg-[#fffdf9]/88 backdrop-blur-md transition-colors duration-300 dark:border-[#463025] dark:bg-[#231711]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-3.5 pl-4 pr-14 sm:py-4 sm:pl-6 sm:pr-16">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToWelcome}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dcc7ae] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f6ede0] sm:text-sm dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
            >
              <ArrowLeft size={15} />
              Welcome
            </button>
            <span className="inline-flex items-center text-xl font-extrabold tracking-tight text-[#221610] sm:text-2xl dark:text-[#faf3e8]">
              Stay<span className="text-[#9e531a] dark:text-[#e6c88a]">Hunt</span>
              <Sparkles size={13} className="ml-1 text-[#b86b43] dark:text-[#e6c88a]" />
            </span>
          </div>
        </div>
      </header>

      {/* Main Standalone Login / Signup Layout */}
      <main
        className={`relative z-10 mx-auto flex w-full flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12 ${
          isProviderSignup ? "max-w-6xl" : "max-w-5xl"
        }`}
      >
        <div
          className={`grid w-full items-start gap-8 lg:gap-12 ${
            isProviderSignup ? "lg:grid-cols-[0.78fr_1.22fr]" : "lg:grid-cols-[1fr_1.05fr] lg:items-center"
          }`}
        >
          {/* Left Side Context */}
          <div className={`text-center lg:text-left ${isProviderSignup ? "lg:sticky lg:top-24" : ""}`}>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#9e531a] sm:text-sm dark:text-[#e6c88a]">
              <MapPin size={14} /> Palampur Student Stays
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#221610] sm:text-4xl dark:text-[#faf3e8]">
              {isProviderSignup ? (
                <>
                  List your property with{" "}
                  <span className="text-[#9e531a] dark:text-[#e6c88a]">manual verification.</span>
                </>
              ) : (
                <>
                  Sign in to explore stays that feel like{" "}
                  <span className="text-[#9e531a] dark:text-[#e6c88a]">home.</span>
                </>
              )}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#5a3e2e] sm:text-base sm:leading-7 lg:mx-0 dark:text-[#decbb8]">
              {isProviderSignup
                ? "No document uploads required. Share your basic contact and property details, verify your email, and our team will manually reach out to verify your listing."
                : "Log in or create your student or accommodation provider account to browse rooms and PGs, save your wishlist, and book property visits."}
            </p>

            <div className="mt-6 hidden space-y-3 text-sm text-[#5a3e2e] lg:block dark:text-[#decbb8]">
              <p className="flex items-center gap-2.5">
                <ShieldCheck size={17} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                {isProviderSignup
                  ? "New provider applications start as Pending Verification"
                  : "Compare rent, furnishing, and facilities near Palampur colleges"}
              </p>
              <p className="flex items-center gap-2.5">
                <Sparkles size={17} className="shrink-0 text-[#b86b43] dark:text-[#e6c88a]" />
                {isProviderSignup
                  ? "Verified badge is granted only after manual admin confirmation"
                  : "Save favourites to your personal wishlist & track visit requests"}
              </p>
            </div>
          </div>

          {/* Right Side Auth Card */}
          <section
            aria-label="Login or sign up"
            className={`mx-auto w-full rounded-3xl border border-[#e8dac8] bg-[#fffdf9]/95 p-6 shadow-[0_24px_70px_rgba(34,22,16,0.12)] backdrop-blur-md transition-colors sm:p-8 dark:border-[#4a3327] dark:bg-[#2a1c15]/95 dark:text-[#faf3e8] dark:shadow-[0_24px_70px_rgba(14,8,5,0.55)] ${
              isProviderSignup ? "max-w-2xl" : "max-w-md"
            }`}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
                StayHunt Account
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#221610] dark:text-[#faf3e8]">
                {isProviderSignup
                  ? "Provider Registration"
                  : isSignup
                    ? "Create your account"
                    : "Welcome back"}
              </h2>
              <p className="mt-1.5 text-sm text-[#6e5242] dark:text-[#b89f8b]">
                {isProviderSignup
                  ? "Complete your account and manual verification details below. Email verification is required."
                  : isSignup
                    ? "Sign up as a student or accommodation provider. Email verification is required."
                    : "Log in to continue to Explore Stays."}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 rounded-xl bg-[#f4ebdf] p-1 text-sm font-semibold dark:bg-[#1e130e]">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-lg px-2 py-2 transition-colors ${
                  !isSignup
                    ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3a271d] dark:text-[#f0d9a8]"
                    : "text-[#5a3e2e] dark:text-[#decbb8]"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded-lg px-2 py-2 transition-colors ${
                  isSignup
                    ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3a271d] dark:text-[#f0d9a8]"
                    : "text-[#5a3e2e] dark:text-[#decbb8]"
                }`}
              >
                Sign up
              </button>
            </div>

            {!hasFirebase && (
              <p className="mt-4 rounded-xl bg-[#faf0dc] p-3 text-sm text-[#7f3f10] dark:bg-[#3a271d] dark:text-[#f0d9a8]">
                {firebaseError || "Firebase is not configured yet. Add your Firebase keys to enable login."}
              </p>
            )}
            {authError && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-rose-950/60 dark:text-rose-200">
                {authError}
              </p>
            )}
            {authMessage && (
              <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200">
                {authMessage}
              </p>
            )}

            <form className="mt-5 space-y-4" onSubmit={onSubmit}>
              <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">
                Email address
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(event) => setEmailInput(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3.5 py-3 font-normal text-[#221610] outline-none transition-colors focus:border-[#9e531a] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8] dark:focus:border-[#e6c88a]"
                />
              </label>

              {isSignup && (
                <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">
                  I want to join as
                  <select
                    name="accountRole"
                    value={signupRole}
                    onChange={(event) => setSignupRole(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3.5 py-3 font-normal text-[#221610] outline-none transition-colors focus:border-[#9e531a] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8] dark:focus:border-[#e6c88a]"
                  >
                    <option value="student">Student – Find accommodation</option>
                    <option value="provider">Accommodation provider – List my property</option>
                  </select>
                </label>
              )}

              <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">
                Password
                <input
                  required
                  name="password"
                  type="password"
                  minLength={6}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder="At least 6 characters"
                  className="mt-1.5 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3.5 py-3 font-normal text-[#221610] outline-none transition-colors focus:border-[#9e531a] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8] dark:focus:border-[#e6c88a]"
                />
              </label>

              {isProviderSignup && (
                <div className="rounded-2xl border border-[#e6d5bf] bg-[#fcf8f2] p-4 dark:border-[#4e372b] dark:bg-[#221712]">
                  <div className="mb-3.5">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
                      Manual Provider Verification
                    </p>
                    <p className="mt-0.5 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                      Provide your contact and property details for manual review.
                    </p>
                  </div>
                  <ManualVerificationFields
                    values={providerVerificationForm}
                    onChange={setProviderVerificationForm}
                    emailValue={emailInput}
                    disabled={authLoading}
                    idPrefix="signup-pv"
                    showHeader={true}
                  />
                </div>
              )}

              {isSignup && (
                <div className="space-y-2.5 rounded-2xl border border-[#e8dac8] bg-[#faf4ea] p-3.5 text-xs leading-5 text-[#4a3124] sm:text-[13px] dark:border-[#4e372b] dark:bg-[#211611] dark:text-[#e2d1be]">
                  <div className="flex items-start gap-2.5">
                    <input
                      id="signup-accept-terms"
                      name="acceptTerms"
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => setAcceptedTerms(event.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9e531a] dark:accent-[#e6c88a]"
                      style={{ minHeight: "16px", width: "16px" }}
                    />
                    <label
                      htmlFor="signup-accept-terms"
                      className="cursor-pointer select-none leading-5"
                    >
                      I have read and agree to the{" "}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          onOpenLegal("terms");
                        }}
                        className="compact-dot inline font-bold text-[#9e531a] underline decoration-[#b86b43]/60 underline-offset-2 transition hover:text-[#7a3c12] dark:text-[#e6c88a] dark:hover:text-[#f6e4b8]"
                        style={{ minHeight: "auto" }}
                      >
                        Terms &amp; Conditions
                      </button>
                      .
                    </label>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <input
                      id="signup-accept-privacy"
                      name="acceptPrivacy"
                      type="checkbox"
                      checked={acceptedPrivacy}
                      onChange={(event) => setAcceptedPrivacy(event.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9e531a] dark:accent-[#e6c88a]"
                      style={{ minHeight: "16px", width: "16px" }}
                    />
                    <label
                      htmlFor="signup-accept-privacy"
                      className="cursor-pointer select-none leading-5"
                    >
                      I have read and agree to the{" "}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          onOpenLegal("privacy");
                        }}
                        className="compact-dot inline font-bold text-[#9e531a] underline decoration-[#b86b43]/60 underline-offset-2 transition hover:text-[#7a3c12] dark:text-[#e6c88a] dark:hover:text-[#f6e4b8]"
                        style={{ minHeight: "auto" }}
                      >
                        Privacy Policy
                      </button>
                      .
                    </label>
                  </div>

                  {!legalAccepted && (
                    <p className="pt-0.5 text-[11px] font-medium text-[#7f3f10] dark:text-[#e6c88a]/90">
                      Please accept both policies to enable account creation.
                    </p>
                  )}
                </div>
              )}

              <button
                disabled={submitDisabled}
                type="submit"
                className="w-full rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-4 py-3.5 font-semibold text-[#faf5ed] shadow-sm transition hover:-translate-y-0.5 hover:from-[#844212] hover:to-[#9e531a] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 dark:from-[#b86b43] dark:to-[#9e531a] dark:hover:from-[#c67a4b] dark:hover:to-[#b45e20] dark:shadow-[0_6px_22px_rgba(230,200,138,0.2)]"
              >
                {authLoading ? "Please wait..." : isSignup ? "Create account" : "Login"}
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-4 py-4 text-center text-xs text-[#6e5242] dark:text-[#b89f8b]">
        <span>Made for students, with care · Palampur, Himachal Pradesh</span>
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <button
          type="button"
          onClick={() => onOpenLegal("terms")}
          className="compact-dot underline decoration-[#b86b43]/40 underline-offset-2 transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
          style={{ minHeight: "auto" }}
        >
          Terms &amp; Conditions
        </button>
        <button
          type="button"
          onClick={() => onOpenLegal("privacy")}
          className="compact-dot underline decoration-[#b86b43]/40 underline-offset-2 transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
          style={{ minHeight: "auto" }}
        >
          Privacy Policy
        </button>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-flex items-center gap-1 transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
        >
          <Mail size={12} />
          {CONTACT_EMAIL}
        </a>
      </footer>
    </div>
  );
}
