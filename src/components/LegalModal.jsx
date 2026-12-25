import { useEffect, useRef } from "react";
import { FileText, Mail, ShieldCheck, X } from "lucide-react";
import {
  CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  LEGAL_VERSIONS,
  PRIVACY_SECTIONS,
  TERMS_SECTIONS,
} from "../data/legalPolicies";

export default function LegalModal({ policyType, onSwitchPolicy, onClose }) {
  const scrollRef = useRef(null);
  const isTerms = policyType === "terms";
  const sections = isTerms ? TERMS_SECTIONS : PRIVACY_SECTIONS;
  const version = isTerms ? LEGAL_VERSIONS.terms : LEGAL_VERSIONS.privacy;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [policyType]);

  function scrollToSection(sectionId) {
    const container = scrollRef.current;
    if (!container) return;
    const target = container.querySelector(`#legal-${policyType}-${sectionId}`);
    if (target) {
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
    }
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[130] flex items-center justify-center bg-[#1c120e]/65 p-3 backdrop-blur-sm sm:p-5 dark:bg-[#0d0806]/82"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={isTerms ? "Terms and Conditions" : "Privacy Policy"}
        onClick={(event) => event.stopPropagation()}
        className="modal-panel flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#e8dac8] bg-[#fffdf9] text-[#221610] shadow-[0_28px_80px_rgba(20,12,8,0.34)] transition-colors dark:border-[#4a3327] dark:bg-[#241812] dark:text-[#faf3e8] dark:shadow-[0_28px_80px_rgba(6,3,2,0.72)]"
      >
        {/* Header */}
        <header className="shrink-0 border-b border-[#e8dac8] bg-[#fbf5ec] px-5 py-4 sm:px-7 sm:py-5 dark:border-[#463025] dark:bg-[#1d130e]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9e531a] dark:text-[#e6c88a]">
                {isTerms ? <FileText size={14} /> : <ShieldCheck size={14} />}
                <span>StayHunt Legal</span>
                <span className="text-[#c6ab8c] dark:text-[#6e5242]">·</span>
                <span>Version {version}</span>
              </div>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#221610] sm:text-3xl dark:text-[#faf3e8]">
                {isTerms ? "Terms & Conditions" : "Privacy Policy"}
              </h2>
              <p className="mt-1 text-xs text-[#6e5242] sm:text-sm dark:text-[#b89f8b]">
                Last updated: {LEGAL_LAST_UPDATED}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${isTerms ? "Terms and Conditions" : "Privacy Policy"}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] transition hover:bg-[#f4e8d8] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
            >
              <X size={19} />
            </button>
          </div>

          {/* Policy Switcher */}
          <div className="mt-4 inline-grid grid-cols-2 rounded-xl bg-[#efe3d2] p-1 text-xs font-semibold sm:text-sm dark:bg-[#2b1d16]">
            <button
              type="button"
              onClick={() => onSwitchPolicy("terms")}
              className={`rounded-lg px-3.5 py-2 transition-colors sm:px-4 ${
                isTerms
                  ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3e2a20] dark:text-[#f0d9a8]"
                  : "text-[#5a3e2e] hover:text-[#221610] dark:text-[#decbb8] dark:hover:text-[#faf3e8]"
              }`}
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => onSwitchPolicy("privacy")}
              className={`rounded-lg px-3.5 py-2 transition-colors sm:px-4 ${
                !isTerms
                  ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3e2a20] dark:text-[#f0d9a8]"
                  : "text-[#5a3e2e] hover:text-[#221610] dark:text-[#decbb8] dark:hover:text-[#faf3e8]"
              }`}
            >
              Privacy Policy
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6"
        >
          {/* Key Summary Banner */}
          <div className="mb-6 rounded-2xl border border-[#e6d5bf] bg-[#faf2e6] p-4 text-sm leading-6 text-[#4a3124] dark:border-[#523b2e] dark:bg-[#2d1f18] dark:text-[#e7d6c3]">
            {isTerms ? (
              <p>
                <strong className="font-bold text-[#221610] dark:text-[#f6e4b8]">
                  Important note:
                </strong>{" "}
                StayHunt helps students discover accommodations and submit visit
                requests. Submitting a visit request does not automatically
                confirm a booking or guarantee property availability. Always
                verify property details and recipients in person before paying
                any amount.
              </p>
            ) : (
              <p>
                <strong className="font-bold text-[#221610] dark:text-[#f6e4b8]">
                  Transparency note:
                </strong>{" "}
                This policy reflects the actual data practices of StayHunt and
                its Firebase backend (Authentication, Cloud Firestore, and
                Firebase Storage). Verification documents are stored privately
                for manual review by authorized admins and are never published
                as public links.
              </p>
            )}
          </div>

          {/* Section Jump Links */}
          <nav
            aria-label="Policy sections"
            className="mb-6 border-b border-[#efe4d4] pb-5 dark:border-[#412d23]"
          >
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#6e5242] dark:text-[#b89f8b]">
              Jump to section
            </p>
            <div className="flex flex-wrap gap-1.5">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className="compact-dot rounded-lg border border-[#e3d2bd] bg-[#fffdf9] px-2.5 py-1.5 text-left text-xs font-medium text-[#4a3124] transition hover:border-[#b86b43] hover:bg-[#f6ede0] dark:border-[#4f372b] dark:bg-[#2c1d16] dark:text-[#decbb8] dark:hover:border-[#e6c88a] dark:hover:bg-[#3a271d]"
                >
                  {section.title}
                </button>
              ))}
            </div>
          </nav>

          {/* Policy Body */}
          <div className="space-y-7">
            {sections.map((section) => (
              <article
                key={section.id}
                id={`legal-${policyType}-${section.id}`}
                className="scroll-mt-4 border-b border-[#f0e6d8] pb-6 last:border-b-0 last:pb-0 dark:border-[#3b281e]"
              >
                <h3 className="text-base font-extrabold text-[#221610] sm:text-lg dark:text-[#faf3e8]">
                  {section.title}
                </h3>

                <div className="mt-2.5 space-y-2.5 text-sm leading-6 text-[#4f3628] sm:text-[15px] sm:leading-7 dark:text-[#decbb8]">
                  {section.paragraphs?.map((paragraph, index) => {
                    if (paragraph.includes(CONTACT_EMAIL)) {
                      const [before, after] = paragraph.split(CONTACT_EMAIL);
                      return (
                        <p key={index}>
                          {before}
                          <a
                            href={`mailto:${CONTACT_EMAIL}`}
                            className="font-semibold text-[#9e531a] underline decoration-[#b86b43]/50 underline-offset-2 transition hover:text-[#7a3c12] dark:text-[#e6c88a] dark:decoration-[#e6c88a]/50 dark:hover:text-[#f6e4b8]"
                          >
                            {CONTACT_EMAIL}
                          </a>
                          {after}
                        </p>
                      );
                    }
                    return <p key={index}>{paragraph}</p>;
                  })}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-[#b86b43] dark:marker:text-[#e6c88a]">
                      {section.bullets.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}

                  {section.note && (
                    <p className="mt-3 rounded-xl border border-[#e8dac8] bg-[#faf5ed] px-3.5 py-2.5 text-xs leading-5 text-[#5a3e2e] sm:text-[13px] dark:border-[#4e372b] dark:bg-[#2c1e17] dark:text-[#e3d2bd]">
                      {section.note}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Contact Box */}
          <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-[#e8dac8] bg-[#f8efe3] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#4f372b] dark:bg-[#2e2018]">
            <div>
              <p className="text-sm font-bold text-[#221610] dark:text-[#faf3e8]">
                Questions about this policy?
              </p>
              <p className="mt-0.5 text-xs text-[#5a3e2e] dark:text-[#cbb59f]">
                Reach out directly via email for support, grievances, or data
                requests.
              </p>
            </div>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#d6b999] bg-[#fffdf9] px-4 py-2.5 text-xs font-bold text-[#7f3f10] transition hover:bg-[#f4e7d6] sm:text-sm dark:border-[#664838] dark:bg-[#3a271d] dark:text-[#f0d9a8] dark:hover:bg-[#493125]"
            >
              <Mail size={15} />
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#e8dac8] bg-[#fbf5ec] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7 dark:border-[#463025] dark:bg-[#1d130e]">
          <p className="text-center text-xs text-[#6e5242] sm:text-left dark:text-[#b89f8b]">
            StayHunt · {isTerms ? "Terms & Conditions" : "Privacy Policy"} v{version}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-5 py-2.5 text-sm font-bold text-[#faf5ed] shadow-sm transition hover:brightness-110 active:scale-[0.985] sm:w-auto dark:from-[#b86b43] dark:to-[#9e531a]"
          >
            Close
          </button>
        </footer>
      </section>
    </div>
  );
}
