import { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock3,
  Edit3,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { CONTACT_EMAIL, LEGAL_VERSIONS } from "../data/legalPolicies";
import {
  EMPTY_MANUAL_VERIFICATION,
  formatFirestoreDate,
  getVerificationStatusMeta,
  hasManualVerificationDetails,
  maskIdProofNumber,
  sanitizeManualVerificationPayload,
  validateManualVerificationForm,
} from "../utils/providerVerification";
import ManualVerificationFields from "./ManualVerificationFields";

function formValuesFromRecord(record) {
  if (!record) return { ...EMPTY_MANUAL_VERIFICATION };
  return {
    fullName: record.fullName || "",
    mobileNumber: record.mobileNumber || "",
    propertyName: record.propertyName || "",
    propertyAddress: record.propertyAddress || "",
    propertyType: record.propertyType || "PG",
    ownershipStatus: record.ownershipStatus || "Owner",
    idProofType: record.idProofType || "Aadhaar",
    idProofNumber: record.idProofNumber || "",
    additionalDetails: record.additionalDetails || "",
  };
}

export default function ProviderVerificationPanel({ currentUser, onOpenLegal }) {
  const canReadVerification = Boolean(currentUser && db && currentUser.emailVerified);
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(canReadVerification);
  const [editing, setEditing] = useState(false);
  const [formValues, setFormValues] = useState({ ...EMPTY_MANUAL_VERIFICATION });
  const [consentChecked, setConsentChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [panelError, setPanelError] = useState("");
  const [panelNotice, setPanelNotice] = useState("");

  useEffect(() => {
    if (!currentUser || !db || !currentUser.emailVerified) {
      return undefined;
    }

    const docRef = doc(db, "providerVerifications", currentUser.uid);
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() };
          setRecord(data);
          if (data.consentGiven) {
            setConsentChecked(true);
          }
        } else {
          setRecord(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error("Provider verification load failed:", err);
        setPanelError(
          "Could not load verification status. Ensure Firestore rules are deployed."
        );
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [currentUser]);

  const status = record?.status || "Not Submitted";
  const statusMeta = getVerificationStatusMeta(status);
  const hasDetails = hasManualVerificationDetails(record);
  const hasLegacyDocs = Boolean(
    record?.documents && Object.keys(record.documents).length > 0
  );
  const showForm = editing || (!loading && !hasDetails && status !== "Approved");
  const consentSatisfied = Boolean(consentChecked || record?.consentGiven);

  function startEditing() {
    setFormValues(formValuesFromRecord(record));
    setPanelError("");
    setPanelNotice("");
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setPanelError("");
  }

  async function handleSubmitManualVerification(event) {
    event.preventDefault();
    setPanelError("");
    setPanelNotice("");

    if (!currentUser || !db || !currentUser.emailVerified) {
      setPanelError("Please verify your email address before submitting verification details.");
      return;
    }

    if (!consentSatisfied) {
      setPanelError(
        "Please confirm consent so StayHunt can use these details for manual verification."
      );
      return;
    }

    const validationError = validateManualVerificationForm(formValues);
    if (validationError) {
      setPanelError(validationError);
      return;
    }

    const cleaned = sanitizeManualVerificationPayload(formValues);
    setSaving(true);

    try {
      await setDoc(
        doc(db, "providerVerifications", currentUser.uid),
        {
          providerUid: currentUser.uid,
          providerEmail: currentUser.email || "",
          verificationMethod: "manual",
          ...cleaned,
          consentGiven: true,
          consentAt: record?.consentAt || serverTimestamp(),
          consentVersion: record?.consentVersion || LEGAL_VERSIONS.privacy,
          // Always resets to Pending; providers can never self-approve.
          status: "Pending",
          reviewNote: "",
          submittedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await setDoc(
        doc(db, "users", currentUser.uid),
        {
          verificationStatus: "Pending",
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setEditing(false);
      setPanelNotice(
        "Manual verification details submitted! Your status is now Pending Verification while our admin reviews your application."
      );
    } catch (err) {
      console.error("Manual provider verification submit failed:", err);
      setPanelError(
        "Could not save verification details. Please check your connection and Firestore rules."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm dark:border-[#4a3327] dark:bg-[#2a1c15]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
            <ShieldCheck size={14} /> Provider Verification
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-[#221610] dark:text-[#faf3e8]">
            Manual Provider Verification
          </h2>
          <p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">
            No document uploads are required. StayHunt admins manually review and
            confirm your details before awarding a Verified status.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${statusMeta.classes}`}
        >
          {status === "Approved" ? (
            <CheckCircle2 size={14} />
          ) : status === "Rejected" ? (
            <ShieldAlert size={14} />
          ) : (
            <Clock3 size={14} />
          )}
          {statusMeta.label}
        </span>
      </div>

      {/* Status Guidance Banners */}
      {status === "Approved" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Approved / Verified Provider</p>
            <p className="mt-0.5 text-xs leading-5 sm:text-[13px] opacity-90">
              Your provider details have been manually verified by a StayHunt
              administrator
              {record?.reviewedAt ? ` on ${formatFirestoreDate(record.reviewedAt)}` : ""}.
              You can continue adding and managing your accommodation listings.
            </p>
            {record?.reviewNote && (
              <p className="mt-2 rounded-xl border border-emerald-200/80 bg-white/60 px-3 py-2 text-xs dark:border-emerald-800/60 dark:bg-emerald-950/40">
                <strong>Admin note:</strong> {record.reviewNote}
              </p>
            )}
          </div>
        </div>
      )}

      {status === "Pending" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#e3c499] bg-[#fbf0df] p-4 text-sm text-[#5f310f] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]">
          <Clock3 size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-[#4a240a] dark:text-[#fae6b8]">
              Pending Verification
            </p>
            <p className="mt-0.5 text-xs leading-5 sm:text-[13px]">
              Your application is waiting for manual verification. A StayHunt admin
              will contact you directly to confirm your submitted details before
              approving your account. New accounts do not receive a Verified badge
              automatically.
            </p>
          </div>
        </div>
      )}

      {status === "Rejected" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
          <ShieldAlert size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Verification Rejected</p>
            <p className="mt-1 text-xs leading-5 sm:text-[13px]">
              <strong>Admin feedback:</strong>{" "}
              {record?.reviewNote ||
                "Your verification details could not be confirmed. Please review your contact and property information and resubmit."}
            </p>
            <p className="mt-1.5 text-xs opacity-90">
              Update your details below and resubmit — your status will return to{" "}
              <strong>Pending Verification</strong> for another manual review.
            </p>
          </div>
        </div>
      )}

      {status === "Not Submitted" && !loading && (
        <div className="mt-4 rounded-2xl border border-[#e6d5bf] bg-[#faf4ea] p-4 text-sm text-[#4f3628] dark:border-[#4e372b] dark:bg-[#221712] dark:text-[#decbb8]">
          <p className="font-bold text-[#221610] dark:text-[#faf3e8]">
            Complete your manual verification application
          </p>
          <p className="mt-1 text-xs leading-5 sm:text-[13px]">
            Please share your contact and property details below. Once submitted,
            your application will enter <strong>Pending Verification</strong> and
            our team will contact you manually.
          </p>
        </div>
      )}

      {panelError && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200"
        >
          {panelError}
        </p>
      )}

      {panelNotice && (
        <p
          role="status"
          className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200"
        >
          {panelNotice}
        </p>
      )}

      {loading ? (
        <p className="mt-4 text-sm text-[#6e5242] dark:text-[#b89f8b]">
          Loading verification status...
        </p>
      ) : showForm ? (
        <form onSubmit={handleSubmitManualVerification} className="mt-5 space-y-4">
          <ManualVerificationFields
            values={formValues}
            onChange={setFormValues}
            emailValue={currentUser?.email || ""}
            disabled={saving}
            idPrefix="dash-pv"
            showHeader={false}
          />

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#dcc7ae] bg-[#fbf3e6] p-3.5 text-xs leading-5 text-[#4a3124] sm:text-[13px] dark:border-[#5c4132] dark:bg-[#312119] dark:text-[#eadbc9]">
            <input
              id="provider-manual-consent"
              type="checkbox"
              checked={consentSatisfied}
              disabled={Boolean(record?.consentGiven)}
              onChange={(event) => setConsentChecked(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9e531a] dark:accent-[#e6c88a]"
              style={{ minHeight: "16px", width: "16px" }}
            />
            <label htmlFor="provider-manual-consent" className="cursor-pointer select-none">
              I confirm these details are accurate and consent to StayHunt using them
              solely for manual provider verification as explained in the{" "}
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onOpenLegal("privacy");
                }}
                className="compact-dot inline font-bold text-[#9e531a] underline decoration-[#b86b43]/60 underline-offset-2 hover:text-[#7a3c12] dark:text-[#e6c88a] dark:hover:text-[#f6e4b8]"
                style={{ minHeight: "auto" }}
              >
                Privacy Policy
              </button>
              .
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {editing && hasDetails && (
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="rounded-xl border border-[#dcc7ae] px-4 py-2.5 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving || !consentSatisfied}
              className="rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-5 py-2.5 text-sm font-bold text-[#faf5ed] shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 dark:from-[#b86b43] dark:to-[#9e531a]"
            >
              {saving
                ? "Submitting..."
                : status === "Rejected"
                  ? "Update & Resubmit for Verification"
                  : "Submit for Manual Verification"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5 space-y-4">
          {hasDetails && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-3.5 dark:border-[#4f372b] dark:bg-[#231812]">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                  <UserCheck size={13} /> Provider Details
                </p>
                <p className="mt-1.5 text-sm font-bold text-[#221610] dark:text-[#faf3e8]">
                  {record.fullName || "—"}
                </p>
                <p className="mt-0.5 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                  Ownership: <strong>{record.ownershipStatus || "—"}</strong>
                </p>
                <p className="mt-0.5 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                  ID Proof: {record.idProofType || "—"}
                  {record.idProofNumber ? ` (${maskIdProofNumber(record.idProofNumber)})` : " (number not provided)"}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-3.5 dark:border-[#4f372b] dark:bg-[#231812]">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                  <Phone size={13} /> Contact Info
                </p>
                <p className="mt-1.5 text-sm font-bold text-[#221610] dark:text-[#faf3e8]">
                  {record.mobileNumber || "—"}
                </p>
                <p className="mt-0.5 flex items-center gap-1 break-all text-xs text-[#6e5242] dark:text-[#b89f8b]">
                  <Mail size={12} className="shrink-0" />
                  {record.providerEmail || currentUser?.email || "—"}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-3.5 sm:col-span-2 lg:col-span-1 dark:border-[#4f372b] dark:bg-[#231812]">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                  <Building2 size={13} /> Property Details
                </p>
                <p className="mt-1.5 text-sm font-bold text-[#221610] dark:text-[#faf3e8]">
                  {record.propertyName || "—"}
                  {record.propertyType ? ` · ${record.propertyType}` : ""}
                </p>
                <p className="mt-0.5 flex items-start gap-1 text-xs leading-5 text-[#6e5242] dark:text-[#b89f8b]">
                  <MapPin size={12} className="mt-1 shrink-0" />
                  <span>{record.propertyAddress || "—"}</span>
                </p>
              </div>

              {record.additionalDetails && (
                <div className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-3.5 sm:col-span-2 lg:col-span-3 dark:border-[#4f372b] dark:bg-[#231812]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Additional Verification Details
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#4f3628] sm:text-sm dark:text-[#decbb8]">
                    {record.additionalDetails}
                  </p>
                </div>
              )}
            </div>
          )}

          {hasLegacyDocs && (
            <p className="rounded-xl border border-[#e6d5bf] bg-[#faf4ea] px-3.5 py-2.5 text-xs text-[#6e5242] dark:border-[#4e372b] dark:bg-[#221712] dark:text-[#b89f8b]">
              Historical verification records from an earlier version remain safely
              preserved. No document uploads are used going forward.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe4d4] pt-4 text-xs text-[#6e5242] dark:border-[#463025] dark:text-[#b89f8b]">
            <span>
              {record?.submittedAt
                ? `Submitted on ${formatFirestoreDate(record.submittedAt)}`
                : "Manual verification active"}{" "}
              · Questions? Email{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-[#9e531a] underline decoration-[#b86b43]/50 underline-offset-2 dark:text-[#e6c88a]"
              >
                {CONTACT_EMAIL}
              </a>
            </span>

            {status !== "Approved" && (
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#dcc7ae] bg-[#fffdf9] px-3.5 py-2 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f4e8d8] dark:border-[#5c4132] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
              >
                <Edit3 size={14} />
                {status === "Rejected" ? "Edit & Resubmit" : "Update Details"}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
