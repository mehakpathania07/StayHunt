export const PROPERTY_TYPES = ["PG", "Room", "Flat", "Hostel"];

export const OWNERSHIP_STATUSES = ["Owner", "Authorized Manager", "Tenant"];

export const ID_PROOF_TYPES = ["Aadhaar", "PAN", "Other"];

export const FIELD_LIMITS = {
  fullName: 120,
  mobileNumber: 20,
  providerEmail: 254,
  propertyName: 160,
  propertyAddress: 500,
  idProofNumber: 40,
  additionalDetails: 1000,
  reviewNote: 600,
};

export const EMPTY_MANUAL_VERIFICATION = {
  fullName: "",
  mobileNumber: "",
  propertyName: "",
  propertyAddress: "",
  propertyType: "PG",
  ownershipStatus: "Owner",
  idProofType: "Aadhaar",
  idProofNumber: "",
  additionalDetails: "",
};

const MOBILE_DIGIT_MIN = 10;
const MOBILE_DIGIT_MAX = 15;

export function sanitizeManualVerificationPayload(values = {}) {
  const fullName = String(values.fullName || "").trim().slice(0, FIELD_LIMITS.fullName);
  const mobileNumber = String(values.mobileNumber || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, FIELD_LIMITS.mobileNumber);
  const propertyName = String(values.propertyName || "").trim().slice(0, FIELD_LIMITS.propertyName);
  const propertyAddress = String(values.propertyAddress || "")
    .trim()
    .slice(0, FIELD_LIMITS.propertyAddress);
  const propertyType = PROPERTY_TYPES.includes(values.propertyType)
    ? values.propertyType
    : "PG";
  const ownershipStatus = OWNERSHIP_STATUSES.includes(values.ownershipStatus)
    ? values.ownershipStatus
    : "Owner";
  const idProofType = ID_PROOF_TYPES.includes(values.idProofType)
    ? values.idProofType
    : "Aadhaar";
  const idProofNumber = String(values.idProofNumber || "")
    .trim()
    .slice(0, FIELD_LIMITS.idProofNumber);
  const additionalDetails = String(values.additionalDetails || "")
    .trim()
    .slice(0, FIELD_LIMITS.additionalDetails);

  return {
    fullName,
    mobileNumber,
    propertyName,
    propertyAddress,
    propertyType,
    ownershipStatus,
    idProofType,
    idProofNumber,
    additionalDetails,
  };
}

export function validateManualVerificationForm(values = {}) {
  const cleaned = sanitizeManualVerificationPayload(values);

  if (cleaned.fullName.length < 2) {
    return "Please enter your full name.";
  }

  const digitsOnly = cleaned.mobileNumber.replace(/\D/g, "");
  if (digitsOnly.length < MOBILE_DIGIT_MIN || digitsOnly.length > MOBILE_DIGIT_MAX) {
    return "Please enter a valid mobile number (10 to 15 digits).";
  }

  if (cleaned.propertyName.length < 2) {
    return "Please enter your property name.";
  }

  if (cleaned.propertyAddress.length < 8) {
    return "Please enter the complete property address.";
  }

  if (!PROPERTY_TYPES.includes(values.propertyType || cleaned.propertyType)) {
    return "Please select a valid property type.";
  }

  if (!OWNERSHIP_STATUSES.includes(values.ownershipStatus || cleaned.ownershipStatus)) {
    return "Please select your ownership status.";
  }

  if (!ID_PROOF_TYPES.includes(values.idProofType || cleaned.idProofType)) {
    return "Please select an ID proof type.";
  }

  if (
    cleaned.idProofNumber &&
    !/^[A-Za-z0-9\s\-*X]{4,40}$/.test(cleaned.idProofNumber)
  ) {
    return "Optional ID proof number may contain only letters, digits, spaces, dashes, or asterisks (4–40 characters).";
  }

  return "";
}

export function hasManualVerificationDetails(record) {
  return Boolean(
    record &&
      (record.fullName ||
        record.mobileNumber ||
        record.propertyName ||
        record.propertyAddress)
  );
}

export function maskIdProofNumber(rawValue) {
  const value = String(rawValue || "").trim();
  if (!value) return "Not provided";
  if (value.length <= 4) return value;
  const tail = value.slice(-4);
  return `•••• ${tail}`;
}

export function buildTelHref(mobileNumber) {
  const cleaned = String(mobileNumber || "").replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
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
        label: "Approved / Verified",
        shortLabel: "Verified",
        classes:
          "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200",
      };
    case "Rejected":
      return {
        label: "Rejected",
        shortLabel: "Rejected",
        classes:
          "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200",
      };
    case "Pending":
      return {
        label: "Pending Verification",
        shortLabel: "Pending",
        classes:
          "border-[#e3c499] bg-[#fbf0df] text-[#844212] dark:border-[#63442e] dark:bg-[#3f291c] dark:text-[#f0d9a8]",
      };
    default:
      return {
        label: "Not Submitted",
        shortLabel: "Not Submitted",
        classes:
          "border-[#e3d2bd] bg-[#f5ede2] text-[#5a3e2e] dark:border-[#4f372b] dark:bg-[#302119] dark:text-[#decbb8]",
      };
  }
}
