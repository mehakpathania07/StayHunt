import { Info } from "lucide-react";
import {
  FIELD_LIMITS,
  ID_PROOF_TYPES,
  OWNERSHIP_STATUSES,
  PROPERTY_TYPES,
} from "../utils/providerVerification";

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3.5 py-2.5 text-sm font-normal text-[#221610] outline-none transition-colors focus:border-[#9e531a] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8] dark:focus:border-[#e6c88a]";

export default function ManualVerificationFields({
  values,
  onChange,
  emailValue = "",
  disabled = false,
  idPrefix = "pv",
  showHeader = true,
}) {
  function handleField(field) {
    return (event) => {
      onChange({ ...values, [field]: event.target.value });
    };
  }

  return (
    <div className="space-y-4">
      {showHeader && (
        <div className="rounded-2xl border border-[#e6d5bf] bg-[#faf4ea] p-3.5 text-xs leading-5 text-[#4f3628] dark:border-[#4e372b] dark:bg-[#211611] dark:text-[#decbb8]">
          <p className="flex items-center gap-1.5 font-bold text-[#221610] dark:text-[#faf3e8]">
            <Info size={14} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
            Manual verification — no document uploads needed
          </p>
          <p className="mt-1">
            StayHunt verifies providers manually. New applications start with{" "}
            <strong>Pending Verification</strong> status, and our admin will contact
            you to confirm these details before approving your account.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          Full Name <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
          <input
            id={`${idPrefix}-fullName`}
            type="text"
            required
            disabled={disabled}
            maxLength={FIELD_LIMITS.fullName}
            value={values.fullName}
            onChange={handleField("fullName")}
            placeholder="Your full legal name"
            className={INPUT_CLASS}
          />
        </label>

        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          Mobile Number <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
          <input
            id={`${idPrefix}-mobileNumber`}
            type="tel"
            required
            disabled={disabled}
            maxLength={FIELD_LIMITS.mobileNumber}
            value={values.mobileNumber}
            onChange={handleField("mobileNumber")}
            placeholder="+91 98765 43210"
            className={INPUT_CLASS}
          />
        </label>
      </div>

      <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
        Email Address
        <input
          id={`${idPrefix}-email`}
          type="email"
          readOnly
          disabled
          value={emailValue || "Synced from your account email"}
          placeholder="Synced from your account email"
          className={`${INPUT_CLASS} cursor-not-allowed bg-[#f5ede2]/80 text-[#6e5242] dark:bg-[#231812] dark:text-[#b89f8b]`}
        />
      </label>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          Property Name <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
          <input
            id={`${idPrefix}-propertyName`}
            type="text"
            required
            disabled={disabled}
            maxLength={FIELD_LIMITS.propertyName}
            value={values.propertyName}
            onChange={handleField("propertyName")}
            placeholder="e.g. Sunrise Girls PG"
            className={INPUT_CLASS}
          />
        </label>

        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          Property Type <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
          <select
            id={`${idPrefix}-propertyType`}
            required
            disabled={disabled}
            value={values.propertyType}
            onChange={handleField("propertyType")}
            className={INPUT_CLASS}
          >
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
        Complete Property Address{" "}
        <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
        <textarea
          id={`${idPrefix}-propertyAddress`}
          required
          disabled={disabled}
          rows={2}
          maxLength={FIELD_LIMITS.propertyAddress}
          value={values.propertyAddress}
          onChange={handleField("propertyAddress")}
          placeholder="House/Building name, street, landmark, locality, city, PIN code"
          className={INPUT_CLASS}
        />
      </label>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          Ownership Status <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
          <select
            id={`${idPrefix}-ownershipStatus`}
            required
            disabled={disabled}
            value={values.ownershipStatus}
            onChange={handleField("ownershipStatus")}
            className={INPUT_CLASS}
          >
            {OWNERSHIP_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          ID Proof Type <span className="text-[#9e531a] dark:text-[#e6c88a]">*</span>
          <select
            id={`${idPrefix}-idProofType`}
            required
            disabled={disabled}
            value={values.idProofType}
            onChange={handleField("idProofType")}
            className={INPUT_CLASS}
          >
            {ID_PROOF_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
          ID Proof Number{" "}
          <span className="font-normal text-[#6e5242] dark:text-[#b89f8b]">
            (Optional)
          </span>
          <input
            id={`${idPrefix}-idProofNumber`}
            type="text"
            disabled={disabled}
            maxLength={FIELD_LIMITS.idProofNumber}
            value={values.idProofNumber}
            onChange={handleField("idProofNumber")}
            placeholder="Optional — last 4 digits only, or leave blank"
            className={INPUT_CLASS}
          />
        </label>
        <p className="mt-1 text-[11px] leading-4 text-[#6e5242] dark:text-[#b89f8b]">
          For your privacy, please do not enter full sensitive ID numbers unless
          needed. Leaving this blank or sharing only the last 4 digits is fine — our
          admin will verify details with you manually.
        </p>
      </div>

      <label className="block text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
        Additional Verification Details{" "}
        <span className="font-normal text-[#6e5242] dark:text-[#b89f8b]">
          (Optional)
        </span>
        <textarea
          id={`${idPrefix}-additionalDetails`}
          disabled={disabled}
          rows={2}
          maxLength={FIELD_LIMITS.additionalDetails}
          value={values.additionalDetails}
          onChange={handleField("additionalDetails")}
          placeholder="Best time to call, caretaker contact, nearby landmark, or ownership notes..."
          className={INPUT_CLASS}
        />
      </label>
    </div>
  );
}
