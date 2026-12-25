export const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_DOC_TYPES = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

export const ALLOWED_DOC_EXTENSIONS = [".jpg", ".jpeg", ".png", ".pdf"];

export const DOCUMENT_CATEGORIES = [
  {
    key: "identityProof",
    label: "Government-issued identity proof",
    required: true,
    helper:
      "Passport, Voter ID, Driving License, or government photo ID showing your name and photo clearly.",
  },
  {
    key: "ownershipProof",
    label: "Property ownership or rental authorization",
    required: true,
    helper:
      "Property deed, utility bill matching owner name, lease agreement, or signed owner NOC authorizing listing.",
  },
  {
    key: "supportingDoc",
    label: "Other supporting accommodation document",
    required: false,
    helper:
      "Optional extra record such as PG registration, municipal receipt, or additional authorization page.",
  },
];

export function validateVerificationFile(file) {
  if (!file) return "Please choose a valid file.";

  const nameLower = String(file.name || "").toLowerCase();
  const hasAllowedExt = ALLOWED_DOC_EXTENSIONS.some((ext) =>
    nameLower.endsWith(ext)
  );
  const mimeLower = String(file.type || "").toLowerCase();
  const hasAllowedMime = Boolean(ALLOWED_DOC_TYPES[mimeLower]);

  if (!hasAllowedExt || (mimeLower && !hasAllowedMime)) {
    return "Only JPG, JPEG, PNG, and PDF files are allowed.";
  }

  if (file.size <= 0) {
    return "The selected file appears to be empty.";
  }

  if (file.size > MAX_DOC_BYTES) {
    return "File is too large. Maximum allowed size is 10 MB.";
  }

  return "";
}

export function sanitizeStorageFileName(rawName) {
  const cleaned = String(rawName || "document")
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 80);
  return cleaned || "document";
}

export function resolveNormalizedContentType(file) {
  const mime = String(file?.type || "").toLowerCase();
  if (mime === "image/jpg") return "image/jpeg";
  if (mime === "image/jpeg" || mime === "image/png" || mime === "application/pdf") {
    return mime;
  }
  const lower = String(file?.name || "").toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  return "image/jpeg";
}

export function formatFileSize(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatFirestoreDate(value) {
  if (!value) return "—";
  try {
    const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export function getVerificationStatusMeta(status) {
  switch (status) {
    case "Approved":
      return {
        label: "Approved",
        classes:
          "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200",
      };
    case "Rejected":
      return {
        label: "Rejected",
        classes:
          "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200",
      };
    case "Pending":
      return {
        label: "Pending",
        classes:
          "border-[#e3c499] bg-[#fbf0df] text-[#844212] dark:border-[#63442e] dark:bg-[#3f291c] dark:text-[#f0d9a8]",
      };
    default:
      return {
        label: "Not Submitted",
        classes:
          "border-[#e3d2bd] bg-[#f5ede2] text-[#5a3e2e] dark:border-[#4f372b] dark:bg-[#302119] dark:text-[#decbb8]",
      };
  }
}
