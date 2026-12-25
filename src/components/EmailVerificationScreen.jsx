import {
  CheckCircle2,
  LogOut,
  MailCheck,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { CONTACT_EMAIL } from "../data/legalPolicies";

export default function EmailVerificationScreen({
  userEmail,
  onResend,
  onRefresh,
  onSignOut,
  onOpenLegal,
  resending,
  refreshing,
  cooldownSeconds,
  statusMessage,
  errorMessage,
  actionSuccessMessage,
}) {
  const canResend = cooldownSeconds <= 0 && !resending;

  return (
    <div className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip">
      <header className="relative z-10 border-b border-[#e8dac8]/85 bg-[#fffdf9]/88 backdrop-blur-md transition-colors duration-300 dark:border-[#463025] dark:bg-[#231711]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-3.5 pl-4 pr-14 sm:py-4 sm:pl-6 sm:pr-16">
          <span className="inline-flex items-center text-xl font-extrabold tracking-tight text-[#221610] sm:text-2xl dark:text-[#faf3e8]">
            Stay<span className="text-[#9e531a] dark:text-[#e6c88a]">Hunt</span>
            <Sparkles size={13} className="ml-1 text-[#b86b43] dark:text-[#e6c88a]" />
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dcc7ae] bg-[#fffdf9] px-3 py-2 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f6ede0] sm:text-sm dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
          >
            <LogOut size={14} />
            <span>Back to Login</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <section
          aria-label="Email verification required"
          className="w-full rounded-3xl border border-[#e8dac8] bg-[#fffdf9]/95 p-6 text-center shadow-[0_24px_70px_rgba(34,22,16,0.12)] backdrop-blur-md sm:p-10 dark:border-[#4a3327] dark:bg-[#2a1c15]/95 dark:text-[#faf3e8] dark:shadow-[0_24px_70px_rgba(14,8,5,0.55)]"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#e6d1b6] bg-[#faf0e1] text-[#9e531a] shadow-inner dark:border-[#5c4030] dark:bg-[#3b271d] dark:text-[#e6c88a]">
            <MailCheck size={30} />
          </div>

          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#9e531a] dark:text-[#e6c88a]">
            Verify Your Email
          </p>
          <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-[#221610] sm:text-3xl dark:text-[#faf3e8]">
            Check your inbox! We&apos;ve sent you a verification link.
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#5a3e2e] sm:text-base dark:text-[#decbb8]">
            Before you can access StayHunt, your wishlist, visit requests, or
            dashboards, please confirm your email address:
          </p>

          <p className="mx-auto mt-3 inline-block max-w-full break-all rounded-xl border border-[#e8dac8] bg-[#faf4ea] px-4 py-2 text-sm font-bold text-[#221610] dark:border-[#573d2f] dark:bg-[#1f140f] dark:text-[#f0d9a8]">
            {userEmail || "your registered email"}
          </p>

          {actionSuccessMessage && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-left text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <span>{actionSuccessMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-[#e2ceb4] bg-[#faf0dc] p-3.5 text-sm text-[#7f3f10] dark:border-[#5c4030] dark:bg-[#3a271d] dark:text-[#f0d9a8]"
            >
              {statusMessage}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-left text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/55 dark:text-rose-200"
            >
              <ShieldAlert size={18} className="mt-0.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-5 py-3 text-sm font-bold text-[#faf5ed] shadow-sm transition hover:brightness-110 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 dark:from-[#b86b43] dark:to-[#9e531a]"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Checking status..." : "Refresh Verification Status"}
            </button>

            <button
              type="button"
              onClick={onResend}
              disabled={!canResend}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#d6b999] bg-[#fffdf9] px-5 py-3 text-sm font-semibold text-[#4a3124] transition hover:bg-[#f6ede0] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
            >
              <Send size={15} />
              {resending
                ? "Sending..."
                : cooldownSeconds > 0
                  ? `Resend in ${cooldownSeconds}s`
                  : "Resend Verification Email"}
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-[#efe4d4] bg-[#faf5ed] p-4 text-left text-xs leading-5 text-[#5a3e2e] sm:text-[13px] dark:border-[#463025] dark:bg-[#221712] dark:text-[#cbb59f]">
            <p className="font-bold text-[#221610] dark:text-[#faf3e8]">
              Didn&apos;t see the email?
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 marker:text-[#b86b43] dark:marker:text-[#e6c88a]">
              <li>Check your Spam, Junk, or Promotions folder.</li>
              <li>Wait a minute and try Resend Verification Email.</li>
              <li>After clicking the link in your email, return here and press Refresh Verification Status (or log in again normally).</li>
              <li>If the link expired, send a fresh verification link using the button above.</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-4 text-center text-xs text-[#6e5242] dark:text-[#b89f8b]">
        <button
          type="button"
          onClick={() => onOpenLegal("terms")}
          className="underline decoration-[#b86b43]/40 underline-offset-2 transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
        >
          Terms &amp; Conditions
        </button>
        <button
          type="button"
          onClick={() => onOpenLegal("privacy")}
          className="underline decoration-[#b86b43]/40 underline-offset-2 transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
        >
          Privacy Policy
        </button>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
        >
          {CONTACT_EMAIL}
        </a>
      </footer>
    </div>
  );
}
