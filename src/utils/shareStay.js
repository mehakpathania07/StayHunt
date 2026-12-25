export function sanitizeStayIdParam(rawId) {
  const value = String(rawId || "").trim();
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(value)) {
    return "";
  }
  return value;
}

export function buildStayShareUrl(stayId) {
  const cleanId = sanitizeStayIdParam(stayId);
  if (typeof window === "undefined") return "";
  const base = `${window.location.origin}${window.location.pathname}`;
  if (!cleanId) return base;
  return `${base}?stay=${encodeURIComponent(cleanId)}`;
}

export function truncateDescription(rawText, maxLength = 140) {
  const text = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (text.length <= maxLength) return text;
  const slice = text.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(" ");
  const trimmed = lastSpace > 60 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[.,;:\-–—]+$/, "")}…`;
}

export function buildStayShareMessage(stay, shareUrl) {
  const name = String(stay?.name || stay?.title || "StayHunt Accommodation").trim();
  const rentValue = Number(stay?.rent ?? stay?.price ?? 0);
  const rentText =
    Number.isFinite(rentValue) && rentValue > 0
      ? `₹${rentValue.toLocaleString("en-IN")}/month`
      : "Rent on request";
  const location = String(stay?.location || "Palampur").trim();
  const type = String(stay?.type || stay?.roomType || "Student Stay").trim();
  const shortDesc = truncateDescription(stay?.description, 140);

  const lines = [
    `✨ Check out *${name}* on StayHunt`,
    `🏠 Type: ${type}`,
    `📍 Location: ${location}`,
    `💰 Rent: ${rentText}`,
  ];

  if (shortDesc) {
    lines.push(`📝 ${shortDesc}`);
  }

  if (shareUrl) {
    lines.push("", `View stay details: ${shareUrl}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppShareUrl(message) {
  return `https://wa.me/?text=${encodeURIComponent(String(message || ""))}`;
}

export function stripPrivateStayFields(rawStay) {
  if (!rawStay || typeof rawStay !== "object") return null;
  const safe = { ...rawStay };
  delete safe.ownerEmail;
  delete safe.ownerUid;
  delete safe.providerEmail;
  delete safe.contactEmail;
  delete safe.reviewedBy;
  delete safe.reviewNote;
  delete safe.mobileNumber;
  return safe;
}

export async function copyTextSafely(text) {
  const value = String(text || "");
  if (!value) return false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
