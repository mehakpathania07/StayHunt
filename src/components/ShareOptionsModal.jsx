import { useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Share2, X } from "lucide-react";
import {
  buildStayShareMessage,
  buildStayShareUrl,
  buildWhatsAppShareUrl,
  copyTextSafely,
  truncateDescription,
} from "../utils/shareStay";

export default function ShareOptionsModal({ stay, onClose, onCopied }) {
  const [copied, setCopied] = useState(false);

  if (!stay) return null;

  const shareUrl = buildStayShareUrl(stay.id);
  const shareMessage = buildStayShareMessage(stay, shareUrl);
  const whatsappUrl = buildWhatsAppShareUrl(shareMessage);
  const stayName = stay.name || stay.title || "Accommodation";
  const rent = Number(stay.rent ?? stay.price ?? 0);
  const shortDesc = truncateDescription(stay.description, 110);
  const supportsNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function handleCopyLink() {
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopied(true);
      onCopied?.("Share link copied!");
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      onCopied?.("Could not copy automatically. Please copy the link manually.");
    }
  }

  async function handleNativeShare() {
    if (!supportsNativeShare) return;
    try {
      await navigator.share({
        title: `${stayName} · StayHunt`,
        text: shareMessage,
        url: shareUrl,
      });
      onClose();
    } catch (err) {
      if (err?.name !== "AbortError") {
        onCopied?.("Use WhatsApp or Copy Link below to share this stay.");
      }
    }
  }

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[130] flex items-center justify-center bg-[#1c120e]/65 p-4 backdrop-blur-xs dark:bg-[#0d0806]/78"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Share ${stayName}`}
        onClick={(event) => event.stopPropagation()}
        className="modal-panel w-full max-w-md overflow-hidden rounded-3xl border border-[#ebd7cf] bg-[#fffdf9] p-5 text-[#221610] shadow-2xl sm:p-6 dark:border-[#513731] dark:bg-[#241814] dark:text-[#faf3e8]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#b86b66] dark:text-[#f2c6a0]">
              Share this stay
            </p>
            <h3 className="mt-1 text-lg font-extrabold">{stayName}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share options"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e6d5ca] bg-[#faf5ef] text-[#4a3124] hover:bg-[#f2e5d9] dark:border-[#573d36] dark:bg-[#2f201b] dark:text-[#f0d9cf] dark:hover:bg-[#3d2a23]"
          >
            <X size={17} />
          </button>
        </div>

        {/* Clean Stay Preview */}
        <div className="mt-4 rounded-2xl border border-[#eedfd6] bg-[#fcf6f0] p-3.5 text-xs leading-5 dark:border-[#4b342d] dark:bg-[#2d1f1a]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-[#9e531a] dark:text-[#f3d285]">
              {stay.type || stay.roomType || "Student Stay"} · {stay.location || "Palampur"}
            </span>
            <span className="font-extrabold text-[#221610] dark:text-[#faf3e8]">
              ₹{rent.toLocaleString("en-IN")}/mo
            </span>
          </div>
          {shortDesc && (
            <p className="mt-1.5 text-[#5a3e2e] dark:text-[#decbb8]">{shortDesc}</p>
          )}
        </div>

        {/* Primary Share Actions */}
        <div className="mt-4 grid gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onCopied?.("Opening WhatsApp share…")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#208a56] px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#197447]"
          >
            <MessageCircle size={18} />
            Share on WhatsApp
            <ExternalLink size={14} className="opacity-80" />
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-[#f09bb0] via-[#f0ad8c] to-[#ecc674] px-4 py-3 text-sm font-bold text-[#3b2019] shadow-xs transition hover:brightness-105"
          >
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "Link copied!" : "Copy direct link"}
          </button>

          {supportsNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#e3d0c5] bg-[#fffaf7] px-4 py-2.5 text-sm font-semibold text-[#4a3124] transition hover:bg-[#f6ece4] dark:border-[#583e36] dark:bg-[#2c1e19] dark:text-[#f0d9cf] dark:hover:bg-[#3a2821]"
            >
              <Share2 size={16} />
              More sharing options
            </button>
          )}
        </div>

        {/* Direct URL Field */}
        <div className="mt-4">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#846256] dark:text-[#bfa396]">
            Direct stay link
          </p>
          <div className="flex items-center gap-2 rounded-xl border border-[#e6d5ca] bg-[#faf5ef] px-3 py-2 dark:border-[#513731] dark:bg-[#1c1310]">
            <input
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(event) => event.target.select()}
              aria-label="Shareable accommodation link"
              className="min-w-0 flex-1 bg-transparent text-xs text-[#4a3124] outline-none dark:text-[#ead8cf]"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy link"
              className="compact-dot shrink-0 rounded-lg p-1 text-[#9e531a] hover:bg-[#efe0d4] dark:text-[#f3d285] dark:hover:bg-[#34241e]"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
