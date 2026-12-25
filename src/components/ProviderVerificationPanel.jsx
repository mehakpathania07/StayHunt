import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  deleteObject,
  getBlob,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import {
  PROVIDER_DOCUMENT_UPLOADS_ENABLED,
  db,
  isStorageConfigured,
  storage,
} from "../firebase";
import { CONTACT_EMAIL, LEGAL_VERSIONS } from "../data/legalPolicies";
import {
  DOCUMENT_CATEGORIES,
  formatFileSize,
  formatFirestoreDate,
  getVerificationStatusMeta,
  resolveNormalizedContentType,
  sanitizeStorageFileName,
  validateVerificationFile,
} from "../utils/verificationFiles";

export default function ProviderVerificationPanel({ currentUser, onOpenLegal }) {
  const canReadVerification = Boolean(currentUser && db && currentUser.emailVerified);
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(canReadVerification);
  const [consentChecked, setConsentChecked] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [busyCategory, setBusyCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [panelError, setPanelError] = useState("");
  const [panelNotice, setPanelNotice] = useState("");

  // Private document preview state (in-memory Blob URL — never persisted publicly)
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const previewUrlRef = useRef("");

  // Camera capture modal state
  const [cameraCategory, setCameraCategory] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [cameraStarting, setCameraStarting] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRefs = useRef({});

  function stopCameraStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }

  function revokeCapturedPreview() {
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
      setCapturedPreviewUrl("");
    }
  }

  function closePreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
    setPreviewDoc(null);
    setPreviewLoading(false);
  }

  useEffect(() => {
    return () => {
      stopCameraStream();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (capturedPreviewUrl) {
        URL.revokeObjectURL(capturedPreviewUrl);
      }
    };
  }, [capturedPreviewUrl]);

  useEffect(() => {
    if (!currentUser || !db || !currentUser.emailVerified) {
      return undefined;
    }

    const docRef = doc(db, "providerVerifications", currentUser.uid);
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setRecord({ id: snap.id, ...data });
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

  const docsMap = record?.documents || {};
  const status = record?.status || "Not Submitted";
  const statusMeta = getVerificationStatusMeta(status);
  const consentSatisfied = Boolean(consentChecked || record?.consentGiven);
  const uploadsEnabled = PROVIDER_DOCUMENT_UPLOADS_ENABLED && Boolean(storage && isStorageConfigured);

  const canSubmit =
    uploadsEnabled &&
    consentSatisfied &&
    Boolean(docsMap.identityProof?.storagePath) &&
    Boolean(docsMap.ownershipProof?.storagePath) &&
    !submitting &&
    !busyCategory;

  async function ensureConsentRecord() {
    if (!currentUser || !db) return;
    if (record?.consentGiven) return;

    await setDoc(
      doc(db, "providerVerifications", currentUser.uid),
      {
        providerUid: currentUser.uid,
        providerEmail: currentUser.email || "",
        consentGiven: true,
        consentAt: serverTimestamp(),
        consentVersion: LEGAL_VERSIONS.privacy,
        status: record?.status || "Not Submitted",
        documents: record?.documents || {},
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  async function uploadDocumentFile(categoryKey, file) {
    setPanelError("");
    setPanelNotice("");

    if (!uploadsEnabled) {
      setPanelError(
        "Document verification uploads are temporarily unavailable. You can still submit accommodation listings for admin review."
      );
      return;
    }

    if (!consentSatisfied) {
      setPanelError(
        "Please read and check the document consent box before uploading."
      );
      return;
    }
    if (!currentUser || !currentUser.emailVerified) {
      setPanelError("Please verify your email address before uploading documents.");
      return;
    }
    if (!db || !storage || !isStorageConfigured) {
      setPanelError(
        "Document verification uploads are temporarily unavailable."
      );
      return;
    }

    const validationError = validateVerificationFile(file);
    if (validationError) {
      setPanelError(validationError);
      return;
    }

    const contentType = resolveNormalizedContentType(file);
    const safeName = sanitizeStorageFileName(file.name);
    const storagePath = `providerVerification/${currentUser.uid}/${categoryKey}/${Date.now()}_${safeName}`;
    const previousPath = docsMap[categoryKey]?.storagePath || "";

    setBusyCategory(categoryKey);
    setUploadProgress((prev) => ({ ...prev, [categoryKey]: 0 }));

    try {
      await ensureConsentRecord();

      const storageRef = ref(storage, storagePath);
      const task = uploadBytesResumable(storageRef, file, {
        contentType,
        customMetadata: {
          ownerUid: currentUser.uid,
          category: categoryKey,
        },
      });

      await new Promise((resolve, reject) => {
        task.on(
          "state_changed",
          (snapshot) => {
            const pct = snapshot.totalBytes
              ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
              : 0;
            setUploadProgress((prev) => ({ ...prev, [categoryKey]: pct }));
          },
          reject,
          resolve
        );
      });

      const nextDocuments = {
        ...docsMap,
        [categoryKey]: {
          category: categoryKey,
          fileName: safeName,
          contentType,
          size: file.size,
          storagePath,
          uploadedAt: new Date().toISOString(),
        },
      };

      // If provider replaces a document after Approved/Rejected, reset status to Pending on submit
      const nextStatus =
        record?.status === "Approved" || record?.status === "Rejected"
          ? "Not Submitted"
          : record?.status || "Not Submitted";

      await setDoc(
        doc(db, "providerVerifications", currentUser.uid),
        {
          providerUid: currentUser.uid,
          providerEmail: currentUser.email || "",
          consentGiven: true,
          consentVersion: record?.consentVersion || LEGAL_VERSIONS.privacy,
          documents: nextDocuments,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      // Remove old file from Storage after metadata points to the new path
      if (previousPath && previousPath !== storagePath) {
        deleteObject(ref(storage, previousPath)).catch((cleanupErr) => {
          console.warn("Previous document cleanup skipped:", cleanupErr);
        });
      }

      setPanelNotice(
        "Document uploaded securely. Click \"Submit for Verification\" once your required documents are ready."
      );
    } catch (err) {
      console.error("Verification document upload error:", err);
      const storageCode = err?.code || "";
      if (storageCode === "storage/unauthorized") {
        setPanelError(
          "Upload blocked by Firebase Storage rules. Verify your email and ensure storage.rules are deployed."
        );
      } else if (storageCode === "storage/canceled") {
        setPanelError("Upload was cancelled.");
      } else {
        setPanelError(
          err?.message || "Could not upload document. Please try again."
        );
      }
    } finally {
      setBusyCategory("");
      setUploadProgress((prev) => {
        const next = { ...prev };
        delete next[categoryKey];
        return next;
      });
    }
  }

  async function handleFileSelect(categoryKey, event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    await uploadDocumentFile(categoryKey, file);
  }

  async function handleRemoveDocument(categoryKey) {
    if (!uploadsEnabled) {
      setPanelError("Document management is temporarily unavailable while uploads are paused.");
      return;
    }
    const existing = docsMap[categoryKey];
    if (!existing || !currentUser || !db) return;

    setPanelError("");
    setPanelNotice("");
    setBusyCategory(categoryKey);

    try {
      if (storage && existing.storagePath) {
        try {
          await deleteObject(ref(storage, existing.storagePath));
        } catch (deleteErr) {
          if (deleteErr?.code !== "storage/object-not-found") {
            console.warn("Storage delete warning:", deleteErr);
          }
        }
      }

      const nextDocuments = { ...docsMap };
      delete nextDocuments[categoryKey];

      const missingRequired =
        !nextDocuments.identityProof?.storagePath ||
        !nextDocuments.ownershipProof?.storagePath;

      await setDoc(
        doc(db, "providerVerifications", currentUser.uid),
        {
          documents: nextDocuments,
          status: missingRequired ? "Not Submitted" : record?.status || "Not Submitted",
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      if (missingRequired) {
        updateDoc(doc(db, "users", currentUser.uid), {
          verificationStatus: "Not Submitted",
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      setPanelNotice("Document removed.");
    } catch (err) {
      console.error("Failed to remove document:", err);
      setPanelError("Could not remove document. Please try again.");
    } finally {
      setBusyCategory("");
    }
  }

  async function handlePreviewDocument(docMeta, label) {
    if (!uploadsEnabled || !storage || !docMeta?.storagePath) {
      setPanelError("Document preview is temporarily unavailable.");
      return;
    }

    setPanelError("");
    closePreview();
    setPreviewLoading(true);
    setPreviewDoc({
      label,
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
        fileName: docMeta.fileName,
        contentType: docMeta.contentType || blob.type,
        url: objectUrl,
      });
    } catch (err) {
      console.error("Document preview failed:", err);
      closePreview();
      setPanelError(
        err?.code === "storage/unauthorized"
          ? "Preview blocked by Storage security rules."
          : "Could not load document preview. Please try again."
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  async function startCamera(categoryKey) {
    setPanelError("");
    setCameraError("");
    revokeCapturedPreview();
    setCapturedBlob(null);

    if (!uploadsEnabled) {
      setPanelError("Document capture and upload are temporarily unavailable.");
      return;
    }

    if (!consentSatisfied) {
      setPanelError(
        "Please read and check the document consent box before opening the camera."
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setPanelError(
        "Camera access is not supported in this browser. Please upload a photo from your device instead."
      );
      return;
    }

    setCameraCategory(categoryKey);
    setCameraStarting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1600 },
          height: { ideal: 1200 },
        },
        audio: false,
      });
      streamRef.current = stream;
      // Attach after state paints video element
      window.requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError(
        err?.name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access in your browser settings or upload from device storage."
          : "Could not start the camera on this device. Please upload a file from storage instead."
      );
    } finally {
      setCameraStarting(false);
    }
  }

  function closeCameraModal() {
    stopCameraStream();
    revokeCapturedPreview();
    setCapturedBlob(null);
    setCameraError("");
    setCameraCategory("");
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError("Camera preview is not ready yet. Please wait a second.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Could not capture image. Please try again.");
          return;
        }
        stopCameraStream();
        revokeCapturedPreview();
        setCapturedBlob(blob);
        setCapturedPreviewUrl(URL.createObjectURL(blob));
      },
      "image/jpeg",
      0.9
    );
  }

  async function retakePhoto() {
    const targetCategory = cameraCategory;
    revokeCapturedPreview();
    setCapturedBlob(null);
    await startCamera(targetCategory);
  }

  async function confirmCapturedPhoto() {
    if (!capturedBlob || !cameraCategory) return;
    const targetCategory = cameraCategory;
    const file = new File(
      [capturedBlob],
      `${targetCategory}_${Date.now()}.jpg`,
      { type: "image/jpeg" }
    );
    closeCameraModal();
    await uploadDocumentFile(targetCategory, file);
  }

  async function handleSubmitVerification() {
    setPanelError("");
    setPanelNotice("");
    if (!canSubmit || !currentUser || !db) return;

    setSubmitting(true);
    try {
      await setDoc(
        doc(db, "providerVerifications", currentUser.uid),
        {
          providerUid: currentUser.uid,
          providerEmail: currentUser.email || "",
          consentGiven: true,
          consentVersion: record?.consentVersion || LEGAL_VERSIONS.privacy,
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

      setPanelNotice(
        "Verification submitted! Your documents are now Pending manual review by a StayHunt admin."
      );
    } catch (err) {
      console.error("Verification submission failed:", err);
      setPanelError(
        "Could not submit verification. Check your connection and Firestore rules."
      );
    } finally {
      setSubmitting(false);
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
            Identity &amp; Property Documents
          </h2>
          <p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">
            Upload clear documents for manual review. Uploading documents does
            not automatically verify your account.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${statusMeta.classes}`}
        >
          {status === "Approved" ? (
            <CheckCircle2 size={14} />
          ) : status === "Rejected" ? (
            <ShieldAlert size={14} />
          ) : (
            <Clock3 size={14} />
          )}
          Status: {statusMeta.label}
        </span>
      </div>

      {/* Review Note Banner when Rejected or Approved */}
      {status === "Rejected" && record?.reviewNote && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200">
          <p className="font-bold">Admin feedback:</p>
          <p className="mt-0.5">{record.reviewNote}</p>
          <p className="mt-1.5 text-xs opacity-90">
            You can replace the affected document(s) and resubmit for review.
          </p>
        </div>
      )}

      {status === "Approved" && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Your provider verification is approved.</p>
            <p className="mt-0.5 text-xs opacity-90">
              Reviewed on {formatFirestoreDate(record?.reviewedAt)}. Your
              uploaded documents remain private and are never shown publicly.
            </p>
          </div>
        </div>
      )}

      {/* Clear Instructions */}
      <div className="mt-4 rounded-2xl border border-[#e6d5bf] bg-[#faf4ea] p-4 text-xs leading-5 text-[#4f3628] sm:text-[13px] dark:border-[#4e372b] dark:bg-[#221712] dark:text-[#decbb8]">
        <p className="font-bold text-[#221610] dark:text-[#faf3e8]">
          Document upload instructions
        </p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 marker:text-[#b86b43] dark:marker:text-[#e6c88a]">
          <li>Accepted formats: <strong>JPG, JPEG, PNG, or PDF</strong> (max 10 MB per file).</li>
          <li>Make sure all four corners are visible, text is readable, and avoid glare or blur.</li>
          <li>Files are stored privately in Firebase Storage (no public URLs). Only you and authorized StayHunt admins can view them.</li>
          <li>Never upload documents belonging to someone else without permission.</li>
        </ul>
      </div>

      {/* Clear Notice when Document Uploads are Temporarily Disabled */}
      {!PROVIDER_DOCUMENT_UPLOADS_ENABLED && (
        <div
          role="status"
          className="mt-4 rounded-2xl border border-[#e3c499] bg-[#fbf0df] p-4 text-sm leading-6 text-[#5f310f] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]"
        >
          <p className="font-bold text-[#4a240a] dark:text-[#fae6b8]">
            Document verification uploads are temporarily unavailable
          </p>
          <p className="mt-1 text-xs leading-5 sm:text-[13px]">
            File uploads and camera document capture are currently paused, and
            you do not need to upload documents right now to use StayHunt. You
            can still create your provider account, add accommodation listings,
            and manage availability normally — all listings are manually reviewed
            by an administrator before going live. Any previously saved
            verification records remain safely preserved.
          </p>
          <p className="mt-2 text-xs leading-5 sm:text-[13px]">
            For manual verification inquiries, please email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-bold underline decoration-[#b86b43]/60 underline-offset-2 hover:text-[#7f3f10] dark:hover:text-[#fff1d0]"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      )}

      {/* Mandatory Privacy & Storage Consent */}
      {uploadsEnabled && (
      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#dcc7ae] bg-[#fbf3e6] p-3.5 text-xs leading-5 text-[#4a3124] sm:text-[13px] dark:border-[#5c4132] dark:bg-[#312119] dark:text-[#eadbc9]">
        <input
          id="provider-doc-consent"
          type="checkbox"
          checked={consentSatisfied}
          disabled={Boolean(record?.consentGiven && status === "Pending")}
          onChange={(event) => setConsentChecked(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9e531a] dark:accent-[#e6c88a]"
          style={{ minHeight: "16px", width: "16px" }}
        />
        <label htmlFor="provider-doc-consent" className="cursor-pointer select-none">
          I consent to StayHunt collecting and securely storing my identity and
          property verification documents in Firebase Storage solely for manual
          verification review by authorized administrators, as explained in the{" "}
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

      {/* Document Slots */}
      {loading ? (
        <p className="mt-4 text-sm text-[#6e5242] dark:text-[#b89f8b]">
          Loading verification status...
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {DOCUMENT_CATEGORIES.map((category) => {
            const uploaded = docsMap[category.key];
            const isBusy = busyCategory === category.key;
            const progress = uploadProgress[category.key];

            return (
              <div
                key={category.key}
                className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-4 dark:border-[#4e372b] dark:bg-[#231812]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#221610] dark:text-[#faf3e8]">
                      {category.label}{" "}
                      {category.required ? (
                        <span className="text-xs font-semibold text-[#9e531a] dark:text-[#e6c88a]">
                          (Required)
                        </span>
                      ) : (
                        <span className="text-xs font-normal text-[#6e5242] dark:text-[#b89f8b]">
                          (Optional)
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-[#6e5242] dark:text-[#b89f8b]">
                      {category.helper}
                    </p>
                  </div>

                  {uploaded && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Lock size={11} /> Stored privately
                    </span>
                  )}
                </div>

                {/* Progress Bar */}
                {typeof progress === "number" && (
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs font-semibold text-[#9e531a] dark:text-[#e6c88a]">
                      <span>Uploading securely...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e8dac8] dark:bg-[#3f2c22]">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-[#9e531a] to-[#e6c88a] transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Uploaded File Card */}
                {uploaded ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 dark:border-[#573d2f] dark:bg-[#2c1e17]">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText
                        size={18}
                        className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#221610] sm:text-sm dark:text-[#faf3e8]">
                          {uploaded.fileName}
                        </p>
                        <p className="text-[11px] text-[#6e5242] dark:text-[#b89f8b]">
                          {formatFileSize(uploaded.size)} · Uploaded{" "}
                          {formatFirestoreDate(uploaded.uploadedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {uploadsEnabled ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePreviewDocument(uploaded, category.label)}
                            className="compact-dot inline-flex items-center gap-1 rounded-lg border border-[#dcc7ae] px-2.5 py-1.5 text-xs font-semibold text-[#4a3124] hover:bg-[#f4e8d8] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                          >
                            <Eye size={13} /> Preview
                          </button>
                          <button
                            type="button"
                            disabled={!consentSatisfied || isBusy}
                            onClick={() => fileInputRefs.current[category.key]?.click()}
                            className="compact-dot inline-flex items-center gap-1 rounded-lg border border-[#dcc7ae] px-2.5 py-1.5 text-xs font-semibold text-[#4a3124] hover:bg-[#f4e8d8] disabled:opacity-50 dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                          >
                            <RefreshCw size={13} /> Replace
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRemoveDocument(category.key)}
                            className="compact-dot inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/50"
                          >
                            <Trash2 size={13} /> Remove
                          </button>
                        </>
                      ) : (
                        <span className="rounded-lg border border-[#e3c499] bg-[#fbf0df] px-2.5 py-1 text-[11px] font-semibold text-[#7f3f10] dark:border-[#63442e] dark:bg-[#3a271d] dark:text-[#f0d9a8]">
                          Preview unavailable
                        </span>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* Hidden File Input */}
                <input
                  ref={(el) => {
                    fileInputRefs.current[category.key] = el;
                  }}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  className="hidden"
                  onChange={(event) => handleFileSelect(category.key, event)}
                />

                {/* Upload & Camera Actions */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!uploadsEnabled || !consentSatisfied || isBusy}
                    onClick={() => fileInputRefs.current[category.key]?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6b999] bg-[#fffdf9] px-3.5 py-2 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f4e8d8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#5c4132] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                  >
                    <Upload size={14} />
                    {!uploadsEnabled
                      ? "Uploads temporarily unavailable"
                      : uploaded
                        ? "Upload replacement"
                        : "Upload from device"}
                  </button>

                  <button
                    type="button"
                    disabled={!uploadsEnabled || !consentSatisfied || isBusy}
                    onClick={() => startCamera(category.key)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6b999] bg-[#fffdf9] px-3.5 py-2 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f4e8d8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#5c4132] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                  >
                    <Camera size={14} />
                    Use camera
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Button */}
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#6e5242] dark:text-[#b89f8b]">
          {!uploadsEnabled
            ? "Verification document submission is paused while uploads are unavailable. Your existing records are preserved."
            : record?.submittedAt
              ? `Last submitted: ${formatFirestoreDate(record.submittedAt)}`
              : "Upload required documents above to submit for manual review."}
        </p>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={handleSubmitVerification}
          className="rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-5 py-2.5 text-sm font-bold text-[#faf5ed] shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 dark:from-[#b86b43] dark:to-[#9e531a]"
        >
          {submitting
            ? "Submitting..."
            : status === "Pending"
              ? "Resubmit for Verification"
              : "Submit for Verification"}
        </button>
      </div>

      {/* Camera Capture Modal */}
      {cameraCategory && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1c120e]/80 p-3 backdrop-blur-sm sm:p-5"
          onClick={closeCameraModal}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Capture document photo"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#4a3327] bg-[#241812] text-[#faf3e8] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#463025] px-5 py-3.5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#e6c88a]">
                  Camera Capture
                </p>
                <h3 className="text-sm font-bold sm:text-base">
                  {DOCUMENT_CATEGORIES.find((c) => c.key === cameraCategory)?.label ||
                    "Capture Document"}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeCameraModal}
                aria-label="Close camera"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#573d2f] bg-[#2c1d16] text-[#f0d9a8] hover:bg-[#3a271d]"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-4">
              {cameraError ? (
                <div className="rounded-2xl border border-rose-900/60 bg-rose-950/60 p-4 text-sm text-rose-200">
                  {cameraError}
                </div>
              ) : capturedPreviewUrl ? (
                <div className="overflow-hidden rounded-2xl border border-[#573d2f] bg-black">
                  <img
                    src={capturedPreviewUrl}
                    alt="Captured document preview"
                    className="max-h-[56svh] w-full object-contain"
                  />
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-[#573d2f] bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="max-h-[56svh] w-full object-contain"
                  />
                  {cameraStarting && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/65 text-sm text-[#f0d9a8]">
                      Starting camera...
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                {capturedPreviewUrl ? (
                  <>
                    <button
                      type="button"
                      onClick={retakePhoto}
                      className="rounded-xl border border-[#573d2f] px-4 py-2.5 text-sm font-semibold text-[#f0d9a8] hover:bg-[#3a271d]"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={confirmCapturedPhoto}
                      className="rounded-xl bg-linear-to-r from-[#b86b43] to-[#9e531a] px-5 py-2.5 text-sm font-bold text-[#faf5ed] hover:brightness-110"
                    >
                      Use Photo &amp; Upload
                    </button>
                  </>
                ) : (
                  !cameraError && (
                    <button
                      type="button"
                      onClick={capturePhoto}
                      disabled={cameraStarting}
                      className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#b86b43] to-[#9e531a] px-5 py-2.5 text-sm font-bold text-[#faf5ed] hover:brightness-110 disabled:opacity-50"
                    >
                      <Camera size={16} />
                      Capture Photo
                    </button>
                  )
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Private Document Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-[#1c120e]/80 p-3 backdrop-blur-sm sm:p-5"
          onClick={closePreview}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Document preview"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[90svh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#4a3327] bg-[#241812] text-[#faf3e8] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#463025] px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-[#e6c88a]">
                  Private Document Preview
                </p>
                <p className="truncate text-sm font-semibold">{previewDoc.fileName}</p>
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
                  className="h-[68svh] w-full rounded-xl bg-white"
                />
              ) : (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.label}
                  className="mx-auto max-h-[70svh] rounded-xl object-contain"
                />
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
