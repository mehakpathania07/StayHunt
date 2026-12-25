import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Lock,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getBlob, ref } from "firebase/storage";
import { PROVIDER_DOCUMENT_UPLOADS_ENABLED, db, storage } from "../firebase";
import {
  DOCUMENT_CATEGORIES,
  formatFileSize,
  formatFirestoreDate,
  getVerificationStatusMeta,
} from "../utils/verificationFiles";

export default function AdminVerificationTab({
  verifications,
  currentUser,
  setAdminMessage,
}) {
  const [filter, setFilter] = useState("Pending");
  const [reviewNotes, setReviewNotes] = useState({});
  const [busyUid, setBusyUid] = useState("");
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const previewUrlRef = useRef("");

  function closePreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
    setPreviewDoc(null);
    setPreviewLoading(false);
    setPreviewError("");
  }

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const filtered = verifications.filter((item) => {
    if (filter === "All") return true;
    return (item.status || "Not Submitted") === filter;
  });

  const storageAvailable = PROVIDER_DOCUMENT_UPLOADS_ENABLED && Boolean(storage);

  async function handleOpenPreview(docMeta, label, providerEmail) {
    setPreviewError("");
    if (!storageAvailable || !docMeta?.storagePath) {
      setPreviewError(
        "Document previews are temporarily unavailable while Firebase Storage is disabled."
      );
      return;
    }

    closePreview();
    setPreviewLoading(true);
    setPreviewDoc({
      label,
      providerEmail,
      fileName: docMeta.fileName,
      contentType: docMeta.contentType,
      url: "",
    });

    try {
      const blob = await getBlob(ref(storage, docMeta.storagePath));
      const objectUrl = URL.createObjectURL(blob);
      previewUrlRef.current = objectUrl;
      setPreviewDoc({
        label,
        providerEmail,
        fileName: docMeta.fileName,
        contentType: docMeta.contentType || blob.type,
        url: objectUrl,
      });
    } catch (err) {
      console.error("Admin document preview error:", err);
      closePreview();
      setPreviewError(
        err?.code === "storage/unauthorized"
          ? "Access denied by Firebase Storage rules. Verify your admin record and deployed storage.rules."
          : "Could not load document preview from Firebase Storage."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleReviewDecision(item, nextStatus) {
    if (!db || !currentUser) return;
    const note = String(reviewNotes[item.id] || "").trim();
    if (nextStatus === "Rejected" && !note) {
      setAdminMessage("Please add a brief reason before rejecting so the provider knows what to fix.");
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

      setAdminMessage(
        nextStatus === "Approved"
          ? `Provider verification approved for ${item.providerEmail || item.id}.${userProfileNote}`
          : `Provider verification rejected for ${item.providerEmail || item.id}.${userProfileNote}`
      );
    } catch (err) {
      console.error("Provider verification review failed:", err);
      setAdminMessage("Could not update provider verification status. Check Firestore rules.");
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
            Privately review submitted provider identity and property documents.
            Documents load via authenticated Storage requests with no public URLs.
          </p>
        </div>

        <div className="flex flex-wrap rounded-full bg-[#f4ebdf] p-1 text-xs font-semibold sm:text-sm dark:bg-[#2a1c15]">
          {["Pending", "Approved", "Rejected", "All"].map((tab) => {
            const count =
              tab === "All"
                ? verifications.length
                : verifications.filter((v) => (v.status || "Not Submitted") === tab)
                    .length;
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

      {!storageAvailable && (
        <div
          role="status"
          className="mb-4 rounded-2xl border border-[#e3c499] bg-[#fbf0df] p-4 text-sm text-[#5f310f] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]"
        >
          <p className="font-bold text-[#4a240a] dark:text-[#fae6b8]">
            Document storage and previews are temporarily unavailable
          </p>
          <p className="mt-1 text-xs leading-5 sm:text-[13px]">
            Firebase Storage is disabled so StayHunt remains on the free plan.
            Existing verification records, statuses, and admin approval/rejection
            controls remain fully preserved and functional.
          </p>
        </div>
      )}

      {previewError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-200"
        >
          {previewError}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-8 text-center dark:border-[#4a3327] dark:bg-[#2a1c15]">
          <ShieldCheck
            size={30}
            className="mx-auto mb-2 text-[#9e531a] dark:text-[#e6c88a]"
          />
          <p className="font-bold text-[#221610] dark:text-[#faf3e8]">
            No {filter.toLowerCase()} provider verification submissions
          </p>
          <p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">
            Submitted provider documents will appear here for manual review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const meta = getVerificationStatusMeta(item.status || "Not Submitted");
            const docsMap = item.documents || {};
            const isBusy = busyUid === item.id;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm dark:border-[#4a3327] dark:bg-[#2a1c15]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-all text-base font-extrabold text-[#221610] dark:text-[#faf3e8]">
                      {item.providerEmail || "Provider account"}
                    </p>
                    <p className="mt-1 text-xs text-[#6e5242] dark:text-[#b89f8b]">
                      Submitted: {formatFirestoreDate(item.submittedAt)} · Consent
                      v{item.consentVersion || "1.0"} recorded{" "}
                      {formatFirestoreDate(item.consentAt)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${meta.classes}`}
                  >
                    {item.status === "Approved" ? (
                      <CheckCircle2 size={13} />
                    ) : item.status === "Rejected" ? (
                      <ShieldAlert size={13} />
                    ) : (
                      <Lock size={13} />
                    )}
                    {meta.label}
                  </span>
                </div>

                {/* Submitted Documents List */}
                <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  {DOCUMENT_CATEGORIES.map((category) => {
                    const docMeta = docsMap[category.key];
                    return (
                      <div
                        key={category.key}
                        className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-3 dark:border-[#4f372b] dark:bg-[#221712]"
                      >
                        <p className="text-xs font-bold text-[#221610] dark:text-[#faf3e8]">
                          {category.label}
                        </p>
                        {docMeta ? (
                          <div className="mt-2">
                            <p className="flex items-center gap-1.5 truncate text-xs text-[#5a3e2e] dark:text-[#decbb8]">
                              <FileText size={13} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                              <span className="truncate">{docMeta.fileName}</span>
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6e5242] dark:text-[#b89f8b]">
                              {formatFileSize(docMeta.size)} · {docMeta.contentType}
                            </p>
                            {storageAvailable ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenPreview(
                                    docMeta,
                                    category.label,
                                    item.providerEmail
                                  )
                                }
                                className="compact-dot mt-2.5 inline-flex items-center gap-1 rounded-lg border border-[#d6b999] bg-[#fffdf9] px-2.5 py-1.5 text-xs font-semibold text-[#4a3124] hover:bg-[#f4e8d8] dark:border-[#5c4132] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                              >
                                <Eye size={13} /> View privately
                              </button>
                            ) : (
                              <p className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#e3c499] bg-[#fbf0df] px-2 py-1 text-[11px] font-semibold text-[#7f3f10] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]">
                                Document unavailable (Storage paused)
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-2 text-xs italic text-[#8a6d59] dark:text-[#9c8270]">
                            {storageAvailable ? "Not uploaded" : "Document unavailable"}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Review Controls */}
                <div className="mt-4 flex flex-col gap-3 border-t border-[#efe4d4] pt-4 sm:flex-row sm:items-end dark:border-[#463025]">
                  <label className="block flex-1 text-xs font-semibold text-[#4a3124] dark:text-[#decbb8]">
                    Review note (required when rejecting)
                    <input
                      type="text"
                      value={reviewNotes[item.id] ?? item.reviewNote ?? ""}
                      onChange={(event) =>
                        setReviewNotes((prev) => ({
                          ...prev,
                          [item.id]: event.target.value,
                        }))
                      }
                      placeholder="e.g. Blurry ID image — please upload a clearer copy"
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

      {/* Admin Private Document Viewer Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#1c120e]/82 p-3 backdrop-blur-sm sm:p-5"
          onClick={closePreview}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Admin private document preview"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#4a3327] bg-[#241812] text-[#faf3e8] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#463025] px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-[#e6c88a]">
                  Admin Private Review · {previewDoc.providerEmail || "Provider"}
                </p>
                <p className="truncate text-sm font-semibold">
                  {previewDoc.label} — {previewDoc.fileName}
                </p>
              </div>
              <button
                type="button"
                onClick={closePreview}
                aria-label="Close document preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#573d2f] bg-[#2c1d16] text-[#f0d9a8] hover:bg-[#3a271d]"
              >
                <X size={17} />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-[#150d09] p-4">
              {previewLoading || !previewDoc.url ? (
                <div className="flex h-64 items-center justify-center text-sm text-[#e6c88a]">
                  Loading private document securely...
                </div>
              ) : previewDoc.contentType === "application/pdf" ? (
                <iframe
                  title={previewDoc.fileName}
                  src={previewDoc.url}
                  className="h-[72svh] w-full rounded-xl bg-white"
                />
              ) : (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.label}
                  className="mx-auto max-h-[72svh] rounded-xl object-contain"
                />
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
