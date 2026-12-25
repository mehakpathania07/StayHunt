import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  FIELD_LIMITS,
  buildTelHref,
  formatFirestoreDate,
  getVerificationStatusMeta,
  hasManualVerificationDetails,
  maskIdProofNumber,
} from "../utils/providerVerification";

export default function AdminVerificationTab({
  verifications,
  currentUser,
  setAdminMessage,
}) {
  const [filter, setFilter] = useState("Pending");
  const [reviewNotes, setReviewNotes] = useState({});
  const [busyUid, setBusyUid] = useState("");
  const [selectedApp, setSelectedApp] = useState(null);

  const filtered = verifications.filter((item) => {
    if (filter === "All") return true;
    return (item.status || "Not Submitted") === filter;
  });

  async function handleReviewDecision(item, nextStatus) {
    if (!db || !currentUser) return;
    const note = String(reviewNotes[item.id] ?? item.reviewNote ?? "")
      .trim()
      .slice(0, FIELD_LIMITS.reviewNote);

    if (nextStatus === "Rejected" && !note) {
      setAdminMessage(
        "Please add a brief review note explaining why the application is rejected."
      );
      return;
    }

    setBusyUid(item.id);
    try {
      await setDoc(
        doc(db, "providerVerifications", item.id),
        {
          status: nextStatus,
          reviewNote: nextStatus === "Rejected" ? note : note || "",
          reviewedBy: currentUser.uid,
          reviewedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      // Update users/{uid} only when a profile document already exists
      // (legacy providers without a users/{uid} doc should not cause a failed write).
      const userRef = doc(db, "users", item.id);
      const userSnap = await getDoc(userRef);
      let userProfileNote = "";
      if (userSnap.exists()) {
        await updateDoc(userRef, {
          verificationStatus: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } else {
        userProfileNote = " (Note: no legacy users profile doc existed to sync.)";
      }

      if (selectedApp?.id === item.id) {
        setSelectedApp((prev) =>
          prev
            ? {
                ...prev,
                status: nextStatus,
                reviewNote: nextStatus === "Rejected" ? note : note || "",
                reviewedBy: currentUser.uid,
              }
            : null
        );
      }

      setAdminMessage(
        nextStatus === "Approved"
          ? `Provider manually verified and approved for ${item.fullName || item.providerEmail || item.id}.${userProfileNote}`
          : `Provider verification rejected for ${item.fullName || item.providerEmail || item.id}.${userProfileNote}`
      );
    } catch (err) {
      console.error("Provider verification review failed:", err);
      setAdminMessage(
        "Could not update provider verification status. Check Firestore rules."
      );
    } finally {
      setBusyUid("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#221610] dark:text-[#faf3e8]">
            <ShieldCheck className="text-[#9e531a] dark:text-[#e6c88a]" />
            Provider Verification
          </h2>
          <p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">
            Manually contact each provider, verify their submitted property and
            contact details, then approve or reject with a review note.
          </p>
        </div>

        <div className="flex flex-wrap rounded-full bg-[#f4ebdf] p-1 text-xs font-semibold sm:text-sm dark:bg-[#2a1c15]">
          {["Pending", "Approved", "Rejected", "All"].map((tab) => {
            const count =
              tab === "All"
                ? verifications.length
                : verifications.filter(
                    (v) => (v.status || "Not Submitted") === tab
                  ).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  filter === tab
                    ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3a271d] dark:text-[#f0d9a8]"
                    : "text-[#5a3e2e] dark:text-[#decbb8]"
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-8 text-center dark:border-[#4a3327] dark:bg-[#2a1c15]">
          <ShieldCheck
            size={30}
            className="mx-auto mb-2 text-[#9e531a] dark:text-[#e6c88a]"
          />
          <p className="font-bold text-[#221610] dark:text-[#faf3e8]">
            No {filter.toLowerCase()} provider applications
          </p>
          <p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">
            Manual verification applications submitted by providers will appear
            here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const meta = getVerificationStatusMeta(item.status || "Not Submitted");
            const isBusy = busyUid === item.id;
            const hasDetails = hasManualVerificationDetails(item);
            const hasLegacyDocs = Boolean(
              item.documents && Object.keys(item.documents).length > 0
            );
            const telHref = buildTelHref(item.mobileNumber);

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm dark:border-[#4a3327] dark:bg-[#2a1c15]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-extrabold text-[#221610] dark:text-[#faf3e8]">
                        {item.fullName || item.providerEmail || "Provider account"}
                      </p>
                      {item.ownershipStatus && (
                        <span className="rounded-full border border-[#dcc7ae] bg-[#faf4ea] px-2.5 py-0.5 text-[11px] font-bold text-[#5a3e2e] dark:border-[#5c4132] dark:bg-[#312119] dark:text-[#f0d9a8]">
                          {item.ownershipStatus}
                        </span>
                      )}
                      {!hasDetails && hasLegacyDocs && (
                        <span className="rounded-full border border-[#e3c499] bg-[#fbf0df] px-2.5 py-0.5 text-[11px] font-semibold text-[#7f3f10] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]">
                          Legacy record
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                      Submitted: {formatFirestoreDate(item.submittedAt)}
                      {item.reviewedAt
                        ? ` · Reviewed: ${formatFirestoreDate(item.reviewedAt)}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#dcc7ae] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                    >
                      <Eye size={13} />
                      View Details
                    </button>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${meta.classes}`}
                    >
                      {item.status === "Approved" ? (
                        <CheckCircle2 size={13} />
                      ) : item.status === "Rejected" ? (
                        <ShieldAlert size={13} />
                      ) : (
                        <Clock3 size={13} />
                      )}
                      {meta.label}
                    </span>
                  </div>
                </div>

                {/* Summary Grid */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#221712]">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                      <UserCheck size={12} /> Provider Details
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
                      {item.fullName || "Name not provided"}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                      ID Proof: {item.idProofType || "Not provided"}
                      {item.idProofNumber
                        ? ` · ${maskIdProofNumber(item.idProofNumber)}`
                        : ""}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#221712]">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                      <Phone size={12} /> Contact Information
                    </p>
                    {item.mobileNumber ? (
                      <a
                        href={telHref}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#9e531a] underline decoration-[#b86b43]/50 underline-offset-2 sm:text-sm dark:text-[#e6c88a]"
                      >
                        {item.mobileNumber}
                      </a>
                    ) : (
                      <p className="mt-1 text-xs italic text-[#8a6d59] dark:text-[#9c8270]">
                        Mobile not provided
                      </p>
                    )}
                    <p className="mt-0.5 flex items-center gap-1 break-all text-xs text-[#6e5242] dark:text-[#b89f8b]">
                      <Mail size={12} className="shrink-0" />
                      {item.providerEmail ? (
                        <a
                          href={`mailto:${item.providerEmail}`}
                          className="underline decoration-[#b86b43]/40 underline-offset-2 hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
                        >
                          {item.providerEmail}
                        </a>
                      ) : (
                        "—"
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 sm:col-span-2 lg:col-span-1 dark:border-[#4f372b] dark:bg-[#221712]">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                      <Building2 size={12} /> Property Details
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
                      {item.propertyName || "Property not provided"}
                      {item.propertyType ? ` · ${item.propertyType}` : ""}
                    </p>
                    <p className="mt-0.5 flex items-start gap-1 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                      <MapPin size={12} className="mt-0.5 shrink-0" />
                      <span className="line-clamp-2">
                        {item.propertyAddress || "Address not provided"}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Review Controls */}
                <div className="mt-4 flex flex-col gap-3 border-t border-[#efe4d4] pt-4 sm:flex-row sm:items-end dark:border-[#463025]">
                  <label className="block flex-1 text-xs font-semibold text-[#4a3124] dark:text-[#decbb8]">
                    Review note (required when rejecting)
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.reviewNote}
                      value={reviewNotes[item.id] ?? item.reviewNote ?? ""}
                      onChange={(event) =>
                        setReviewNotes((prev) => ({
                          ...prev,
                          [item.id]: event.target.value,
                        }))
                      }
                      placeholder="e.g. Confirmed via phone call with property owner, or reason for rejection"
                      className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2 text-sm font-normal text-[#221610] outline-none focus:border-[#9e531a] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8] dark:focus:border-[#e6c88a]"
                    />
                  </label>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReviewDecision(item, "Approved")}
                      className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReviewDecision(item, "Rejected")}
                      className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Application Details Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#1c120e]/80 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setSelectedApp(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Provider verification application details"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#e8dac8] bg-[#fffdf9] text-[#221610] shadow-2xl dark:border-[#4a3327] dark:bg-[#241812] dark:text-[#faf3e8]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#efe4d4] px-5 py-4 dark:border-[#463025]">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
                  Manual Verification Application
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold">
                  {selectedApp.fullName || selectedApp.providerEmail || "Provider"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Close application details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dcc7ae] bg-[#faf5ed] text-[#4a3124] hover:bg-[#f0e3d0] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${
                    getVerificationStatusMeta(selectedApp.status || "Not Submitted")
                      .classes
                  }`}
                >
                  {getVerificationStatusMeta(selectedApp.status || "Not Submitted").label}
                </span>
                {selectedApp.ownershipStatus && (
                  <span className="rounded-full border border-[#dcc7ae] bg-[#faf4ea] px-3 py-1 text-xs font-semibold text-[#5a3e2e] dark:border-[#5c4132] dark:bg-[#312119] dark:text-[#f0d9a8]">
                    {selectedApp.ownershipStatus}
                  </span>
                )}
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Full Name
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {selectedApp.fullName || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Mobile Number
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {selectedApp.mobileNumber ? (
                      <a
                        href={buildTelHref(selectedApp.mobileNumber)}
                        className="text-[#9e531a] underline decoration-[#b86b43]/50 underline-offset-2 dark:text-[#e6c88a]"
                      >
                        {selectedApp.mobileNumber}
                      </a>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 sm:col-span-2 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Email Address
                  </dt>
                  <dd className="mt-1 break-all font-semibold">
                    {selectedApp.providerEmail ? (
                      <a
                        href={`mailto:${selectedApp.providerEmail}`}
                        className="text-[#9e531a] underline decoration-[#b86b43]/50 underline-offset-2 dark:text-[#e6c88a]"
                      >
                        {selectedApp.providerEmail}
                      </a>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Property Name
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {selectedApp.propertyName || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Property Type
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {selectedApp.propertyType || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 sm:col-span-2 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Complete Property Address
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap leading-5">
                    {selectedApp.propertyAddress || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    ID Proof Type
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {selectedApp.idProofType || "—"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    ID Proof Number (Optional)
                  </dt>
                  <dd className="mt-1 font-semibold">
                    {selectedApp.idProofNumber || "Not provided"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 sm:col-span-2 dark:border-[#4f372b] dark:bg-[#2c1e17]">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-[#9e531a] dark:text-[#e6c88a]">
                    Additional Verification Details
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap leading-5">
                    {selectedApp.additionalDetails || "No additional details provided."}
                  </dd>
                </div>
              </dl>

              <p className="text-xs text-[#6e5242] dark:text-[#b89f8b]">
                Submitted: {formatFirestoreDate(selectedApp.submittedAt)} · Consent
                v{selectedApp.consentVersion || "1.0"} recorded{" "}
                {formatFirestoreDate(selectedApp.consentAt)}
                {selectedApp.reviewedAt
                  ? ` · Last reviewed: ${formatFirestoreDate(selectedApp.reviewedAt)}`
                  : ""}
              </p>

              {selectedApp.documents && Object.keys(selectedApp.documents).length > 0 && (
                <p className="rounded-xl border border-[#e3c499] bg-[#fbf0df] p-3 text-xs text-[#5f310f] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]">
                  This legacy record also contains historical metadata from the
                  previous verification flow. Those records remain preserved.
                </p>
              )}

              <div className="border-t border-[#efe4d4] pt-4 dark:border-[#463025]">
                <label className="block text-xs font-semibold text-[#4a3124] dark:text-[#decbb8]">
                  Review note (required when rejecting)
                  <textarea
                    rows={2}
                    maxLength={FIELD_LIMITS.reviewNote}
                    value={reviewNotes[selectedApp.id] ?? selectedApp.reviewNote ?? ""}
                    onChange={(event) =>
                      setReviewNotes((prev) => ({
                        ...prev,
                        [selectedApp.id]: event.target.value,
                      }))
                    }
                    placeholder="Add manual verification outcome or reason for rejection..."
                    className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2 text-sm font-normal text-[#221610] outline-none focus:border-[#9e531a] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8] dark:focus:border-[#e6c88a]"
                  />
                </label>

                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={busyUid === selectedApp.id}
                    onClick={() => handleReviewDecision(selectedApp, "Approved")}
                    className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                  >
                    Approve Provider
                  </button>
                  <button
                    type="button"
                    disabled={busyUid === selectedApp.id}
                    onClick={() => handleReviewDecision(selectedApp, "Rejected")}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                  >
                    Reject Provider
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
