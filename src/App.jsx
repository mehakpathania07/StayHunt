
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  MapPin,
  Heart,
  GraduationCap,
  Wifi,
  Utensils,
  Bath,
  BedDouble,
  SlidersHorizontal,
  RefreshCw,
  Eye,
  X,
  CalendarDays,
  UserRound,
  LogOut,
  Menu,
  Sparkles,
  CheckCircle2,
  Clock3,
  PartyPopper,
  ArrowUp,
  Building2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Mail,
} from "lucide-react";
import { getFirestoreListings } from "./firestoreTest";
import {
  FACILITY_SUGGESTIONS,
  FURNITURE_SUGGESTIONS,
  splitFurnishingAndFacilities,
} from "./data/listingsCatalog";
import { CONTACT_EMAIL, LEGAL_VERSIONS } from "./data/legalPolicies";
import {
  EMPTY_MANUAL_VERIFICATION,
  sanitizeManualVerificationPayload,
  validateManualVerificationForm,
} from "./utils/providerVerification";
import { auth, db, firebaseInitError } from "./firebase";
import InteractiveBackdrop from "./components/InteractiveBackdrop";
import PuppyLoader from "./components/PuppyLoader";
import ThemeToggle from "./components/ThemeToggle";
import WelcomeIntro from "./components/WelcomeIntro";
import AuthScreen from "./components/AuthScreen";
import EmailVerificationScreen from "./components/EmailVerificationScreen";
import LegalModal from "./components/LegalModal";
import ProviderVerificationPanel from "./components/ProviderVerificationPanel";
import AdminVerificationTab from "./components/AdminVerificationTab";
import ShareHeartButton from "./components/ShareHeartButton";
import ShareOptionsModal from "./components/ShareOptionsModal";
import SharedStayView from "./components/SharedStayView";
import {
  buildStayShareMessage,
  buildStayShareUrl,
  sanitizeStayIdParam,
} from "./utils/shareStay";
import confetti from "canvas-confetti";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  applyActionCode,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

const institutions = [
  "All institutions",
  "Sri Sai University",
  "CSK Himachal Pradesh Krishi Vishvavidyalaya",
  "Government College Palampur",
];

const locations = [
  "All locations",
  "Palampur",
  "Sungal",
  "Banuri",
  "Padhiarkhar",
  "Maranda",
  "Panchrukhi",
];

function toggleTagInCsv(currentCsv, tag) {
  const items = String(currentCsv || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const exists = items.some((item) => item.toLowerCase() === tag.toLowerCase());
  const next = exists
    ? items.filter((item) => item.toLowerCase() !== tag.toLowerCase())
    : [...items, tag];
  return next.join(", ");
}

function hasCsvTag(currentCsv, tag) {
  return String(currentCsv || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
    .includes(tag.toLowerCase());
}

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem("stayhunt-theme") === "night" ? "night" : "light";
    } catch {
      return "light";
    }
  });
  const [sharedStayId, setSharedStayId] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return sanitizeStayIdParam(params.get("stay"));
    } catch {
      return "";
    }
  });
  const [shareModalStay, setShareModalStay] = useState(null);
  const [showWelcomeIntro, setShowWelcomeIntro] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("mode") === "verifyEmail" && params.get("oobCode")) {
        return false;
      }
      if (sanitizeStayIdParam(params.get("stay"))) {
        return false;
      }
    } catch {
      // Fall back to showing the welcome intro
    }
    return true;
  });
  const [authReady, setAuthReady] = useState(!auth);
  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [institution, setInstitution] = useState("All institutions");
  const [locationFilter, setLocationFilter] = useState("All locations");
  const [selectedStay, setSelectedStay] = useState(null);
  const [bookingStay, setBookingStay] = useState(null);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const bookingSubmittingRef = useRef(false);
  const [cardPhotoIndex, setCardPhotoIndex] = useState({});
  const [closingModal, setClosingModal] = useState(null);
  const modalCloseTimerRef = useRef(null);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef(null);
  const [roomType, setRoomType] = useState("All types");
  const [maxRent, setMaxRent] = useState("10000");
  const [wifiOnly, setWifiOnly] = useState(false);
  const [mealsOnly, setMealsOnly] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [wishlistReady, setWishlistReady] = useState(false);
  const [heartPopId, setHeartPopId] = useState(null);
  const [showWishlist, setShowWishlist] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [requestView, setRequestView] = useState("active");
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [accountRole, setAccountRole] = useState("student");
  const [signupRole, setSignupRole] = useState("student");
  const [providerVerificationForm, setProviderVerificationForm] = useState({
    ...EMPTY_MANUAL_VERIFICATION,
  });
  const [showProviderDashboard, setShowProviderDashboard] = useState(false);
  const [providerListings, setProviderListings] = useState([]);
  const [providerMessage, setProviderMessage] = useState("");
  const [providerSaving, setProviderSaving] = useState(false);
  const [providerFurniture, setProviderFurniture] = useState("");
  const [providerFacilities, setProviderFacilities] = useState("");
  const [adminChecking, setAdminChecking] = useState(true);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [adminTab, setAdminTab] = useState("overview");
  const [visitRequests, setVisitRequests] = useState([]);
  const [studentRequests, setStudentRequests] = useState([]);
  const [showMyRequests, setShowMyRequests] = useState(false);
  const [legalModalType, setLegalModalType] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [emailVerifiedState, setEmailVerifiedState] = useState(false);
  const [verificationCooldown, setVerificationCooldown] = useState(0);
  const [verificationResending, setVerificationResending] = useState(false);
  const [verificationRefreshing, setVerificationRefreshing] = useState(false);
  const [verificationStatusMsg, setVerificationStatusMsg] = useState("");
  const [verificationErrorMsg, setVerificationErrorMsg] = useState("");
  const [verificationSuccessMsg, setVerificationSuccessMsg] = useState("");
  const [providerVerifications, setProviderVerifications] = useState([]);
  const [listingPrivateById, setListingPrivateById] = useState({});
  const handledActionCodeRef = useRef(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [listingSaving, setListingSaving] = useState(false);
  const [editingListingId, setEditingListingId] = useState(null);
  const [listingForm, setListingForm] = useState({
    name: "", location: "Palampur", institution: "Sri Sai University",
    type: "Girls PG", rent: "", image: "", description: "", bathroom: "Attached",
    meals: "", furnished: "", furnitureDetails: "", beds: "", imageUrls: "", facilities: "", availability: "Available",
  });
  useEffect(() => {
    const isNight = theme === "night";
    document.documentElement.classList.toggle("dark", isNight);
    document.documentElement.style.colorScheme = isNight ? "dark" : "light";
    try {
      window.localStorage.setItem("stayhunt-theme", theme);
    } catch {
      // Ignore storage write errors in private mode
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isNight ? "#1c120e" : "#faf5ed");
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === "night" ? "light" : "night"));
  }

  const isEmailVerified = Boolean(currentUser && (emailVerifiedState || currentUser.emailVerified));

  useEffect(() => {
    if (!auth) {
      return undefined;
    }
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setCurrentUser(user);
        setEmailVerifiedState(Boolean(user?.emailVerified));
        setAuthReady(true);
      },
      (err) => {
        console.error("Firebase auth state listener error:", err);
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, []);

  // Cooldown countdown timer for Resend Verification Email
  useEffect(() => {
    if (verificationCooldown <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setVerificationCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [verificationCooldown]);

  function clearStayUrlParam() {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("stay")) {
        url.searchParams.delete("stay");
        const nextUrl = `${url.pathname}${url.search}${url.hash}`;
        window.history.replaceState({}, document.title, nextUrl);
      }
    } catch {
      // Ignore history update failures
    }
  }

  function closeStayDetails() {
    closeWithAnimation("stay", () => {
      setSelectedStay(null);
      if (sharedStayId) {
        setSharedStayId("");
        clearStayUrlParam();
      }
    });
  }

  // Handle unavailable shared stay links for logged-in verified users without synchronous setState
  useEffect(() => {
    if (!sharedStayId || !currentUser || !isEmailVerified || loading || stays.length === 0) {
      return undefined;
    }
    const exists = stays.some((item) => item.id === sharedStayId);
    if (exists) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setSharedStayId("");
      clearStayUrlParam();
      showToast("This shared accommodation link is unavailable or no longer listed.");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [sharedStayId, currentUser, isEmailVerified, loading, stays]);

  async function handleShareReady(stay) {
    if (!stay) return;
    const shareUrl = buildStayShareUrl(stay.id);
    const shareText = buildStayShareMessage(stay, shareUrl);
    const title = `${stay.name || stay.title || "Accommodation"} · StayHunt`;

    // Prefer native Web Share API where supported and allowed
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: shareText, url: shareUrl });
        showToast("Shared!");
        return;
      } catch (err) {
        if (err?.name === "AbortError") {
          // User closed the native share sheet intentionally
          return;
        }
        // Gesture expired after animation or unsupported in iframe — fall through to modal
      }
    }

    setShareModalStay(stay);
  }

  // Handle Firebase email verification links (?mode=verifyEmail&oobCode=...) gracefully
  useEffect(() => {
    if (!auth || handledActionCodeRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const oobCode = params.get("oobCode");
    if (mode !== "verifyEmail" || !oobCode) return;

    handledActionCodeRef.current = true;

    // Strip query params so refreshing doesn't re-submit a single-use code
    const cleanUrl = `${window.location.pathname}${window.location.hash || ""}`;
    window.history.replaceState({}, document.title, cleanUrl);

    (async () => {
      try {
        await applyActionCode(auth, oobCode);
        if (auth.currentUser) {
          await auth.currentUser.reload();
          if (auth.currentUser.emailVerified) {
            await auth.currentUser.getIdToken(true);
          }
          setEmailVerifiedState(Boolean(auth.currentUser.emailVerified));
          setCurrentUser(auth.currentUser);
          if (auth.currentUser.emailVerified && db) {
            setDoc(
              doc(db, "users", auth.currentUser.uid),
              { emailVerifiedAt: serverTimestamp(), updatedAt: serverTimestamp() },
              { merge: true }
            ).catch(() => {});
          }
          setVerificationSuccessMsg("Email verified! Welcome to StayHunt.");
          setVerificationErrorMsg("");
        } else {
          setAuthMode("login");
          setAuthMessage(
            "Your email address has been verified! Please log in normally to continue."
          );
          setAuthError("");
        }
      } catch (err) {
        console.error("Email verification action error:", err);
        const code = err?.code || "";
        const friendly =
          code === "auth/expired-action-code"
            ? "This verification link has expired. Please request a new verification email."
            : code === "auth/invalid-action-code"
              ? "This verification link is invalid or has already been used. If you already verified, try logging in or refreshing your status."
              : "Could not verify your email with that link. Please request a new verification email.";

        if (auth.currentUser) {
          try {
            await auth.currentUser.reload();
            if (auth.currentUser.emailVerified) {
              setEmailVerifiedState(true);
              setVerificationSuccessMsg("Your account is already verified!");
              return;
            }
          } catch {
            // Keep showing the friendly link message
          }
          setVerificationErrorMsg(friendly);
        } else {
          setAuthMode("login");
          setAuthError(friendly);
        }
      }
    })();
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [stays.length, showWishlist, loading, showWelcomeIntro, authReady, currentUser]);

  useEffect(() => () => {
    window.clearTimeout(toastTimerRef.current);
    window.clearTimeout(modalCloseTimerRef.current);
  }, []);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 420);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  function showToast(message) {
    setToastMessage(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(""), 3200);
  }

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      if (!currentUser || !isEmailVerified || !db) {
        setIsAdmin(false);
        setAccountRole("student");
        setAdminChecking(false);
        setShowAdminDashboard(false);
        setShowProviderDashboard(false);
        setProviderListings([]);
        return;
      }

      setAdminChecking(true);
      try {
        // Check the existing admins/{uid} record first. Admin access must
        // not depend on whether a users/{uid} profile document exists.
        const adminSnap = await getDoc(doc(db, "admins", currentUser.uid));
        const adminUser = adminSnap.exists() && adminSnap.data().role === "admin";

        if (active && adminUser) {
          setIsAdmin(true);
          setAccountRole("admin");
          setShowProviderDashboard(false);
          return;
        }

        if (active) setIsAdmin(false);
        const profileSnap = await getDoc(doc(db, "users", currentUser.uid));
        if (active) {
          setAccountRole(profileSnap.exists() ? (profileSnap.data().role || "student") : "student");
        }
      } catch (err) {
        console.error("Role verification failed:", err);
        if (active) {
          // Keep the existing admin document as the source of truth.
          setIsAdmin(false);
          setAccountRole("student");
        }
      } finally {
        if (active) setAdminChecking(false);
      }
    }

    void verifyAdmin();
    return () => { active = false; };
  }, [currentUser, isEmailVerified]);

  useEffect(() => {
    if (!currentUser || !isEmailVerified || !db || isAdmin || accountRole !== "provider") {
      return undefined;
    }
    const providerQuery = query(collection(db, "listings"), where("ownerUid", "==", currentUser.uid));
    const unsubscribe = onSnapshot(providerQuery, (snapshot) => {
      setProviderListings(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    }, (err) => {
      console.error("Provider listings loading failed:", err);
      setProviderMessage("Could not load your listings. Please check your Firestore rules.");
    });
    return unsubscribe;
  }, [currentUser, isEmailVerified, isAdmin, accountRole]);

  useEffect(() => {
    if (!currentUser || !isEmailVerified || !db || isAdmin) {
      return undefined;
    }

    const studentRequestsQuery = query(
      collection(db, "visitRequests"),
      where("studentId", "==", currentUser.uid)
    );
    const unsubscribe = onSnapshot(
      studentRequestsQuery,
      (snapshot) => {
        const requests = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        requests.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || 0;
          const bTime = b.createdAt?.toMillis?.() || 0;
          return bTime - aTime;
        });
        setStudentRequests(requests);
      },
      (err) => {
        console.error("Student visit requests loading failed:", err);
      }
    );
    return unsubscribe;
  }, [currentUser, isEmailVerified, isAdmin]);

  useEffect(() => {
    if (!isAdmin || !isEmailVerified || !showAdminDashboard || !db) return undefined;

    const requestsQuery = query(
      collection(db, "visitRequests"),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(
      requestsQuery,
      (snapshot) => {
        setVisitRequests(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      },
      (err) => {
        console.error("Visit requests loading failed:", err);
        setAdminMessage("Could not load visit requests. Check Firestore rules.");
      }
    );

    return unsubscribe;
  }, [isAdmin, isEmailVerified, showAdminDashboard]);

  useEffect(() => {
    if (!isAdmin || !isEmailVerified || !showAdminDashboard || !db) return undefined;

    const verificationsQuery = query(collection(db, "providerVerifications"));
    const unsubscribe = onSnapshot(
      verificationsQuery,
      (snapshot) => {
        const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        items.sort((a, b) => {
          const aTime = a.submittedAt?.toMillis?.() || a.updatedAt?.toMillis?.() || 0;
          const bTime = b.submittedAt?.toMillis?.() || b.updatedAt?.toMillis?.() || 0;
          return bTime - aTime;
        });
        setProviderVerifications(items);
      },
      (err) => {
        console.error("Provider verifications loading failed:", err);
        setAdminMessage("Could not load provider verifications. Check Firestore rules.");
      }
    );

    return unsubscribe;
  }, [isAdmin, isEmailVerified, showAdminDashboard]);

  useEffect(() => {
    if (!isAdmin || !isEmailVerified || !showAdminDashboard || !db) return undefined;

    const privateListingsQuery = query(collection(db, "listingPrivate"));
    const unsubscribe = onSnapshot(
      privateListingsQuery,
      (snapshot) => {
        const nextMap = {};
        snapshot.docs.forEach((item) => {
          nextMap[item.id] = item.data();
        });
        setListingPrivateById(nextMap);
      },
      (err) => {
        console.error("Private listing metadata loading failed:", err);
      }
    );

    return unsubscribe;
  }, [isAdmin, isEmailVerified, showAdminDashboard]);

  useEffect(() => {
    let cancelled = false;

    async function loadUserWishlist() {
      if (!currentUser || !isEmailVerified || !db) {
        setWishlist([]);
        setWishlistReady(true);
        return;
      }
      if (!cancelled) setWishlistReady(false);

      try {
        const wishlistRef = doc(db, "wishlists", currentUser.uid);
        const snapshot = await getDoc(wishlistRef);
        if (!cancelled) {
          setWishlist(snapshot.exists() ? snapshot.data().listingIds || [] : []);
          setWishlistReady(true);
        }
      } catch (err) {
        console.error("Wishlist loading error:", err);
        if (!cancelled) { setWishlist([]); setWishlistReady(true); }
      }
    }

    void loadUserWishlist();
    return () => { cancelled = true; };
  }, [currentUser, isEmailVerified]);

  async function handleEmailAuth(event) {
    event.preventDefault();
    if (!auth || !db) {
      setAuthError(
        firebaseInitError ||
          "Firebase is not configured. Add your VITE_FIREBASE_* environment variables to enable sign in."
      );
      return;
    }
    setAuthError("");
    setAuthMessage("");
    setVerificationErrorMsg("");
    setVerificationStatusMsg("");
    setVerificationSuccessMsg("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const requestedRole = authMode === "signup" ? String(formData.get("accountRole") || "student") : "student";

    if (authMode === "signup" && (!acceptedTerms || !acceptedPrivacy)) {
      setAuthError(
        "Please read and accept both the Terms & Conditions and the Privacy Policy before creating an account."
      );
      return;
    }

    if (authMode === "signup" && requestedRole === "provider") {
      const verificationError = validateManualVerificationForm(providerVerificationForm);
      if (verificationError) {
        setAuthError(verificationError);
        return;
      }
    }

    setAuthLoading(true);
    try {
      if (authMode === "signup") {
        const role = requestedRole === "provider" ? "provider" : "student";
        const credential = await createUserWithEmailAndPassword(auth, email, password);

        await setDoc(doc(db, "users", credential.user.uid), {
          email,
          role,
          termsAccepted: true,
          termsAcceptedAt: serverTimestamp(),
          termsVersion: LEGAL_VERSIONS.terms,
          privacyAccepted: true,
          privacyAcceptedAt: serverTimestamp(),
          privacyVersion: LEGAL_VERSIONS.privacy,
          ...(role === "provider" ? { verificationStatus: "Pending" } : {}),
          createdAt: serverTimestamp(),
        });

        if (role === "provider") {
          const cleanedVerification = sanitizeManualVerificationPayload(
            providerVerificationForm
          );
          try {
            await setDoc(doc(db, "providerVerifications", credential.user.uid), {
              providerUid: credential.user.uid,
              providerEmail: email,
              verificationMethod: "manual",
              ...cleanedVerification,
              consentGiven: true,
              consentAt: serverTimestamp(),
              consentVersion: LEGAL_VERSIONS.privacy,
              status: "Pending",
              reviewNote: "",
              submittedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (pvErr) {
            console.warn(
              "Manual verification record could not be saved during signup; provider can resubmit in dashboard:",
              pvErr
            );
          }
          setProviderVerificationForm({ ...EMPTY_MANUAL_VERIFICATION });
        }

        try {
          await sendEmailVerification(credential.user);
          setVerificationSuccessMsg(
            "Verification email sent! Open the link in your inbox, then refresh your status."
          );
          setVerificationCooldown(60);
        } catch (verifyErr) {
          console.error("Initial verification email send failed:", verifyErr);
          setVerificationErrorMsg(
            verifyErr?.code === "auth/too-many-requests"
              ? "Too many verification emails requested. Please wait a minute and try Resend Verification Email."
              : "Your account was created, but we couldn't send the verification email yet. Please press Resend Verification Email."
          );
        }

        setAccountRole(role);
        setEmailVerifiedState(Boolean(credential.user.emailVerified));
        setAcceptedTerms(false);
        setAcceptedPrivacy(false);
      } else {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        setEmailVerifiedState(Boolean(credential.user.emailVerified));
        if (!credential.user.emailVerified) {
          setVerificationStatusMsg(
            "Your email address is not verified yet. Please verify using the link sent to your inbox, or resend a fresh link below."
          );
        } else {
          setAuthMessage("You are logged in!");
        }
      }
      setShowWelcomeIntro(false);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      console.error("Authentication error:", err);
      const messages = {
        "auth/email-already-in-use": "This email already has an account. Please log in.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/invalid-credential": "Email or password is incorrect.",
        "auth/user-not-found": "No account found. Please sign up first.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
        "auth/operation-not-allowed": "Enable Email/Password in Firebase Authentication settings.",
      };
      setAuthError(messages[err.code] || err.message || "Could not complete authentication.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!auth?.currentUser || verificationResending || verificationCooldown > 0) return;
    setVerificationResending(true);
    setVerificationErrorMsg("");
    setVerificationStatusMsg("");
    setVerificationSuccessMsg("");
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        setEmailVerifiedState(true);
        setCurrentUser(auth.currentUser);
        setVerificationSuccessMsg("Your email is already verified!");
        return;
      }
      await sendEmailVerification(auth.currentUser);
      setVerificationSuccessMsg(
        "A fresh verification link has been sent to your inbox."
      );
      setVerificationCooldown(60);
    } catch (err) {
      console.error("Resend verification email error:", err);
      setVerificationErrorMsg(
        err?.code === "auth/too-many-requests"
          ? "Please wait a moment before requesting another verification email."
          : err?.message || "Could not resend verification email right now."
      );
    } finally {
      setVerificationResending(false);
    }
  }

  async function handleRefreshVerificationStatus() {
    if (!auth?.currentUser || verificationRefreshing) return;
    setVerificationRefreshing(true);
    setVerificationErrorMsg("");
    setVerificationStatusMsg("");
    setVerificationSuccessMsg("");
    try {
      await auth.currentUser.reload();
      const verified = Boolean(auth.currentUser.emailVerified);
      if (verified) {
        await auth.currentUser.getIdToken(true);
      }
      setEmailVerifiedState(verified);
      setCurrentUser(auth.currentUser);
      if (verified) {
        if (db) {
          setDoc(
            doc(db, "users", auth.currentUser.uid),
            { emailVerifiedAt: serverTimestamp(), updatedAt: serverTimestamp() },
            { merge: true }
          ).catch(() => {});
        }
        showToast("Email verified! Welcome to StayHunt.");
        window.scrollTo({ top: 0, behavior: "auto" });
      } else {
        setVerificationStatusMsg(
          "We haven't detected verification yet. Please click the link in your email inbox (check Spam/Promotions too), then refresh again."
        );
      }
    } catch (err) {
      console.error("Refresh verification status error:", err);
      setVerificationErrorMsg(
        err?.code === "auth/user-token-expired"
          ? "Your session expired. Please sign out and log in again."
          : "Could not check verification status. Please check your connection and try again."
      );
    } finally {
      setVerificationRefreshing(false);
    }
  }

  async function handleLogout() {
    try {
      if (auth) await signOut(auth);
      setCurrentUser(null);
      setEmailVerifiedState(false);
      setShowProfile(false);
      setShowProviderDashboard(false);
      setShowAdminDashboard(false);
      setShowMyRequests(false);
      setShowWishlist(false);
      setShowWelcomeIntro(false);
      setAuthMode("login");
      setAuthError("");
      setAuthMessage("");
      setAcceptedTerms(false);
      setAcceptedPrivacy(false);
      setVerificationErrorMsg("");
      setVerificationStatusMsg("");
      setVerificationSuccessMsg("");
      setVerificationCooldown(0);
      setProviderVerificationForm({ ...EMPTY_MANUAL_VERIFICATION });
      setProviderVerifications([]);
      setListingPrivateById({});
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      console.error("Logout error:", err);
      setAuthError("Could not log out. Please try again.");
    }
  }

  function handleExploreStayHunt() {
    setAuthError("");
    setAuthMessage("");
    setShowWelcomeIntro(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openAuth(mode = "login") {
    setAuthMode(mode);
    setAuthError("");
    setAuthMessage("");
    setShowWelcomeIntro(false);
  }

  async function loadListings(includeAllOverride) {
    if (!isEmailVerified) {
      setStays([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError("");

      const data = await getFirestoreListings({
        includeAll: typeof includeAllOverride === "boolean" ? includeAllOverride : isAdmin,
      });
      setStays(data);
    } catch (err) {
      console.error("Firestore loading error:", err);
      setError(
        "Listings not loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
      if (!isEmailVerified) {
        if (!cancelled) {
          setStays([]);
          setLoading(false);
          setError("");
        }
        return;
      }

      if (adminChecking) {
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getFirestoreListings({ includeAll: isAdmin });
        if (!cancelled) {
          setStays(data);
        }
      } catch (err) {
        console.error("Firestore loading error:", err);
        if (!cancelled) {
          setError(
            "Listings not loaded."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchListings();

    return () => {
      cancelled = true;
    };
  }, [isEmailVerified, adminChecking, isAdmin]);

  const filteredStays = useMemo(() => {
    return stays.filter((stay) => {
      const normalizedStatus = typeof stay.status === "string" ? stay.status.trim() : "";
      if (normalizedStatus && normalizedStatus !== "Approved") return false;
      const name = String(stay.name || stay.title || "");
      const location = String(stay.location || "Palampur").trim();
      const college = String(stay.institution || "").trim();
      const type = String(stay.type || stay.roomType || "").trim();
      const { facilityItems } = splitFurnishingAndFacilities(stay);

      const rent = Number(stay.rent ?? stay.price ?? 0);

      const matchesSearch = name.toLowerCase().includes(search.trim().toLowerCase());
      const matchesInstitution =
        institution === "All institutions" || college.toLowerCase() === institution.toLowerCase();
      const matchesLocation =
        locationFilter === "All locations" || location.toLowerCase() === locationFilter.toLowerCase();

      const matchesType =
        roomType === "All types" || type.toLowerCase() === roomType.toLowerCase();

      const matchesRent = rent <= Number(maxRent);

      const matchesWifi =
        !wifiOnly ||
        facilityItems.some((facility) => {
          const lower = String(facility).toLowerCase();
          return lower.includes("wi-fi") || lower.includes("wifi");
        });

      const mealsLower = String(stay.meals || "").toLowerCase();
      const matchesMeals =
        !mealsOnly ||
        stay.meals === true ||
        (!mealsLower.includes("not") &&
          (mealsLower.includes("available") || mealsLower.includes("meal") || mealsLower.includes("yes")));

      return (
        matchesSearch &&
        matchesInstitution &&
        matchesLocation &&
        matchesType &&
        matchesRent &&
        matchesWifi &&
        matchesMeals
      );
    });
  }, [
    stays,
    search,
    institution,
    locationFilter,
    roomType,
    maxRent,
    wifiOnly,
    mealsOnly,
  ]);

  async function toggleWishlist(id) {
    if (!currentUser || !isEmailVerified) {
      openAuth("login");
      setAuthError(
        currentUser ? "Please verify your email address to use your wishlist." : "Please log in to use your wishlist."
      );
      return;
    }
    if (!db) {
      showToast("Firebase is not configured yet.");
      return;
    }
    if (!wishlistReady) {
      showToast("Your wishlist is still loading. Please try again in a moment.");
      return;
    }

    const wasSaved = wishlist.includes(id);
    const updated = wasSaved ? wishlist.filter((item) => item !== id) : [...wishlist, id];
    try {
      await setDoc(doc(db, "wishlists", currentUser.uid), { listingIds: updated }, { merge: true });
      setWishlist(updated);
      if (!wasSaved) { setHeartPopId(id); showToast("Added to your wishlist!"); }
      else setHeartPopId(null);
    } catch (err) {
      console.error("Wishlist saving error:", err);
      showToast("Wishlist could not be saved. Please check your connection and Firebase rules.");
    }
  }

  async function createProviderListing(event) {
    event.preventDefault();
    if (!currentUser || !isEmailVerified || !db || accountRole !== "provider" || isAdmin) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const rent = Number(form.get("rent"));
    if (!name || !Number.isFinite(rent) || rent <= 0) {
      setProviderMessage("Please enter a property name and a valid monthly rent.");
      return;
    }
    setProviderSaving(true);
    setProviderMessage("");
    const mainImage = String(form.get("image") || "").trim();
    const images = [mainImage, ...String(form.get("images") || "").split(/[\n,]+/).map((item) => item.trim())].filter((item, index, list) => item && list.indexOf(item) === index);
    const bathroom = String(form.get("bathroom") || "Attached").trim();
    const { furnitureItems, facilityItems } = splitFurnishingAndFacilities({
      furnitureDetails: providerFurniture,
      facilities: providerFacilities,
      bathroom,
    });
    try {
      const listingRef = await addDoc(collection(db, "listings"), {
        name,
        location: String(form.get("location") || "Palampur").trim(),
        institution: String(form.get("institution") || "").trim(),
        type: String(form.get("type") || "Private Room"),
        rent,
        image: images[0] || "",
        images,
        beds: String(form.get("beds") || "").trim(),
        bathroom,
        furnished: String(form.get("furnished") || ""),
        furnitureDetails: furnitureItems,
        facilities: facilityItems,
        meals: String(form.get("meals") || ""),
        description: String(form.get("description") || "").trim(),
        availability: "Available",
        ownerUid: currentUser.uid,
        status: "Pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      // Keep provider contact email out of public listing documents.
      await setDoc(doc(db, "listingPrivate", listingRef.id), {
        listingId: listingRef.id,
        ownerUid: currentUser.uid,
        ownerEmail: currentUser.email || "",
        createdAt: serverTimestamp(),
      });
      event.currentTarget.reset();
      setProviderFurniture("");
      setProviderFacilities("");
      setProviderMessage("Your listing was submitted for admin approval. It will appear publicly after approval.");
      await loadListings(false);
    } catch (err) {
      console.error("Provider listing submission failed:", err);
      setProviderMessage("Could not submit listing. Check Firestore permissions and try again.");
    } finally {
      setProviderSaving(false);
    }
  }

  async function updateProviderAvailability(listingId, availability) {
    if (!currentUser || !isEmailVerified || !db || accountRole !== "provider") return;
    try {
      await updateDoc(doc(db, "listings", listingId), { availability, updatedAt: serverTimestamp() });
      setProviderMessage("Availability updated.");
    } catch (err) {
      console.error("Provider availability update failed:", err);
      setProviderMessage("Could not update availability. Check Firestore rules.");
    }
  }

  async function reviewProviderListing(listingId, status) {
    if (!isAdmin || !db) return;
    try {
      await updateDoc(doc(db, "listings", listingId), { status, reviewedAt: serverTimestamp(), updatedAt: serverTimestamp() });
      setAdminMessage(status === "Approved" ? "Listing approved and published." : "Listing rejected.");
      await loadListings();
    } catch (err) {
      console.error("Listing review failed:", err);
      setAdminMessage("Could not review listing. Check Firestore rules.");
    }
  }

  function resetListingForm() {
    setEditingListingId(null);
    setListingForm({
      name: "", location: "Palampur", institution: "Sri Sai University",
      type: "Girls PG", rent: "", image: "", description: "", bathroom: "Attached",
      meals: "", furnished: "", furnitureDetails: "", beds: "", imageUrls: "", facilities: "", availability: "Available",
    });
  }

  function startEditListing(stay) {
    const { furnitureItems, facilityItems } = splitFurnishingAndFacilities(stay);
    setEditingListingId(stay.id);
    setListingForm({
      name: stay.name || stay.title || "",
      location: stay.location || "Palampur",
      institution: stay.institution || "",
      type: stay.type || stay.roomType || "Girls PG",
      rent: String(stay.rent ?? stay.price ?? ""),
      image: stay.image || stay.imageUrl || "",
      description: stay.description || "",
      bathroom: stay.bathroom || "Attached",
      meals: stay.meals === true ? "Available" : String(stay.meals || ""),
      furnished: stay.furnished || "",
      furnitureDetails: furnitureItems.join(", "),
      beds: String(stay.beds || ""),
      imageUrls: Array.isArray(stay.images) ? stay.images.join("\n") : "",
      facilities: facilityItems.join(", "),
      availability: stay.availability || "Available",
    });
    setAdminTab("listings");
    setAdminMessage("");
  }

  async function saveListing(event) {
    event.preventDefault();
    if (!isAdmin || !db) return;
    setListingSaving(true);
    setAdminMessage("");
    const { furnitureItems, facilityItems } = splitFurnishingAndFacilities({
      furnitureDetails: listingForm.furnitureDetails,
      facilities: listingForm.facilities,
      bathroom: listingForm.bathroom,
    });
    const combinedImages = [
      listingForm.image.trim(),
      ...listingForm.imageUrls.split(/[\n,]+/).map((value) => value.trim()),
    ].filter((value, index, array) => value && array.indexOf(value) === index);

    const payload = {
      name: listingForm.name.trim(),
      location: listingForm.location.trim(),
      institution: listingForm.institution.trim(),
      type: listingForm.type,
      rent: Number(listingForm.rent),
      image: combinedImages[0] || "",
      images: combinedImages,
      description: listingForm.description.trim(),
      bathroom: listingForm.bathroom || "Attached",
      meals: listingForm.meals,
      furnished: listingForm.furnished,
      furnitureDetails: furnitureItems,
      beds: listingForm.beds.trim(),
      facilities: facilityItems,
      availability: listingForm.availability,
      status: "Approved",
      ownerUid: currentUser.uid,
      updatedAt: serverTimestamp(),
    };

    try {
      const isCurated = String(editingListingId || "").startsWith("curated-");
      if (editingListingId && !isCurated) {
        await updateDoc(doc(db, "listings", editingListingId), payload);
        setAdminMessage("Listing updated successfully.");
      } else {
        await addDoc(collection(db, "listings"), { ...payload, createdAt: serverTimestamp() });
        setAdminMessage(isCurated ? "Curated listing saved to your database." : "New listing added successfully.");
      }
      resetListingForm();
      await loadListings();
    } catch (err) {
      console.error("Saving listing failed:", err);
      setAdminMessage("Could not save listing. Check that Firestore rules are published and your account is admin.");
    } finally {
      setListingSaving(false);
    }
  }

  async function removeListing(listingId) {
    if (!isAdmin || !window.confirm("Delete this listing permanently?")) return;
    if (String(listingId).startsWith("curated-")) {
      setStays((prev) => prev.filter((item) => item.id !== listingId));
      setAdminMessage("Listing hidden from active view.");
      return;
    }
    if (!db) return;
    try {
      await deleteDoc(doc(db, "listings", listingId));
      deleteDoc(doc(db, "listingPrivate", listingId)).catch(() => {});
      setAdminMessage("Listing deleted.");
      await loadListings(true);
    } catch (err) {
      console.error("Deleting listing failed:", err);
      setAdminMessage("Could not delete listing. Check Firestore permissions.");
    }
  }

  async function updateVisitRequest(requestId, status) {
    if (!isAdmin || !db) return;
    try {
      await updateDoc(doc(db, "visitRequests", requestId), {
        status,
        reviewedAt: serverTimestamp(),
      });
      setAdminMessage(status === "Archived" ? "Rejected request archived. You can find it in Archived requests." : `Visit request ${status.toLowerCase()}.`);
    } catch (err) {
      console.error("Updating visit request failed:", err);
      setAdminMessage("Could not update request. Check Firestore permissions.");
    }
  }

  async function closeStudentRequest(requestId) {
    if (!currentUser || !db || isAdmin) return;
    try {
      await updateDoc(doc(db, "visitRequests", requestId), {
        status: "Closed",
        closedAt: serverTimestamp(),
      });
      showToast("Request closed.");
    } catch (err) {
      console.error("Closing student request failed:", err);
      showToast("Could not close this request. Check Firestore permissions.");
    }
  }

  async function deleteStudentRequest(requestId) {
    if (!currentUser || !db || isAdmin || !window.confirm("Delete this request permanently?")) return;
    try {
      await deleteDoc(doc(db, "visitRequests", requestId));
      showToast("Request deleted.");
    } catch (err) {
      console.error("Deleting student request failed:", err);
      showToast("Could not delete this request. Check Firestore permissions.");
    }
  }

  async function closeAdminRequest(requestId) {
    if (!isAdmin || !db) return;
    try {
      await updateDoc(doc(db, "visitRequests", requestId), {
        status: "Closed",
        closedAt: serverTimestamp(),
      });
      setAdminMessage("Visit request closed.");
    } catch (err) {
      console.error("Closing admin request failed:", err);
      setAdminMessage("Could not close request. Check Firestore permissions.");
    }
  }

  async function deleteAdminRequest(requestId) {
    if (!isAdmin || !db || !window.confirm("Permanently delete this old visit request? This cannot be undone.")) return;
    try {
      await deleteDoc(doc(db, "visitRequests", requestId));
      setAdminMessage("Visit request permanently deleted.");
    } catch (err) {
      console.error("Deleting admin request failed:", err);
      setAdminMessage("Could not delete request. Check Firestore permissions.");
    }
  }

  function resetFilters() {
    setSearch("");
    setInstitution("All institutions");
    setLocationFilter("All locations");
    setRoomType("All types");
    setMaxRent("10000");
    setWifiOnly(false);
    setMealsOnly(false);
  }

  const displayedStays = showWishlist
    ? stays.filter((stay) => wishlist.includes(stay.id))
    : filteredStays;

  function openStays() {
    setShowWishlist(false);
    setMobileMenuOpen(false);
    setShowAdminDashboard(false);
    requestAnimationFrame(() => document.getElementById("stays")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
  }

  function openWishlist() {
    if (!currentUser || !isEmailVerified) {
      openAuth("login");
      setAuthError(
        currentUser ? "Please verify your email address to view your wishlist." : "Please log in to view your wishlist."
      );
      return;
    }
    setShowWishlist(true);
    setMobileMenuOpen(false);
    requestAnimationFrame(() => document.getElementById("stays")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
  }

  async function handleBookingSubmit(event) {
    event.preventDefault();
    if (bookingSubmittingRef.current) return;
    if (!currentUser || !isEmailVerified || !db) {
      setBookingStay(null);
      if (!currentUser) openAuth("login");
      setAuthError(
        !db
          ? "Firebase is not configured yet."
          : currentUser
            ? "Please verify your email address before sending a visit request."
            : "Please log in before sending a visit request."
      );
      return;
    }
    if (!bookingStay) return;

    const form = new FormData(event.currentTarget);
    const visitorName = String(form.get("visitorName") || "").trim();
    const visitorPhone = String(form.get("visitorPhone") || "").trim();
    const visitDate = String(form.get("visitDate") || "");
    if (!visitorName || !visitorPhone || !visitDate) {
      setBookingError("Please complete all fields.");
      return;
    }

    bookingSubmittingRef.current = true;
    setBookingSubmitting(true);
    setBookingError("");
    try {
      const existingQuery = query(
        collection(db, "visitRequests"),
        where("studentId", "==", currentUser.uid),
        where("listingId", "==", bookingStay.id),
        where("status", "==", "Pending")
      );
      const existingSnapshot = await getDocs(existingQuery);
      const legacyPending = studentRequests.some((request) =>
        request.listingId === bookingStay.id && (!request.status || request.status === "Pending")
      );
      if (!existingSnapshot.empty || legacyPending) {
        setBookingError("You already have a pending visit request for this stay.");
        return;
      }

      await addDoc(collection(db, "visitRequests"), {
        listingId: bookingStay.id,
        listingName: bookingStay.name || bookingStay.title || "Stay",
        studentId: currentUser.uid,
        studentEmail: currentUser.email || "",
        studentName: visitorName,
        phone: visitorPhone,
        visitDate,
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      setBookingMessage("Your visit request has been sent successfully. You can check its status after the admin reviews it.");
      try {
        confetti({ particleCount: 85, spread: 65, origin: { y: 0.65 } });
      } catch (confettiError) {
        console.warn("Confetti animation unavailable:", confettiError);
      }
    } catch (err) {
      console.error("Visit request submission failed:", err);
      setBookingError("The request could not be sent. Please check your connection and Firestore rules, then try again.");
    } finally {
      bookingSubmittingRef.current = false;
      setBookingSubmitting(false);
    }
  }

  function closeWithAnimation(modalName, finishClose) {
    setClosingModal(modalName);
    window.clearTimeout(modalCloseTimerRef.current);
    modalCloseTimerRef.current = window.setTimeout(() => {
      finishClose();
      setClosingModal(null);
    }, 180);
  }

  function cycleCardPhoto(stayId, total, delta, event) {
    event.stopPropagation();
    setCardPhotoIndex((prev) => ({
      ...prev,
      [stayId]: (((prev[stayId] ?? 0) + delta) % total + total) % total,
    }));
  }

  function setCardPhoto(stayId, index, event) {
    event.stopPropagation();
    setCardPhotoIndex((prev) => ({ ...prev, [stayId]: index }));
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#faf5ed] text-[#2a1b14] transition-colors duration-300 dark:bg-[#1c120e] dark:text-[#faf3e8]">
      <style>{`
        html, body, #root { max-width: 100%; overflow-x: clip; scroll-behavior: smooth; background-color: #faf5ed; transition: background-color .4s ease, color .35s ease; }
        html.dark, html.dark body, html.dark #root { background-color: #1c120e; }
        img { max-width: 100%; } button, a { -webkit-tap-highlight-color: transparent; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes floatPhoto { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes driftCloud { from { transform: translateX(-14vw); } to { transform: translateX(112vw); } }
        @keyframes heartPop { 0% { transform: scale(1); } 45% { transform: scale(1.38); } 100% { transform: scale(1); } }
        @keyframes backdropIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes backdropOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes modalIn { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes modalOut { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(10px) scale(.97); } }
        @keyframes emptyHeartFloat { 0%,100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-7px) rotate(4deg); } }
        @keyframes softPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(194,65,12,.12); } 50% { box-shadow: 0 0 0 12px rgba(194,65,12,0); } }
        @keyframes warmGradientShift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes cozyWashDrift { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(2.5vw,2vh,0) scale(1.06); } }
        @keyframes sparkleDrift { 0%,100% { opacity: 0.3; transform: translateY(14px) scale(0.85); } 50% { opacity: 0.9; transform: translateY(-18px) scale(1.2); } }
        @keyframes nightStarTwinkle { 0%,100% { opacity: 0.32; transform: translateY(8px) scale(0.84); } 50% { opacity: 1; transform: translateY(-10px) scale(1.24); } }
        @keyframes themeIconSpin { from { transform: rotate(-28deg) scale(0.82); } to { transform: rotate(0deg) scale(1); } }
        @keyframes dashFlow { to { stroke-dashoffset: -48; } }
        @keyframes pinBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes pinPulse { 0% { opacity: 0.6; transform: scale(0.8); } 100% { opacity: 0; transform: scale(1.9); } }
        @keyframes puppyWalkBob { 0%,100% { transform: translate(70px, 18px) rotate(-0.7deg); } 50% { transform: translate(70px, 14.5px) rotate(0.7deg); } }
        @keyframes puppyLegA { 0%,100% { transform: rotate(-16deg); } 50% { transform: rotate(16deg); } }
        @keyframes puppyLegB { 0%,100% { transform: rotate(16deg); } 50% { transform: rotate(-16deg); } }
        @keyframes puppyTailWag { 0%,100% { transform: rotate(-16deg); } 50% { transform: rotate(24deg); } }
        @keyframes puppyEarBob { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(7deg); } }
        @keyframes puppyShadow { 0%,100% { transform: scaleX(1); opacity: 0.85; } 50% { transform: scaleX(0.86); opacity: 0.6; } }
        @keyframes puppyPawFade { 0%,100% { opacity: 0.16; transform: scale(0.9); } 50% { opacity: 0.82; transform: scale(1.06); } }
        @keyframes windowSunShaft { 0%,100% { opacity: 0.72; transform: translate3d(-1.5%, -1%, 0) scale(1); } 50% { opacity: 0.98; transform: translate3d(1.8%, 1%, 0) scale(1.03); } }
        @keyframes windowLampGlow { 0%,100% { opacity: 0.78; transform: scale(0.96); } 50% { opacity: 1; transform: scale(1.06); } }
        @keyframes windowCurtainShimmerL { 0%,100% { opacity: 0.45; transform: translate3d(0, 0, 0) skewX(0deg); } 50% { opacity: 0.85; transform: translate3d(5px, -3px, 0) skewX(-2deg); } }
        @keyframes windowCurtainShimmerR { 0%,100% { opacity: 0.4; transform: translate3d(0, 0, 0) skewX(0deg); } 50% { opacity: 0.8; transform: translate3d(-5px, -2px, 0) skewX(2deg); } }
        @keyframes windowBirdFlight1 {
          0% { opacity: 0; transform: translate3d(-24px, 12px, 0) scale(0.92); }
          15% { opacity: 0.85; }
          50% { opacity: 0.9; transform: translate3d(26px, -8px, 0) scale(1); }
          85% { opacity: 0.75; }
          100% { opacity: 0; transform: translate3d(72px, -22px, 0) scale(0.82); }
        }
        @keyframes windowBirdFlight2 {
          0% { opacity: 0; transform: translate3d(-18px, 8px, 0) scale(0.9); }
          18% { opacity: 0.75; }
          55% { opacity: 0.82; transform: translate3d(22px, -6px, 0) scale(0.98); }
          88% { opacity: 0.6; }
          100% { opacity: 0; transform: translate3d(58px, -18px, 0) scale(0.8); }
        }
        @keyframes windowBirdFlight3 {
          0% { opacity: 0; transform: translate3d(-14px, 6px, 0) scale(0.88); }
          20% { opacity: 0.65; }
          55% { opacity: 0.72; transform: translate3d(18px, -5px, 0) scale(0.95); }
          88% { opacity: 0.5; }
          100% { opacity: 0; transform: translate3d(48px, -14px, 0) scale(0.76); }
        }
        @keyframes windowNightTwinkle { 0%,100% { opacity: 0.35; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.3); } }
        @keyframes windowDustMote { 0%,100% { opacity: 0.2; transform: translate3d(-5px, 11px, 0) scale(0.82); } 50% { opacity: 0.92; transform: translate3d(7px, -13px, 0) scale(1.18); } }
        @keyframes welcomeBtnSparkle { 0%,100% { transform: rotate(0deg) scale(1); } 50% { transform: rotate(16deg) scale(1.16); } }
        @keyframes welcomeBtnArrow { 0%,100% { transform: translateX(0); } 50% { transform: translateX(4px); } }
        .welcome-display-font { font-family: "Bricolage Grotesque", ui-sans-serif, system-ui, -apple-system, sans-serif; }
        .window-sun-shaft { animation: windowSunShaft 8.5s ease-in-out infinite; }
        .window-lamp-glow { animation: windowLampGlow 5.5s ease-in-out infinite; }
        .window-curtain-shimmer-l { animation: windowCurtainShimmerL 7.2s ease-in-out infinite; }
        .window-curtain-shimmer-r { animation: windowCurtainShimmerR 8s ease-in-out infinite; }
        .window-bird-flight-1 { animation: windowBirdFlight1 13s linear -2s infinite; }
        .window-bird-flight-2 { animation: windowBirdFlight2 15.5s linear -6.5s infinite; }
        .window-bird-flight-3 { animation: windowBirdFlight3 17s linear -10s infinite; }
        .window-night-twinkle { animation: windowNightTwinkle 3.8s ease-in-out infinite; }
        .window-dust-mote { animation: windowDustMote 6.4s ease-in-out infinite; }
        .welcome-btn-sparkle { animation: welcomeBtnSparkle 2.8s ease-in-out infinite; }
        .welcome-explore-btn:not(:hover) .welcome-btn-arrow { animation: welcomeBtnArrow 2.4s ease-in-out infinite; }
        .welcome-enter { animation: fadeUp .65s both; }
        .welcome-enter-2 { animation: fadeUp .75s .12s both; }
        .welcome-enter-3 { animation: fadeUp .8s .22s both; }
        .puppy-walk-bob { animation: puppyWalkBob .56s ease-in-out infinite; }
        .puppy-leg-a { animation: puppyLegA .56s ease-in-out infinite; }
        .puppy-leg-b { animation: puppyLegB .56s ease-in-out infinite; }
        .puppy-tail-wag { animation: puppyTailWag .42s ease-in-out infinite; }
        .puppy-ear-bob { animation: puppyEarBob .56s ease-in-out infinite; }
        .puppy-shadow { animation: puppyShadow .56s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .puppy-paw-1 { animation: puppyPawFade 1.12s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .puppy-paw-2 { animation: puppyPawFade 1.12s .56s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes cozyStarBob { 0%,100% { opacity: 0.36; transform: translate3d(0, 10px, 0) scale(0.84) rotate(0deg); } 50% { opacity: 0.96; transform: translate3d(3px, -12px, 0) scale(1.18) rotate(14deg); } }
        @keyframes cozyLeafShadow { 0%,100% { opacity: 0.16; transform: translate3d(0, 0, 0) rotate(0deg); } 50% { opacity: 0.28; transform: translate3d(6px, 4px, 0) rotate(1.4deg); } }
        .cozy-star-bob { animation: cozyStarBob 5.8s ease-in-out infinite; }
        .cozy-leaf-shadow { animation: cozyLeafShadow 9s ease-in-out infinite; }
        .theme-icon-spin { animation: themeIconSpin .28s cubic-bezier(.16,1,.3,1); }
        @keyframes pullCordSway { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
        @keyframes pullCordRecoil {
          0% { transform: rotate(0deg); }
          18% { transform: rotate(7deg); }
          38% { transform: rotate(-5.2deg); }
          58% { transform: rotate(3.2deg); }
          78% { transform: rotate(-1.6deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes pullKnobGlowBurst {
          0% { transform: translate(-50%, -50%) scale(0.75); opacity: 0.4; }
          32% { transform: translate(-50%, -50%) scale(1.38); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 0.55; }
        }
        @keyframes pullStarTwinkle { 0%,100% { opacity: 0.35; transform: scale(0.78) rotate(0deg); } 50% { opacity: 1; transform: scale(1.18) rotate(14deg); } }
        .pull-cord-sway { animation: pullCordSway 4.8s ease-in-out infinite; }
        .pull-cord-dragging { animation: none; }
        .pull-cord-recoil { animation: pullCordRecoil 1.05s cubic-bezier(0.22, 1, 0.36, 1) 1; }
        .pull-knob-glow-burst { animation: pullKnobGlowBurst 760ms cubic-bezier(0.16, 1, 0.3, 1) both; }
        .pull-star-twinkle { animation: pullStarTwinkle 3.2s ease-in-out infinite; }
        .empty-wishlist-icon { animation: emptyHeartFloat 3s ease-in-out infinite, softPulse 3s ease-in-out infinite; }
        .empty-state-bob { animation: emptyHeartFloat 3.4s ease-in-out infinite; }
        .floating-action { animation: fadeUp .25s ease-out both; box-shadow: 0 10px 28px rgba(34,22,16,.2); }
        .hero-warm-bg {
          background: linear-gradient(128deg, rgba(250, 245, 237, 0.74) 0%, rgba(244, 231, 210, 0.58) 46%, rgba(246, 237, 224, 0.84) 100%);
          transition: background .45s ease;
        }
        html.dark .hero-warm-bg {
          background: linear-gradient(132deg, rgba(28, 18, 14, 0.76) 0%, rgba(44, 29, 22, 0.6) 48%, rgba(28, 18, 14, 0.84) 100%);
        }
        .cozy-ambient-wash { position: absolute; border-radius: 9999px; filter: blur(78px); pointer-events: none; will-change: transform; transition: background .5s ease, opacity .5s ease; }
        .cozy-wash-top { top: -8rem; left: -6rem; width: 28rem; height: 28rem; background: radial-gradient(circle, rgba(230, 200, 138, 0.24), rgba(198, 122, 75, 0.12) 65%, transparent 78%); animation: cozyWashDrift 18s ease-in-out infinite; }
        .cozy-wash-mid { top: 38%; right: -8rem; width: 26rem; height: 26rem; background: radial-gradient(circle, rgba(214, 178, 110, 0.22), rgba(240, 217, 168, 0.14) 65%, transparent 78%); animation: cozyWashDrift 22s ease-in-out infinite reverse; }
        .cozy-wash-low { bottom: -8rem; left: 20%; width: 30rem; height: 22rem; background: radial-gradient(circle, rgba(184, 107, 67, 0.16), transparent 76%); animation: cozyWashDrift 20s ease-in-out infinite; }
        html.dark .cozy-wash-top { background: radial-gradient(circle, rgba(184, 107, 67, 0.18), rgba(230, 200, 138, 0.08) 65%, transparent 78%); }
        html.dark .cozy-wash-mid { background: radial-gradient(circle, rgba(230, 200, 138, 0.12), rgba(158, 83, 26, 0.12) 65%, transparent 78%); }
        html.dark .cozy-wash-low { background: radial-gradient(circle, rgba(198, 122, 75, 0.12), transparent 76%); }
        .cozy-float-sparkle {
          position: absolute;
          border-radius: 9999px;
          background: radial-gradient(circle, #e6c88a 0%, #d6b26e 65%, transparent 100%);
          box-shadow: 0 0 10px 2px rgba(214, 178, 110, 0.42);
          animation: sparkleDrift 5.8s ease-in-out infinite;
        }
        .night-twinkle-star {
          position: absolute;
          border-radius: 9999px;
          background: radial-gradient(circle, #faf3e8 0%, #e6c88a 60%, transparent 100%);
          box-shadow: 0 0 8px 1.5px rgba(230, 200, 138, 0.45);
          animation: nightStarTwinkle 4s ease-in-out infinite;
        }
        .hero-dotted-path { animation: dashFlow 4s linear infinite; }
        .hero-pin-bob { animation: pinBob 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        .hero-pin-ring { animation: pinPulse 2.4s ease-out infinite; transform-box: fill-box; transform-origin: center; }
        .hero-enter { animation: fadeUp .75s both; } .hero-enter-2 { animation: fadeUp .8s .12s both; } .hero-enter-3 { animation: fadeUp .8s .24s both; } .hero-photo { animation: floatPhoto 6s ease-in-out infinite; }
        [data-reveal] { opacity: 0; transform: translateY(18px); transition: opacity .6s ease, transform .6s ease; }
        [data-reveal].is-visible { opacity: 1; transform: translateY(0); }
        .stay-card { position: relative; transition: transform .26s ease, box-shadow .26s ease, border-color .26s ease, background-color .35s ease; }
        .stay-card:hover { box-shadow: 0 20px 44px -18px rgba(34, 22, 16, 0.18); border-color: rgba(184, 107, 67, 0.48); }
        html.dark .stay-card:hover { box-shadow: 0 22px 46px -18px rgba(230, 200, 138, 0.14), 0 14px 28px -12px rgba(14, 8, 5, 0.58); border-color: rgba(214, 178, 110, 0.45); }
        .stay-card:hover img { transform: scale(1.035); } .stay-card img { transition: transform .5s ease; }
        .heart-pop { animation: heartPop .38s ease; }
        .modal-backdrop { animation: backdropIn .2s ease-out both; }
        .modal-backdrop.is-closing { animation: backdropOut .18s ease-in forwards; }
        .modal-panel { animation: modalIn .22s cubic-bezier(.18,.89,.32,1.12) both; }
        .modal-panel.is-closing { animation: modalOut .18s ease-in forwards; }
        .cloud { position:absolute; width:104px; height:28px; border-radius:999px; background:rgba(255,255,255,.72); filter:blur(.2px); animation:driftCloud 46s linear infinite; transition: background-color .45s ease; }
        html.dark .cloud { background: rgba(230, 200, 138, 0.12); }
        .cloud:before,.cloud:after { content:""; position:absolute; bottom:8px; border-radius:50%; background:inherit; } .cloud:before { width:38px;height:38px;left:18px; } .cloud:after { width:50px;height:50px;left:43px; }
        .nav-pill-link { position: relative; transition: background-color .2s ease, color .2s ease, transform .18s ease; }
        .nav-pill-link:hover { transform: translateY(-1px); }
        @media (max-width: 767px) {
          .hero-photo { animation: none !important; border-radius: 24px; }
          .hero-photo img { height: 210px !important; object-position: center 54%; }
          .hero-copy h1 { max-width: 12ch; font-size: clamp(2rem, 8vw, 2.45rem); line-height: 1.08; }
          .hero-copy p { font-size: 15px; line-height: 1.6; }
        }
        /* Mobile layout refinements: prevent clipped content and make controls comfortable to tap. */
        @media (max-width: 767px) {
          html, body, #root { width:100%; min-width:0; max-width:100%; overflow-x:clip; }
          body { -webkit-text-size-adjust:100%; }
          *, *::before, *::after { box-sizing:border-box; }
          main, header, footer, section, article { min-width:0; max-width:100%; }
          img, video, svg { max-width:100%; }
          input, select, textarea { max-width:100%; min-width:0; font-size:16px !important; }
          button, a { touch-action:manipulation; }
          button:not(.compact-dot) { min-height:40px; }
          header { padding-top:env(safe-area-inset-top); }
          header > div { gap:8px !important; }
          header a[href="#home"] { font-size:1.42rem !important; }
          header nav { min-width:0; }
          main { overflow-x:clip; }
          main > section { min-width:0; }
          .hero-copy { min-width:0; }
          .hero-copy h1 { font-size:clamp(2rem, 9vw, 2.65rem) !important; line-height:1.08 !important; overflow-wrap:anywhere; }
          .hero-photo { width:100%; max-width:100%; }
          .hero-photo img { display:block; width:100%; height:clamp(190px, 58vw, 250px) !important; object-fit:cover; }
          .stay-card { width:100%; min-width:0; }
          .stay-card h3, .stay-card p { overflow-wrap:anywhere; }
          .stay-card .grid { min-width:0; }
          .stay-card .grid p { min-width:0; font-size:12px; line-height:1.4; }
          [data-reveal] { transform:translateY(12px); }
          .fixed.inset-0[role="dialog"], .fixed.inset-0 > section[role="dialog"] { max-width:100vw; }
          .fixed.inset-0.z-80, .fixed.inset-0.z-210 { align-items:flex-start !important; overflow-y:auto !important; padding: max(14px, env(safe-area-inset-top)) 12px max(14px, env(safe-area-inset-bottom)) !important; }
          .fixed.inset-0.z-210 { min-height:100svh !important; }
          .fixed.inset-0.z-210 > section { width:100% !important; max-width:440px !important; max-height:calc(100svh - 28px) !important; margin:auto !important; padding:22px 18px !important; border-radius:24px !important; }
          .fixed.inset-0.z-80 > section { max-height:calc(100svh - 28px) !important; width:100% !important; padding:18px !important; }
          .modal-panel { max-width:100% !important; }
          form label { display:block; min-width:0; }
          form input, form select, form textarea { width:100%; min-height:46px; }
          .overflow-x-auto { -webkit-overflow-scrolling:touch; }
          .grid { min-width:0; }
          .grid > * { min-width:0; }
          footer { padding-left:18px !important; padding-right:18px !important; }
          .fixed.bottom-5.right-4 { right:12px !important; bottom:calc(12px + env(safe-area-inset-bottom)) !important; }
        }
        @media (max-width: 390px) {
          header > div { padding-left:12px !important; padding-right:48px !important; }
          header a[href="#home"] { font-size:1.28rem !important; }
          .stay-card .p-5 { padding:14px !important; }
          .stay-card h3 { font-size:1.05rem !important; }
          .stay-card .grid.grid-cols-2 { column-gap:8px !important; }
          .stay-card .grid.grid-cols-2 p { font-size:11px !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          *,*::before,*::after { animation-duration:.01ms !important; animation-iteration-count:1 !important; scroll-behavior:auto !important; transition-duration:.01ms !important; }
          .cloud, .cozy-float-sparkle, .hero-dotted-path, .hero-pin-ring, .window-dust-mote, .window-bird-flight-1, .window-bird-flight-2, .window-bird-flight-3, .cozy-leaf-shadow { display:none !important; }
          .cozy-star-bob, .window-sun-shaft, .window-lamp-glow, .window-curtain-shimmer-l, .window-curtain-shimmer-r, .window-night-twinkle, .welcome-btn-sparkle, .welcome-btn-arrow, .puppy-walk-bob, .puppy-leg-a, .puppy-leg-b, .puppy-tail-wag, .puppy-ear-bob, .puppy-shadow, .puppy-paw-1, .puppy-paw-2, .pull-cord-sway, .pull-cord-recoil, .pull-knob-glow-burst, .pull-star-twinkle { animation: none !important; }
          [data-reveal] { opacity:1; transform:none; }
        }
      `}</style>
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
      {sharedStayId && (!currentUser || !isEmailVerified) ? (
        <>
          <InteractiveBackdrop theme={theme} />
          <SharedStayView
            stayId={sharedStayId}
            onExplore={() => {
              setSharedStayId("");
              clearStayUrlParam();
              setShowWelcomeIntro(true);
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            onLogin={(promptMessage) => {
              setSharedStayId("");
              clearStayUrlParam();
              setShowWelcomeIntro(false);
              setAuthMode("login");
              setAuthError("");
              setAuthMessage(promptMessage || "");
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            onShareReady={handleShareReady}
            onOpenLegal={setLegalModalType}
          />
        </>
      ) : showWelcomeIntro ? (
        <WelcomeIntro
          theme={theme}
          onExplore={handleExploreStayHunt}
        />
      ) : !authReady ? (
        <>
          <InteractiveBackdrop theme={theme} />
          <div
            className="relative z-10 flex min-h-[100svh] items-center justify-center px-5"
            role="dialog"
            aria-modal="true"
            aria-label="Loading StayHunt"
          >
            <PuppyLoader
              message="Just a paw-se while we find your stay!"
              subMessage="Checking your StayHunt session..."
            />
          </div>
        </>
      ) : !currentUser ? (
        <>
          <InteractiveBackdrop theme={theme} />
          <AuthScreen
            onBackToWelcome={() => {
              setShowWelcomeIntro(true);
              window.scrollTo({ top: 0, behavior: "auto" });
            }}
            authMode={authMode}
            setAuthMode={setAuthMode}
            signupRole={signupRole}
            setSignupRole={setSignupRole}
            providerVerificationForm={providerVerificationForm}
            setProviderVerificationForm={setProviderVerificationForm}
            authError={authError}
            setAuthError={setAuthError}
            authMessage={authMessage}
            setAuthMessage={setAuthMessage}
            authLoading={authLoading}
            onSubmit={handleEmailAuth}
            hasFirebase={Boolean(auth && db)}
            firebaseError={firebaseInitError}
            acceptedTerms={acceptedTerms}
            setAcceptedTerms={setAcceptedTerms}
            acceptedPrivacy={acceptedPrivacy}
            setAcceptedPrivacy={setAcceptedPrivacy}
            onOpenLegal={setLegalModalType}
          />
        </>
      ) : !isEmailVerified ? (
        <>
          <InteractiveBackdrop theme={theme} />
          <EmailVerificationScreen
            userEmail={currentUser.email || ""}
            onResend={handleResendVerification}
            onRefresh={handleRefreshVerificationStatus}
            onSignOut={handleLogout}
            onOpenLegal={setLegalModalType}
            resending={verificationResending}
            refreshing={verificationRefreshing}
            cooldownSeconds={verificationCooldown}
            statusMessage={verificationStatusMsg}
            errorMessage={verificationErrorMsg}
            actionSuccessMessage={verificationSuccessMsg}
          />
        </>
      ) : (
        <>
      <InteractiveBackdrop theme={theme} />
      <header className="sticky top-0 z-30 border-b border-[#e8dac8] bg-[#fffdf9]/94 backdrop-blur transition-colors duration-300 dark:border-[#463025] dark:bg-[#231711]/94">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 py-3 pl-4 pr-14 sm:gap-3 sm:py-4 sm:pl-5 sm:pr-16 xl:pr-20">
          <a href="#home" onClick={() => setMobileMenuOpen(false)} className="shrink-0 whitespace-nowrap text-[1.65rem] font-extrabold tracking-tight text-[#221610] transition hover:opacity-90 sm:text-2xl dark:text-[#faf3e8]">
            Stay<span className="text-[#9e531a] dark:text-[#e6c88a]">Hunt</span><span className="ml-1 inline-block align-top text-[#b86b43] dark:text-[#e6c88a]"><Sparkles size={13} /></span>
          </a>
          <nav className="hidden items-center gap-2 md:flex lg:gap-3">
            <button type="button" onClick={openStays} className="nav-pill-link inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-[#3b261c] hover:bg-[#f6ede0] hover:text-[#9e531a] dark:text-[#decbb8] dark:hover:bg-[#38261d] dark:hover:text-[#e6c88a]"><Search size={16} /> Explore</button>
            <button type="button" onClick={openWishlist} className={`nav-pill-link inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-[#3b261c] hover:bg-[#f6ede0] hover:text-[#9e531a] dark:text-[#decbb8] dark:hover:bg-[#38261d] dark:hover:text-[#e6c88a] ${showWishlist ? "text-[#9e531a] dark:text-[#e6c88a]" : ""}`}><Heart size={17} className={showWishlist ? "fill-rose-500 text-rose-500" : ""} /> Wishlist <span className="rounded-full bg-[#f4ebdf] px-2 py-0.5 text-xs text-[#7f3f10] dark:bg-[#3a271d] dark:text-[#f0d9a8]">{wishlist.length}</span></button>
            <a href="#about" className="nav-pill-link shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-[#3b261c] hover:bg-[#f6ede0] hover:text-[#9e531a] dark:text-[#decbb8] dark:hover:bg-[#38261d] dark:hover:text-[#e6c88a]">About</a>
            {currentUser && accountRole === "provider" && !isAdmin && !adminChecking && <button type="button" onClick={() => { setShowProviderDashboard(true); setShowWishlist(false); setShowAdminDashboard(false); }} className="nav-pill-link shrink-0 whitespace-nowrap rounded-full border border-[#dcc7ae] px-3 py-2 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]"><Building2 size={15} className="mr-1 inline" /> Provider Dashboard</button>}
            {currentUser && isAdmin && !adminChecking && <button type="button" onClick={() => { setShowAdminDashboard(true); setAdminTab("overview"); setShowWishlist(false); setShowProviderDashboard(false); }} className="nav-pill-link shrink-0 whitespace-nowrap rounded-full bg-[#9e531a] px-4 py-2.5 text-sm font-semibold text-[#faf5ed] shadow-sm hover:bg-[#844212] dark:bg-[#b86b43] dark:hover:bg-[#9e531a] dark:shadow-[0_4px_16px_rgba(230,200,138,0.2)]"><span className="mr-1">✿</span> Admin Dashboard</button>}
            {currentUser && !isAdmin && !adminChecking && <button type="button" onClick={() => setShowMyRequests(true)} className="nav-pill-link shrink-0 whitespace-nowrap rounded-full border border-[#dcc7ae] px-3 py-2 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]">My Requests{studentRequests.filter((item) => item.status === "Pending").length > 0 ? ` (${studentRequests.filter((item) => item.status === "Pending").length})` : ""}</button>}
            {currentUser ? <div className="relative"><button type="button" onClick={() => setShowProfile((open) => !open)} aria-label="Open profile menu" aria-expanded={showProfile} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dcc7ae] bg-[#fffdf9] text-[#3b261c] transition hover:border-[#b86b43] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#faf3e8] dark:hover:border-[#e6c88a] dark:hover:bg-[#38261d]"><UserRound size={20} /></button>{showProfile && <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-4 shadow-xl dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#faf3e8]"><p className="font-bold">My Profile</p><p className="mt-1 break-all text-sm text-[#6e5242] dark:text-[#b89f8b]">{currentUser.displayName || currentUser.email || "Signed in"}</p><div className="my-3 border-t border-[#efe4d4] dark:border-[#463025]" /><button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-rose-300 dark:hover:bg-rose-950/50"><LogOut size={17} /> Logout</button></div>}</div> : <><button type="button" onClick={() => { setAuthMode("signup"); setSignupRole("provider"); setAuthError(""); setShowWelcomeIntro(false); }} className="nav-pill-link shrink-0 whitespace-nowrap rounded-full border border-[#dcc7ae] px-3 py-2.5 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]">Join as Provider</button><button type="button" onClick={() => openAuth("login")} className="nav-pill-link shrink-0 whitespace-nowrap rounded-full bg-[#9e531a] px-4 py-2.5 text-sm font-semibold text-[#faf5ed] hover:bg-[#844212] dark:bg-[#b86b43] dark:hover:bg-[#9e531a] dark:shadow-[0_4px_16px_rgba(230,200,138,0.2)]">Login</button></>}
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <button type="button" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] transition-colors dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#e6c88a]" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}</button>
          </div>
        </div>
        {mobileMenuOpen && <div className="border-t border-[#e8dac8] bg-[#fffdf9] px-4 py-3 shadow-lg transition-colors dark:border-[#463025] dark:bg-[#231711] md:hidden"><div className="mx-auto grid max-w-7xl grid-cols-2 gap-2">
          <button type="button" onClick={() => { openStays(); setMobileMenuOpen(false); }} className="flex items-center gap-2 rounded-2xl bg-[#f6ede0] px-3 py-3 text-sm font-semibold text-[#3b261c] dark:bg-[#35231b] dark:text-[#faf3e8]"><Search size={17} /> Explore</button>
          <button type="button" onClick={() => { openWishlist(); setMobileMenuOpen(false); }} className="flex items-center gap-2 rounded-2xl bg-[#f6ede0] px-3 py-3 text-sm font-semibold text-[#3b261c] dark:bg-[#35231b] dark:text-[#faf3e8]"><Heart size={17} /> Wishlist ({wishlist.length})</button>
          <a href="#about" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 rounded-2xl bg-[#f6ede0] px-3 py-3 text-sm font-semibold text-[#3b261c] dark:bg-[#35231b] dark:text-[#faf3e8]">About</a>
          {currentUser && accountRole === "provider" && !isAdmin && !adminChecking && <button type="button" onClick={() => { setShowProviderDashboard(true); setShowAdminDashboard(false); setMobileMenuOpen(false); }} className="rounded-2xl border border-[#dcc7ae] px-3 py-3 text-sm font-semibold text-[#4a3124] dark:border-[#573d2f] dark:text-[#f0d9a8]">Provider Dashboard</button>}
          {currentUser && isAdmin && !adminChecking && <button type="button" onClick={() => { setShowAdminDashboard(true); setAdminTab("overview"); setMobileMenuOpen(false); setShowProviderDashboard(false); }} className="rounded-2xl bg-[#9e531a] px-3 py-3 text-sm font-semibold text-[#faf5ed] dark:bg-[#b86b43]">✿ Admin Dashboard</button>}
          {currentUser && !isAdmin && !adminChecking && <button type="button" onClick={() => { setShowMyRequests(true); setMobileMenuOpen(false); }} className="rounded-2xl border border-[#dcc7ae] px-3 py-3 text-sm font-semibold text-[#4a3124] dark:border-[#573d2f] dark:text-[#f0d9a8]">My Requests</button>}
          {currentUser ? <button type="button" onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="flex items-center gap-2 rounded-2xl border border-rose-200 px-3 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900/60 dark:text-rose-300"><LogOut size={17} /> Logout</button> : <><button type="button" onClick={() => { setAuthMode("signup"); setSignupRole("provider"); setShowWelcomeIntro(false); setMobileMenuOpen(false); }} className="rounded-2xl border border-[#dcc7ae] px-3 py-3 text-sm font-semibold text-[#4a3124] dark:border-[#573d2f] dark:text-[#f0d9a8]">Join as Provider</button><button type="button" onClick={() => { openAuth("login"); setMobileMenuOpen(false); }} className="rounded-2xl bg-[#9e531a] px-3 py-3 text-sm font-semibold text-[#faf5ed] dark:bg-[#b86b43]">Login</button></>}
        </div></div>}
      </header>

      {showMyRequests && currentUser && !isAdmin && (
        <div className={`modal-backdrop fixed inset-0 z-80 flex items-center justify-center bg-[#221610]/55 p-4 dark:bg-[#0f0906]/75 ${closingModal === "requests" ? "is-closing" : ""}`} onClick={() => closeWithAnimation("requests", () => setShowMyRequests(false))}>
          <section role="dialog" aria-modal="true" aria-label="My visit requests" className={`modal-panel max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#faf5ed] p-5 shadow-2xl sm:p-7 dark:border dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#faf3e8] ${closingModal === "requests" ? "is-closing" : ""}`} onClick={(event) => event.stopPropagation()}>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">StayHunt</p><h2 className="mt-1 text-2xl font-extrabold">My Visit Requests</h2><p className="mt-1 text-sm text-[#5a3e2e] dark:text-[#decbb8]">Track the status of your property visit requests.</p></div>
              <button type="button" onClick={() => closeWithAnimation("requests", () => setShowMyRequests(false))} aria-label="Close requests" className="rounded-full p-2 hover:bg-[#efe2d0] dark:hover:bg-[#38261d]"><X size={20} /></button>
            </div>
            {studentRequests.length === 0 ? (
              <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-8 text-center dark:border-[#4a3327] dark:bg-[#35231b]"><CalendarDays className="mx-auto mb-3 text-[#9e531a] dark:text-[#e6c88a]" size={30} /><p className="font-bold">No visit requests yet</p><p className="mt-1 text-sm text-[#5a3e2e] dark:text-[#decbb8]">Your submitted visit requests will appear here.</p></div>
            ) : (
              <div className="space-y-3">{studentRequests.map((request) => (
                <article key={request.id} className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-4 dark:border-[#4a3327] dark:bg-[#35231b]">
                  <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-bold text-[#221610] dark:text-[#faf3e8]">{request.listingName || "Stay visit"}</h3><p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">Preferred date: {request.visitDate || "Not specified"}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${request.status === "Accepted" ? "bg-green-50 text-green-700 dark:bg-emerald-950/60 dark:text-emerald-300" : request.status === "Rejected" ? "bg-red-50 text-red-700 dark:bg-rose-950/60 dark:text-rose-300" : "bg-[#f4ebdf] text-[#7f3f10] dark:bg-[#462f23] dark:text-[#f0d9a8]"}`}>{request.status === "Accepted" ? "✓ Accepted" : request.status === "Rejected" ? "♡ Rejected" : request.status === "Archived" ? "Archived" : "◷ Pending"}</span></div>
                  {request.status === "Accepted" && <p className="mt-3 inline-flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={17} /> Your visit request has been accepted.</p>}
                  {request.status === "Rejected" && <p className="mt-3 text-sm text-red-700 dark:text-rose-300">Your visit request was not accepted. You can explore other stays.</p>}
                  {request.status === "Archived" && <p className="mt-3 text-sm text-[#5a3e2e] dark:text-[#decbb8]">This request has been archived by the admin. Its record is safely retained.</p>}
                  {request.status === "Closed" && <p className="mt-3 text-sm text-[#5a3e2e] dark:text-[#decbb8]">You closed this request.</p>}
                  {(!request.status || request.status === "Pending") && <p className="mt-3 inline-flex items-center gap-2 text-sm text-[#5a3e2e] dark:text-[#decbb8]"><Clock3 size={16} /> Your request is waiting for admin review.</p>}
                  {(request.status === "Accepted" || request.status === "Rejected" || request.status === "Archived") && <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => closeStudentRequest(request.id)} className="rounded-full border border-[#dcc7ae] px-4 py-2 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#422c22]">Close</button><button type="button" onClick={() => deleteStudentRequest(request.id)} className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40">Delete</button></div>}
                  {request.status === "Closed" && <button type="button" onClick={() => deleteStudentRequest(request.id)} className="mt-4 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40">Delete permanently</button>}
                </article>
              ))}</div>
            )}
          </section>
        </div>
      )}

      {showProviderDashboard && currentUser && accountRole === "provider" && !isAdmin && (
        <section className="fixed inset-0 z-70 overflow-y-auto bg-[#faf5ed] transition-colors duration-300 dark:bg-[#1c120e] dark:text-[#faf3e8]">
          <div className="sticky top-0 z-10 border-b border-[#e8dac8] bg-[#fffdf9]/95 backdrop-blur transition-colors dark:border-[#463025] dark:bg-[#231711]/95">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-4 pl-4 pr-14 sm:pl-6 sm:pr-16 xl:pr-20">
              <div><p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">StayHunt Partner</p><h1 className="text-xl font-extrabold sm:text-2xl">Accommodation Provider</h1></div>
              <button type="button" onClick={() => setShowProviderDashboard(false)} className="rounded-full border border-[#dcc7ae] px-4 py-2 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]">Back to website</button>
            </div>
          </div>
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
            <ProviderVerificationPanel
              currentUser={currentUser}
              onOpenLegal={setLegalModalType}
            />
            <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-4 dark:border-[#4a3327] dark:bg-[#2a1c15]"><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">My listings</p><p className="mt-1 text-3xl font-extrabold text-[#9e531a] dark:text-[#e6c88a]">{providerListings.length}</p></div>
                <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-4 dark:border-[#4a3327] dark:bg-[#2a1c15]"><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">Awaiting approval</p><p className="mt-1 text-3xl font-extrabold text-[#9e531a] dark:text-[#e6c88a]">{providerListings.filter((item) => item.status === "Pending").length}</p></div>
              </div>
              <form onSubmit={createProviderListing} className="rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm dark:border-[#4a3327] dark:bg-[#2a1c15]">
                <p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">Add your property</p><h2 className="mt-1 text-xl font-extrabold">Create an accommodation listing</h2>
                <div className="mt-4 space-y-3">
                  <label className="block text-sm font-semibold">Property / PG name<input required name="name" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="e.g. Sunrise Girls PG" /></label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">Location<input required name="location" defaultValue="Palampur" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label><label className="block text-sm font-semibold">Monthly rent (₹)<input required name="rent" type="number" min="1" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label></div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">Accommodation type<select name="type" className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option>Girls PG</option><option>Boys PG</option><option>Private Room</option><option>Shared Room</option><option>Hostel</option></select></label><label className="block text-sm font-semibold">Beds in room<input name="beds" type="number" min="1" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="e.g. 2" /></label></div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">Nearby institution<input name="institution" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="College / university name" /></label><label className="block text-sm font-semibold">Bathroom<select name="bathroom" className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option value="Attached">Attached</option><option value="Common">Common</option></select></label></div>
                  <label className="block text-sm font-semibold">Main photo URL<input name="image" type="url" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="https://..." /></label>
                  <label className="block text-sm font-semibold">More photo URLs (one per line)<textarea name="images" rows="2" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Room, kitchen, washroom photos..." /></label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="block text-sm font-semibold">Furnishing<select name="furnished" className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option value="">Select</option><option>Fully furnished</option><option>Semi-furnished</option><option>Unfurnished</option></select></label><label className="block text-sm font-semibold">Meals<select name="meals" className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option value="">Not specified</option><option>Available</option><option>Not included</option></select></label></div>
                  <div className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-3.5 dark:border-[#573d2f] dark:bg-[#35231b]">
                    <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">Furnished With (room furniture only)
                      <input name="furnitureDetails" value={providerFurniture} onChange={(e) => setProviderFurniture(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Bed, Mattress, Wardrobe, Study Table, Chair" />
                    </label>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {FURNITURE_SUGGESTIONS.map((item) => (
                        <button key={`prov-furn-${item}`} type="button" onClick={() => setProviderFurniture((prev) => toggleTagInCsv(prev, item))} className={`compact-dot rounded-full border px-2.5 py-1 text-xs font-semibold transition ${hasCsvTag(providerFurniture, item) ? "border-[#9e531a] bg-[#9e531a] text-[#faf5ed] dark:border-[#b86b43] dark:bg-[#b86b43]" : "border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#decbb8] dark:hover:bg-[#3a271d]"}`}>{item}</button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e2d4c2] bg-[#f5ede2]/80 p-3.5 dark:border-[#523b2e] dark:bg-[#2f2018]">
                    <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">Facilities &amp; Amenities
                      <input name="facilities" value={providerFacilities} onChange={(e) => setProviderFacilities(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e2d4c2] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Wi-Fi, Parking, Separate Kitchen, Laundry, Power Backup" />
                    </label>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {FACILITY_SUGGESTIONS.map((item) => (
                        <button key={`prov-fac-${item}`} type="button" onClick={() => setProviderFacilities((prev) => toggleTagInCsv(prev, item))} className={`compact-dot rounded-full border px-2.5 py-1 text-xs font-semibold transition ${hasCsvTag(providerFacilities, item) ? "border-[#3b261c] bg-[#3b261c] text-[#faf5ed] dark:border-[#e6c88a] dark:bg-[#e6c88a] dark:text-[#221610]" : "border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#decbb8] dark:hover:bg-[#3a271d]"}`}>{item}</button>
                      ))}
                    </div>
                  </div>
                  <label className="block text-sm font-semibold">Description<textarea name="description" rows="3" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label>
                  <button disabled={providerSaving} className="w-full rounded-xl bg-[#9e531a] px-4 py-3 font-bold text-[#faf5ed] hover:bg-[#844212] disabled:opacity-60 dark:bg-[#b86b43] dark:hover:bg-[#9e531a]">{providerSaving ? "Submitting..." : "Submit for admin approval"}</button>
                </div>
              </form>
              {providerMessage && <p role="status" className="rounded-xl border border-[#dcc7ae] bg-[#fffdf9] p-3 text-sm text-[#4a3124] dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#decbb8]">{providerMessage}</p>}
            </div>
            <div className="rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm dark:border-[#4a3327] dark:bg-[#2a1c15]">
              <h2 className="text-xl font-extrabold">My accommodation listings</h2><p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">Listings are published after administrator approval.</p>
              <div className="mt-4 space-y-3">{providerListings.length === 0 ? <div className="rounded-2xl bg-[#f6ede0] p-7 text-center dark:bg-[#35231b]"><Building2 className="mx-auto mb-2 text-[#9e531a] dark:text-[#e6c88a]" size={30}/><p className="font-bold">Your first stay starts here</p><p className="mt-1 text-sm text-[#5a3e2e] dark:text-[#decbb8]">Add your property using the form.</p></div> : providerListings.map((item) => {
                const { furnitureItems, facilityItems } = splitFurnishingAndFacilities(item);
                return (
                  <article key={item.id} className="rounded-2xl border border-[#e8dac8] p-4 dark:border-[#4a3327] dark:bg-[#35231b]">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="wrap-break-word font-bold">{item.name}</h3>
                        <p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">{item.location} · ₹{Number(item.rent || 0).toLocaleString("en-IN")} / month</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${item.status === "Approved" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : item.status === "Rejected" ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300" : "bg-[#f4ebdf] text-[#7f3f10] dark:bg-[#462f23] dark:text-[#f0d9a8]"}`}>{item.status || "Pending review"}</span>
                    </div>
                    {(furnitureItems.length > 0 || facilityItems.length > 0) && (
                      <div className="mt-3 space-y-2 border-t border-[#efe4d4] pt-3 dark:border-[#4a3327]">
                        {furnitureItems.length > 0 && <p className="text-xs text-[#5a3e2e] dark:text-[#decbb8]"><strong className="text-[#9e531a] dark:text-[#e6c88a]">Furnished With:</strong> {furnitureItems.join(", ")}</p>}
                        {facilityItems.length > 0 && <p className="text-xs text-[#5a3e2e] dark:text-[#decbb8]"><strong className="text-[#3b261c] dark:text-[#faf3e8]">Facilities:</strong> {facilityItems.join(", ")}</p>}
                      </div>
                    )}
                    <label className="mt-3 block text-sm font-semibold">Availability<select value={item.availability || "Available"} onChange={(event) => updateProviderAvailability(item.id, event.target.value)} className="mt-1 rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option>Available</option><option>Full</option></select></label>
                  </article>
                );
              })}</div>
            </div>
            </div>
          </div>
        </section>
      )}

      {showAdminDashboard && isAdmin && (
        <section className="fixed inset-0 z-70 overflow-y-auto bg-[#faf5ed] transition-colors duration-300 dark:bg-[#1c120e] dark:text-[#faf3e8]">
          <div className="sticky top-0 z-10 border-b border-[#e8dac8] bg-[#fffdf9]/95 backdrop-blur transition-colors dark:border-[#463025] dark:bg-[#231711]/95">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-4 pl-4 pr-14 sm:pl-6 sm:pr-16 xl:pr-20">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">StayHunt</p>
                <h1 className="text-xl font-extrabold sm:text-2xl">Admin Dashboard</h1>
              </div>
              <button type="button" onClick={() => setShowAdminDashboard(false)} className="rounded-full border border-[#dcc7ae] px-4 py-2 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]">Back to website</button>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
            <div className="mb-6 flex flex-wrap gap-2">
              {[
                { id: "overview", label: "Overview" },
                { id: "listings", label: "Manage Listings" },
                {
                  id: "verifications",
                  label: `Provider Verification${
                    providerVerifications.filter((v) => v.status === "Pending").length > 0
                      ? ` (${providerVerifications.filter((v) => v.status === "Pending").length})`
                      : ""
                  }`,
                },
                { id: "requests", label: "Visit Requests" },
              ].map((tab) => (
                <button key={tab.id} type="button" onClick={() => { setAdminTab(tab.id); setAdminMessage(""); }} className={`rounded-full px-4 py-2 text-sm font-semibold ${adminTab === tab.id ? "bg-[#9e531a] text-[#faf5ed] dark:bg-[#b86b43]" : "border border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#decbb8] dark:hover:bg-[#38261d]"}`}>{tab.label}</button>
              ))}
            </div>
            {adminMessage && <p role="status" className="mb-5 rounded-xl border border-[#dcc7ae] bg-[#fffdf9] p-3 text-sm text-[#4a3124] dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#decbb8]">{adminMessage}</p>}

            {adminTab === "overview" && (
              <div>
                <h2 className="mb-5 text-2xl font-extrabold">Dashboard overview</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]"><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">Total listings</p><p className="mt-2 text-3xl font-extrabold text-[#9e531a] dark:text-[#e6c88a]">{stays.length}</p></div>
                  <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]"><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">Available listings</p><p className="mt-2 text-3xl font-extrabold text-[#9e531a] dark:text-[#e6c88a]">{stays.filter((item) => String(item.availability || "Available").toLowerCase() === "available").length}</p></div>
                  <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]"><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">Pending visit requests</p><p className="mt-2 text-3xl font-extrabold text-[#9e531a] dark:text-[#e6c88a]">{visitRequests.filter((item) => item.status === "Pending").length}</p></div>
                  <div className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]"><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">Pending verifications</p><p className="mt-2 text-3xl font-extrabold text-[#9e531a] dark:text-[#e6c88a]">{providerVerifications.filter((item) => item.status === "Pending").length}</p></div>
                </div>
                <div className="mt-6 rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]"><h3 className="font-bold">Quick note</h3><p className="mt-2 text-sm leading-6 text-[#5a3e2e] dark:text-[#decbb8]">Use Manage Listings to add or update accommodation details, Provider Verification to manually contact and verify provider applications, and Visit Requests to manage student visits.</p></div>
              </div>
            )}

            {adminTab === "verifications" && (
              <AdminVerificationTab
                verifications={providerVerifications}
                currentUser={currentUser}
                setAdminMessage={setAdminMessage}
              />
            )}

            {adminTab === "listings" && (
              <div className="space-y-6">
                <section className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]">
                  <div className="mb-4 flex items-center gap-2"><ShieldCheck className="text-[#9e531a] dark:text-[#e6c88a]" /><h2 className="text-xl font-extrabold">Provider submissions awaiting review</h2></div>
                  {stays.filter((item) => item.status === "Pending").length === 0 ? <p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">No pending provider listings right now.</p> : <div className="grid gap-3 md:grid-cols-2">{stays.filter((item) => item.status === "Pending").map((item) => <article key={item.id} className="rounded-xl border border-[#e8dac8] bg-[#faf5ed] p-4 dark:border-[#573d2f] dark:bg-[#35231b]"><h3 className="font-bold">{item.name || "New accommodation"}</h3><p className="mt-1 text-sm text-[#5a3e2e] dark:text-[#decbb8]">{item.location} · ₹{Number(item.rent || 0).toLocaleString("en-IN")} / month</p><p className="mt-1 text-xs text-[#6e5242] dark:text-[#b89f8b]">Provider: {listingPrivateById[item.id]?.ownerEmail || item.ownerEmail || "Email not available"}</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => reviewProviderListing(item.id, "Approved")} className="rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Approve</button><button type="button" onClick={() => reviewProviderListing(item.id, "Rejected")} className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white">Reject</button></div></article>)}</div>}
                </section>
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <form onSubmit={saveListing} className="rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-5 dark:border-[#4a3327] dark:bg-[#2a1c15]">
                  <div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-xl font-extrabold">{editingListingId ? "Edit listing" : "Add a listing"}</h2>{editingListingId && <button type="button" onClick={resetListingForm} className="text-sm font-semibold text-[#9e531a] dark:text-[#e6c88a]">Cancel edit</button>}</div>
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold">Property name<input required value={listingForm.name} onChange={(e) => setListingForm({...listingForm,name:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="e.g. Katoch Girls PG" /></label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm font-semibold">Location<input required value={listingForm.location} onChange={(e) => setListingForm({...listingForm,location:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label>
                      <label className="block text-sm font-semibold">Monthly rent<input required type="number" min="0" value={listingForm.rent} onChange={(e) => setListingForm({...listingForm,rent:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm font-semibold">Room type<select value={listingForm.type} onChange={(e) => setListingForm({...listingForm,type:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option>Girls PG</option><option>Boys PG</option><option>Private Room</option><option>Shared Room</option><option>Hostel</option></select></label>
                      <label className="block text-sm font-semibold">Availability<select value={listingForm.availability} onChange={(e) => setListingForm({...listingForm,availability:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option>Available</option><option>Full</option></select></label>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm font-semibold">Institution<input value={listingForm.institution} onChange={(e) => setListingForm({...listingForm,institution:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label>
                      <label className="block text-sm font-semibold">Bathroom<select value={listingForm.bathroom} onChange={(e) => setListingForm({...listingForm,bathroom:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option value="Attached">Attached</option><option value="Common">Common</option></select></label>
                    </div>
                    <label className="block text-sm font-semibold">Main image URL<input value={listingForm.image} onChange={(e) => setListingForm({...listingForm,image:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="https://..." /></label>
                    <label className="block text-sm font-semibold">More image URLs (one per line)<textarea value={listingForm.imageUrls} onChange={(e) => setListingForm({...listingForm,imageUrls:e.target.value})} rows="3" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Paste additional room / kitchen / washroom photo URLs" /></label>
                    <div className="grid gap-3 sm:grid-cols-3"><label className="block text-sm font-semibold">Number of beds<input type="number" min="0" value={listingForm.beds} onChange={(e) => setListingForm({...listingForm,beds:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="e.g. 2" /></label><label className="block text-sm font-semibold">Furnishing<select value={listingForm.furnished} onChange={(e) => setListingForm({...listingForm,furnished:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option value="">Select</option><option>Fully furnished</option><option>Semi-furnished</option><option>Unfurnished</option></select></label><label className="block text-sm font-semibold">Meals<select value={listingForm.meals} onChange={(e) => setListingForm({...listingForm,meals:e.target.value})} className="mt-1 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"><option value="">Not specified</option><option>Available</option><option>Not included</option></select></label></div>
                    <div className="rounded-2xl border border-[#e8dac8] bg-[#faf5ed] p-3.5 dark:border-[#573d2f] dark:bg-[#35231b]">
                      <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">Furnished With (room furniture only)
                        <input value={listingForm.furnitureDetails} onChange={(e) => setListingForm({...listingForm,furnitureDetails:e.target.value})} className="mt-1.5 w-full rounded-xl border border-[#e3d2bd] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Bed, Mattress, Wardrobe, Study Table, Chair" />
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {FURNITURE_SUGGESTIONS.map((item) => (
                          <button key={`admin-furn-${item}`} type="button" onClick={() => setListingForm((prev) => ({ ...prev, furnitureDetails: toggleTagInCsv(prev.furnitureDetails, item) }))} className={`compact-dot rounded-full border px-2.5 py-1 text-xs font-semibold transition ${hasCsvTag(listingForm.furnitureDetails, item) ? "border-[#9e531a] bg-[#9e531a] text-[#faf5ed] dark:border-[#b86b43] dark:bg-[#b86b43]" : "border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#decbb8] dark:hover:bg-[#3a271d]"}`}>{item}</button>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#e2d4c2] bg-[#f5ede2]/80 p-3.5 dark:border-[#523b2e] dark:bg-[#2f2018]">
                      <label className="block text-sm font-semibold text-[#221610] dark:text-[#faf3e8]">Facilities &amp; Amenities
                        <input value={listingForm.facilities} onChange={(e) => setListingForm({...listingForm,facilities:e.target.value})} className="mt-1.5 w-full rounded-xl border border-[#e2d4c2] bg-[#fffdf9] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Wi-Fi, Parking, Separate Kitchen, Laundry, Power Backup" />
                      </label>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {FACILITY_SUGGESTIONS.map((item) => (
                          <button key={`admin-fac-${item}`} type="button" onClick={() => setListingForm((prev) => ({ ...prev, facilities: toggleTagInCsv(prev.facilities, item) }))} className={`compact-dot rounded-full border px-2.5 py-1 text-xs font-semibold transition ${hasCsvTag(listingForm.facilities, item) ? "border-[#3b261c] bg-[#3b261c] text-[#faf5ed] dark:border-[#e6c88a] dark:bg-[#e6c88a] dark:text-[#221610]" : "border-[#dcc7ae] bg-[#fffdf9] text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#decbb8] dark:hover:bg-[#3a271d]"}`}>{item}</button>
                        ))}
                      </div>
                    </div>
                    <label className="block text-sm font-semibold">Description<textarea value={listingForm.description} onChange={(e) => setListingForm({...listingForm,description:e.target.value})} rows="3" className="mt-1 w-full rounded-xl border border-[#e3d2bd] px-3 py-2.5 font-normal dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label>
                    <button disabled={listingSaving} type="submit" className="w-full rounded-xl bg-[#9e531a] px-4 py-3 font-semibold text-[#faf5ed] hover:bg-[#844212] disabled:opacity-60 dark:bg-[#b86b43] dark:hover:bg-[#9e531a]">{listingSaving ? "Saving..." : editingListingId ? "Save changes" : "Add listing"}</button>
                  </div>
                </form>
                <div className="space-y-3"><h2 className="text-xl font-extrabold">Existing listings ({stays.length})</h2>{stays.map((stay) => <div key={stay.id} className="flex flex-col gap-3 rounded-2xl border border-[#e8dac8] bg-[#fffdf9] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#4a3327] dark:bg-[#2a1c15]"><div className="min-w-0"><p className="font-bold">{stay.name || stay.title || "Unnamed listing"}{!stay.status && !String(stay.id).startsWith("curated-") && <span className="ml-2 inline-block rounded-full border border-[#e3c499] bg-[#fbf0df] px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-[#844212] dark:border-[#63442e] dark:bg-[#3f291c] dark:text-[#f0d9a8]">Legacy · no status</span>}</p><p className="text-sm text-[#6e5242] dark:text-[#b89f8b]">{stay.location || "Palampur"} · ₹{Number(stay.rent ?? stay.price ?? 0).toLocaleString("en-IN")} · {stay.availability || "Availability not set"}{stay.status && stay.status !== "Approved" ? ` · ${stay.status}` : ""}</p></div><div className="flex shrink-0 gap-2"><button type="button" onClick={() => startEditListing(stay)} className="rounded-full border border-[#dcc7ae] px-3 py-1.5 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]">Edit</button><button type="button" onClick={() => removeListing(stay.id)} className="rounded-full border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-600 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/40">Delete</button></div></div>)}</div>
              </div>
              </div>
            )}

            {adminTab === "requests" && (
              <div>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-extrabold">Visit requests</h2><p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">Review student visit requests and keep old decisions organized.</p></div><div className="flex rounded-full bg-[#f4ebdf] p-1 dark:bg-[#2a1c15]"><button type="button" onClick={() => setRequestView("active")} className={`rounded-full px-4 py-2 text-sm font-semibold ${requestView === "active" ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3a271d] dark:text-[#f0d9a8]" : "text-[#5a3e2e] dark:text-[#decbb8]"}`}>Active</button><button type="button" onClick={() => setRequestView("archived")} className={`rounded-full px-4 py-2 text-sm font-semibold ${requestView === "archived" ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3a271d] dark:text-[#f0d9a8]" : "text-[#5a3e2e] dark:text-[#decbb8]"}`}>Archived ({visitRequests.filter((item) => item.status === "Archived").length})</button><button type="button" onClick={() => setRequestView("closed")} className={`rounded-full px-4 py-2 text-sm font-semibold ${requestView === "closed" ? "bg-[#fffdf9] text-[#9e531a] shadow-sm dark:bg-[#3a271d] dark:text-[#f0d9a8]" : "text-[#5a3e2e] dark:text-[#decbb8]"}`}>Closed ({visitRequests.filter((item) => item.status === "Closed").length})</button></div></div>
                {visitRequests.filter((item) => requestView === "archived" ? item.status === "Archived" : requestView === "closed" ? item.status === "Closed" : item.status !== "Archived" && item.status !== "Closed").length === 0 ? <div className="rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-8 text-center dark:border-[#4a3327] dark:bg-[#2a1c15]"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#f6ede0] text-[#9e531a] dark:bg-[#3a271d] dark:text-[#e6c88a]"><PartyPopper size={27} /></div><p className="font-bold">{requestView === "archived" ? "No archived requests" : requestView === "closed" ? "No closed requests" : "No active visit requests"}</p><p className="mt-1 text-sm text-[#6e5242] dark:text-[#b89f8b]">{requestView === "archived" ? "Archived requests are kept here." : requestView === "closed" ? "Requests you have closed will appear here." : "New student visit requests will appear here."}</p></div> : <div className="grid gap-4 md:grid-cols-2">{visitRequests.filter((item) => requestView === "archived" ? item.status === "Archived" : requestView === "closed" ? item.status === "Closed" : item.status !== "Archived" && item.status !== "Closed").map((request) => <article key={request.id} className="relative rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm transition hover:shadow-md dark:border-[#4a3327] dark:bg-[#2a1c15]"><div className="flex items-start justify-between gap-3 pr-1"><div className="min-w-0"><h3 className="wrap-break-word font-bold">{request.listingName || "Stay visit"}</h3><p className="mt-1 break-all text-sm text-[#6e5242] dark:text-[#b89f8b]">{request.studentName || "Student"} · {request.studentEmail || "No email"}</p></div><span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${request.status === "Accepted" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : request.status === "Rejected" ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300" : request.status === "Archived" || request.status === "Closed" ? "bg-[#f2e8da] text-[#5a3e2e] dark:bg-[#3a271d] dark:text-[#b89f8b]" : "bg-[#f4ebdf] text-[#7f3f10] dark:bg-[#462f23] dark:text-[#f0d9a8]"}`}>{request.status === "Accepted" ? "✓ Accepted" : request.status === "Rejected" ? "♡ Rejected" : request.status === "Archived" ? "Archived" : request.status === "Closed" ? "Closed" : "◷ Pending"}</span></div><div className="mt-3 space-y-1 wrap-break-word text-sm text-[#5a3e2e] dark:text-[#decbb8]"><p>Phone: {request.phone || "Not provided"}</p><p>Preferred date: {request.visitDate || "Not provided"}</p></div>{request.status === "Pending" && <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => updateVisitRequest(request.id,"Accepted")} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"><CheckCircle2 size={16} /> Accept</button><button type="button" onClick={() => updateVisitRequest(request.id,"Rejected")} className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white">Reject</button></div>}{(request.status === "Accepted" || request.status === "Rejected") && requestView === "active" && <div className="mt-4 flex flex-wrap items-center gap-2"><button type="button" onClick={() => closeAdminRequest(request.id)} className="rounded-full border border-[#dcc7ae] px-4 py-2 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:text-[#f0d9a8] dark:hover:bg-[#38261d]">Close</button><button type="button" onClick={() => updateVisitRequest(request.id,"Archived")} className="rounded-full border border-[#e3d2bd] px-4 py-2 text-sm font-semibold text-[#5a3e2e] hover:bg-[#faf5ed] dark:border-[#4a3327] dark:text-[#decbb8] dark:hover:bg-[#38261d]">Archive</button></div>}{request.status === "Archived" && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs text-[#6e5242] dark:text-[#b89f8b]">Archived record</span><button type="button" onClick={() => updateVisitRequest(request.id,"Rejected")} className="rounded-full border border-[#dcc7ae] px-3 py-1.5 text-xs font-semibold text-[#4a3124] dark:border-[#573d2f] dark:text-[#f0d9a8]">Restore</button><button type="button" onClick={() => deleteAdminRequest(request.id)} className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:text-rose-300">Delete permanently</button></div>}{request.status === "Closed" && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs text-[#6e5242] dark:text-[#b89f8b]">Closed record</span><button type="button" onClick={() => deleteAdminRequest(request.id)} className="rounded-full border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:text-rose-300">Delete permanently</button></div>}</article>)}</div>}
              </div>
            )}
          </div>
        </section>
      )}

      <main id="home" className="relative z-10">
        <section className="hero-section hero-warm-bg relative overflow-hidden pb-10 sm:pb-14">
          {/* Seamless Cozy Bedroom-Window Background Atmosphere (Replaces Mountain Illustration) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)]">
            {/* Full-bleed cozy wooden window & sheer curtain backdrop */}
            <img
              src="/assets/aistudio/5e4d882ef07de1454d128742cf6224b4_71632fbf.jpg"
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover object-[center_28%] brightness-[1.04] contrast-[0.98] saturate-[0.9] transition-all duration-1000 ease-in-out ${
                theme === "night" ? "opacity-0" : "opacity-[0.34]"
              }`}
            />
            <img
              src="/assets/aistudio/5e4d882ef07de1454d128742cf6224b4_71632fbf.jpg"
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover object-[center_28%] brightness-[0.34] contrast-[1.15] saturate-[0.7] sepia-[0.28] transition-all duration-1000 ease-in-out ${
                theme === "night" ? "opacity-[0.44]" : "opacity-0"
              }`}
            />

            {/* Soft edge-free warm cream (Day) / deep espresso (Night) readability veil */}
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                theme === "night" ? "opacity-0" : "opacity-100"
              }`}
              style={{
                background:
                  "linear-gradient(96deg, rgba(250, 245, 237, 0.9) 0%, rgba(246, 238, 224, 0.74) 48%, rgba(240, 224, 198, 0.44) 100%)",
              }}
            />
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                theme === "night" ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "linear-gradient(96deg, rgba(28, 18, 14, 0.88) 0%, rgba(38, 24, 18, 0.72) 52%, rgba(54, 34, 24, 0.46) 100%)",
              }}
            />

            {/* Light Mode: Champagne Golden-Hour Sunlight Rays, Mocha Leafy Shadows & Softly Moving Birds Outside */}
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                theme === "night" ? "opacity-0" : "opacity-100"
              }`}
            >
              <div
                className="window-sun-shaft absolute -inset-4"
                style={{
                  background:
                    "linear-gradient(125deg, transparent 22%, rgba(255, 248, 226, 0.44) 44%, rgba(230, 200, 138, 0.24) 58%, transparent 76%)",
                }}
              />
              {/* Soft leafy shadow silhouettes dancing lightly on the warm cream wall */}
              <svg
                viewBox="0 0 220 200"
                className="cozy-leaf-shadow absolute -left-4 bottom-0 h-44 w-48 text-[#4a3124]/18 blur-[1px] sm:h-56 sm:w-60"
                fill="currentColor"
              >
                <path d="M24 196 C38 148, 62 110, 102 74 C96 108, 82 146, 48 196Z" />
                <path d="M56 196 C78 154, 114 126, 158 106 C142 138, 118 168, 76 196Z" />
                <path d="M8 172 C24 126, 46 86, 68 42 C72 82, 62 126, 28 172Z" />
              </svg>
              {/* Tiny birds softly flying outside in the sunlit sky */}
              <div className="window-bird-flight-1 absolute left-[52%] top-[14%] hidden sm:block">
                <svg width="16" height="8" viewBox="0 0 24 10" fill="none" className="opacity-65">
                  <path d="M2 7 Q7 1 12 6 Q17 1 22 7" stroke="#6b5041" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <div className="window-bird-flight-2 absolute left-[56%] top-[20%] hidden sm:block">
                <svg width="12" height="7" viewBox="0 0 24 10" fill="none" className="opacity-55">
                  <path d="M2 7 Q7 1.5 12 6 Q17 1.5 22 7" stroke="#6b5041" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Night Mode: Twinkling Champagne Stars & Warm Amber/Copper Indoor Lamp Glow */}
            <div
              className={`absolute inset-0 transition-opacity duration-700 ${
                theme === "night" ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="window-lamp-glow absolute -bottom-10 right-[6%] h-64 w-64 rounded-full blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(230, 200, 138, 0.28) 0%, rgba(184, 107, 67, 0.14) 48%, transparent 74%)",
                }}
              />
              <span className="window-night-twinkle absolute left-[46%] top-[16%] h-1 w-1 rounded-full bg-[#faf3e8] shadow-[0_0_8px_2px_rgba(230,200,138,0.7)]" />
              <span className="window-night-twinkle absolute left-[58%] top-[22%] h-1.5 w-1.5 rounded-full bg-[#faf3e8] shadow-[0_0_8px_2px_rgba(230,200,138,0.7)]" style={{ animationDelay: "1.1s" }} />
              <span className="window-night-twinkle absolute left-[68%] top-[13%] h-1 w-1 rounded-full bg-[#faf3e8] shadow-[0_0_8px_2px_rgba(230,200,138,0.7)]" style={{ animationDelay: "2.1s" }} />
            </div>
          </div>

          <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-5 py-8 sm:gap-8 sm:px-5 sm:py-14 md:grid-cols-2 md:py-24">
            <div className="hero-copy">
              <p className="hero-enter mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#e8dac8] bg-[#fffdf9]/95 px-4 py-2 text-xs font-semibold text-[#7f3f10] shadow-xs sm:mb-4 sm:text-sm dark:border-[#573d2f] dark:bg-[#2a1c15]/90 dark:text-[#f0d9a8]">
                <MapPin size={14} className="text-[#9e531a] dark:text-[#e6c88a]" /> Student stays in Palampur
              </p>

              <h1 className="hero-enter-2 max-w-full wrap-break-word text-[2rem] font-extrabold leading-[1.08] tracking-tight text-[#221610] sm:text-5xl md:max-w-xl md:text-6xl dark:text-[#faf3e8]">
                Find a place that feels like{" "}
                <span className="text-[#9e531a] dark:text-[#e6c88a]">home.</span>
              </h1>

              <p className="hero-enter-3 mt-4 max-w-lg text-[15px] leading-6 text-[#5a3e2e] sm:mt-5 sm:text-lg sm:leading-7 dark:text-[#decbb8]">
                Explore student-friendly PGs and rooms near your colleges
                and universities in Palampur, Himachal Pradesh.
              </p>

              <a
                href="#stays"
                className="hero-enter-3 mt-5 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#9e531a] to-[#b86b43] px-6 py-3 font-semibold text-[#faf5ed] shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.985] sm:mt-7 dark:from-[#b86b43] dark:to-[#9e531a] dark:shadow-[0_8px_24px_rgba(230,200,138,0.22)]"
              >
                Find your stay <Search size={18} />
              </a>
            </div>

            <div className="relative overflow-hidden rounded-3xl hero-photo bg-[#e8dac6] shadow-md md:rounded-4xl dark:bg-[#1a110d] dark:ring-1 dark:ring-[#593e30]/70 dark:shadow-[0_24px_60px_rgba(12,7,5,0.52)]">
              <img
                src="/assets/aistudio/home_3c97d003.jpg"
                alt="Sunlit cozy bedroom with warm golden sunlight, indoor plants, and serene window view"
                referrerPolicy="no-referrer"
                className={`h-64 w-full rounded-3xl object-cover object-center transition-all duration-700 sm:h-80 md:h-[26rem] ${
                  theme === "night"
                    ? "brightness-[0.58] contrast-[1.14] saturate-[0.76] sepia-[0.28]"
                    : "brightness-[1.03] contrast-[0.98] saturate-[0.92]"
                }`}
              />
              {/* Soft champagne golden-hour glaze over the home photo in Light Mode */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-700 ${
                  theme === "night" ? "opacity-0" : "opacity-100"
                }`}
                style={{
                  background:
                    "radial-gradient(circle at 20% 42%, rgba(255, 248, 224, 0.22), transparent 58%), linear-gradient(125deg, rgba(230, 200, 138, 0.16) 0%, rgba(247, 236, 214, 0.08) 100%)",
                }}
              />
              {/* Subtle warm amber & champagne rim shimmer over the home photo in Night Mode */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-700 ${
                  theme === "night" ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "radial-gradient(circle at 22% 38%, rgba(230, 200, 138, 0.18), transparent 52%), radial-gradient(circle at 68% 72%, rgba(184, 107, 67, 0.18), transparent 55%)",
                }}
              />
            </div>
          </div>
        </section>

        <section id="stays" className="mx-auto w-full max-w-7xl px-4 py-9 sm:px-5 sm:py-14">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
              Explore accommodation
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#221610] md:text-4xl dark:text-[#faf3e8]">
              {showWishlist ? "Your Saved Stays" : "Find Your Perfect Student Stay"}
            </h2>
            <p className="mt-3 max-w-2xl text-[#5a3e2e] dark:text-[#decbb8]">
              {showWishlist
                ? "All the rooms and PGs you have saved, together in one place."
                : "Search nearby institutions, explore student-friendly stays, and compare rent, furnishing, and facilities in one place."}
            </p>
          </div>

          {!showWishlist && <div className="mb-8 rounded-3xl border border-[#e8dac8] bg-[#fffdf9]/95 p-5 shadow-sm backdrop-blur-md transition-colors dark:border-[#4a3327] dark:bg-[#2a1c15]/94">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2a1b13] dark:text-[#faf3e8]">University / college</span>
                <select
                  value={institution}
                  onChange={(event) => setInstitution(event.target.value)}
                  className="w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 text-[#221610] transition-colors dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"
                >
                  {institutions.map((college) => <option key={college} value={college}>{college}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2a1b13] dark:text-[#faf3e8]">Location</span>
                <select
                  value={locationFilter}
                  onChange={(event) => setLocationFilter(event.target.value)}
                  className="w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 text-[#221610] transition-colors dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"
                >
                  {locations.map((area) => <option key={area} value={area}>{area}</option>)}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2a1b13] dark:text-[#faf3e8]">
                  Room type
                </span>
                <select
                  value={roomType}
                  onChange={(event) => setRoomType(event.target.value)}
                  className="w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 text-[#221610] transition-colors dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"
                >
                  <option>All types</option>
                  <option>Girls PG</option>
                  <option>Boys PG</option>
                  <option>Private Room</option>
                  <option>Shared Room</option>
                  <option>Hostel</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#2a1b13] dark:text-[#faf3e8]">
                  Maximum monthly rent
                </span>
                <select
                  value={maxRent}
                  onChange={(event) => setMaxRent(event.target.value)}
                  className="w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 text-[#221610] transition-colors dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]"
                >
                  <option value="5000">Up to ₹5,000</option>
                  <option value="7000">Up to ₹7,000</option>
                  <option value="10000">Up to ₹10,000</option>
                  <option value="20000">Up to ₹20,000</option>
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#efe4d6] pt-4 sm:gap-5 dark:border-[#422c21]">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#4a3124] dark:text-[#efe3d5]">
                <input
                  type="checkbox"
                  checked={wifiOnly}
                  onChange={(event) => setWifiOnly(event.target.checked)}
                  className="h-4 w-4 accent-[#9e531a] dark:accent-[#e6c88a]"
                />
                Wi-Fi available
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[#4a3124] dark:text-[#efe3d5]">
                <input
                  type="checkbox"
                  checked={mealsOnly}
                  onChange={(event) => setMealsOnly(event.target.checked)}
                  className="h-4 w-4 accent-[#9e531a] dark:accent-[#e6c88a]"
                />
                Meals available
              </label>

              <button
                type="button"
                onClick={() => document.getElementById("stay-results")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#9e531a] to-[#b86b43] px-5 py-2.5 text-sm font-bold text-[#faf5ed] shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 sm:ml-auto sm:w-auto dark:from-[#b86b43] dark:to-[#9e531a] dark:shadow-[0_4px_18px_rgba(230,200,138,0.2)]"
              >
                <Search size={16} /> Show results
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex w-full items-center justify-center gap-2 text-sm font-semibold text-[#9e531a] hover:text-[#6e360f] sm:w-auto dark:text-[#e6c88a] dark:hover:text-[#f0d9a8]"
              >
                <SlidersHorizontal size={16} />
                Reset filters
              </button>
            </div>
          </div>}

          <div id="stay-results" className="mb-5 flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
            <p className="font-semibold text-[#221610] dark:text-[#faf3e8]">
              {loading
                ? "Finding stays for you..."
                : showWishlist
                  ? `${displayedStays.length} saved stay(s)`
                  : `${displayedStays.length} listing(s) found`}
            </p>

            <button
              onClick={loadListings}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-[#e8dac8] bg-[#fffdf9]/95 px-4 py-2 text-sm font-semibold text-[#3b261c] shadow-xs transition hover:bg-[#f6ebdd] disabled:opacity-50 dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#faf3e8] dark:hover:bg-[#3b271e]"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh listings
            </button>
          </div>

          {loading && (
            <div className="py-4" aria-label="Loading stays">
              <PuppyLoader
                message="Finding a cozy little place for you..."
                subMessage="Just a paw-se while we find your stay!"
              />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-rose-900/60 dark:bg-rose-950/50">
              <p className="font-bold text-red-700 dark:text-rose-200">Could not load listings</p>
              <p className="mt-2 text-sm text-red-700 dark:text-rose-300">{error}</p>
              <button
                onClick={loadListings}
                className="mt-4 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && displayedStays.length === 0 && (
            <div className="mx-auto max-w-2xl rounded-3xl border border-[#e8dac8] bg-[#fffdf9] px-6 py-12 text-center shadow-sm sm:px-10 dark:border-[#4a3327] dark:bg-[#2a1c15]">
              <div className={`empty-state-bob relative mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-[#f4e7d6] text-5xl text-[#7f3f10] shadow-inner dark:bg-[#35231b] dark:text-[#e6c88a] ${showWishlist ? "empty-wishlist-icon" : ""}`} aria-hidden="true">
                {showWishlist ? "♡" : "🐾"}
                <span className="absolute -right-2 -top-2 text-xl text-[#9e531a] animate-pulse dark:text-[#e6c88a]">✦</span>
                <span className="absolute -bottom-1 -left-2 text-base text-[#b86b43] animate-pulse dark:text-[#f0d9a8]">✧</span>
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#9e531a] dark:text-[#e6c88a]">
                {showWishlist ? "Your favourites" : "Keep exploring"}
              </p>
              <h3 className="mt-2 text-2xl font-extrabold text-[#221610] dark:text-[#faf3e8]">
                {showWishlist ? "Your wishlist is waiting for a stay!" : "No stays found"}
              </h3>
              <p className="mx-auto mt-3 max-w-md leading-7 text-[#5a3e2e] dark:text-[#decbb8]">
                {showWishlist
                  ? "You haven't saved any rooms or PGs yet. When you find a place you like, tap the heart on its card and it will appear here."
                  : "We couldn't find a stay matching these filters. Try adjusting your choices or clear the filters to see all available listings."}
              </p>
              {showWishlist ? (
                <button
                  type="button"
                  onClick={openStays}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#9e531a] to-[#b86b43] px-6 py-3 font-semibold text-[#faf5ed] transition hover:brightness-110 dark:from-[#b86b43] dark:to-[#9e531a]"
                >
                  <Search size={17} /> Explore stays
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-7 rounded-full bg-linear-to-r from-[#9e531a] to-[#b86b43] px-6 py-3 font-semibold text-[#faf5ed] transition hover:brightness-110 dark:from-[#b86b43] dark:to-[#9e531a]"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {!loading && !error && displayedStays.length > 0 && (
            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayedStays.map((stay, cardIdx) => {
                const name = stay.name || stay.title || "Unnamed stay";
                const type = stay.type || stay.roomType || "Room type not added";
                const rent = Number(stay.rent ?? stay.price ?? 0);
                const { furnitureItems, facilityItems } = splitFurnishingAndFacilities(stay);
                const photos = (
                  Array.isArray(stay.images) && stay.images.length > 0
                    ? stay.images
                    : [stay.image || stay.imageUrl]
                ).filter(Boolean);
                const activePhotoIndex = photos.length > 0 ? (cardPhotoIndex[stay.id] ?? 0) % photos.length : 0;

                return (
                  <article
                    key={stay.id}
                    data-reveal
                    style={{ transitionDelay: `${(cardIdx % 3) * 70}ms` }}
                    className="stay-card group flex h-full flex-col overflow-hidden rounded-3xl border border-[#e8dac8] bg-[#fffdf9]/95 shadow-sm backdrop-blur-sm dark:border-[#4a3327] dark:bg-[#2a1c15]/95"
                  >
                    <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden bg-[#f4eadc] transition-colors sm:aspect-auto sm:h-56 dark:bg-[#35231b]">
                      {photos.length > 0 ? (
                        <img
                          src={photos[activePhotoIndex]}
                          alt={`${name} photograph ${activePhotoIndex + 1}`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#9b8473] dark:text-[#b49c88]">
                          <BedDouble size={42} />
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-[#fffdf9]/95 px-3 py-1.5 text-xs font-bold text-[#7f3f10] shadow-sm backdrop-blur-xs transition-colors dark:border dark:border-[#573d2f] dark:bg-[#1e130e]/92 dark:text-[#f0d9a8]">
                        {type}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(stay.id)}
                        aria-label={wishlist.includes(stay.id) ? "Remove from wishlist" : "Save to wishlist"}
                        className="absolute right-3 top-3 rounded-full bg-[#fffdf9]/95 p-2.5 shadow-sm backdrop-blur-xs transition hover:scale-105 dark:border dark:border-[#573d2f] dark:bg-[#1e130e]/92"
                      >
                        <Heart
                          size={18}
                          className={wishlist.includes(stay.id) ? `${heartPopId === stay.id ? "heart-pop " : ""}fill-red-500 text-red-500` : "text-[#5a3e2e] dark:text-[#efe3d5]"}
                        />
                      </button>

                      {photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => cycleCardPhoto(stay.id, photos.length, -1, e)}
                            aria-label={`Previous photo for ${name}`}
                            className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#fffdf9]/90 text-[#221610] shadow-sm backdrop-blur-xs transition hover:bg-[#fffdf9] md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100 dark:bg-[#1e130e]/88 dark:text-[#faf3e8] dark:hover:bg-[#35231b]"
                          >
                            <ChevronLeft size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => cycleCardPhoto(stay.id, photos.length, 1, e)}
                            aria-label={`Next photo for ${name}`}
                            className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#fffdf9]/90 text-[#221610] shadow-sm backdrop-blur-xs transition hover:bg-[#fffdf9] md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100 dark:bg-[#1e130e]/88 dark:text-[#faf3e8] dark:hover:bg-[#35231b]"
                          >
                            <ChevronRight size={17} />
                          </button>
                          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-[#221610]/75 px-2.5 py-1.5 backdrop-blur-xs dark:bg-[#160e0a]/85">
                            {photos.map((_, idx) => (
                              <button
                                key={`${stay.id}-dot-${idx}`}
                                type="button"
                                onClick={(e) => setCardPhoto(stay.id, idx, e)}
                                aria-label={`Show photo ${idx + 1} of ${photos.length}`}
                                className={`compact-dot h-2 rounded-full transition-all ${idx === activePhotoIndex ? "w-4 bg-[#faf5ed] dark:bg-[#e6c88a]" : "w-2 bg-[#faf5ed]/55 hover:bg-[#faf5ed]/85"}`}
                              />
                            ))}
                          </div>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedStay(stay)}
                        aria-label={`View details for ${name}`}
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#fffdf9]/95 px-3 py-2 text-sm font-semibold text-[#3b261c] shadow-sm backdrop-blur-xs transition hover:bg-[#f6ebdd] hover:text-[#7f3f10] dark:border dark:border-[#573d2f] dark:bg-[#1e130e]/92 dark:text-[#faf3e8] dark:hover:bg-[#35231b] dark:hover:text-[#e6c88a]"
                      >
                        <Eye size={16} /> View
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-xl font-bold text-[#221610] dark:text-[#faf3e8]">{name}</h3>

                      <p className="mt-2 flex items-start gap-2 text-sm text-[#6b5041] dark:text-[#c7b09d]">
                        <MapPin size={17} className="mt-0.5 shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                        <span>{stay.location || "Palampur"}</span>
                      </p>

                      {stay.institution && (
                        <p className="mt-1.5 flex items-start gap-2 text-sm text-[#5a3e2e] dark:text-[#decbb8]">
                          <GraduationCap size={17} className="mt-0.5 shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                          <span>{stay.institution}</span>
                        </p>
                      )}

                      <div className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
                        <p className="flex items-center gap-1.5 text-[#5a3e2e] dark:text-[#decbb8]">
                          <Bath size={15} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                          <span className="truncate">{stay.bathroom || "Attached"}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-[#5a3e2e] dark:text-[#decbb8]">
                          <Utensils size={15} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                          <span className="truncate">{stay.meals || "Not specified"}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-[#5a3e2e] dark:text-[#decbb8]">
                          <BedDouble size={15} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                          <span className="truncate">{stay.beds ? `${stay.beds} bed(s)` : "Beds flexible"}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-[#5a3e2e] dark:text-[#decbb8]">
                          <Wifi size={15} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                          <span className="truncate">
                            {facilityItems.some((item) => {
                              const lower = String(item).toLowerCase();
                              return lower.includes("wi-fi") || lower.includes("wifi");
                            })
                              ? "Wi-Fi available"
                              : "Wi-Fi not listed"}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 space-y-3 border-t border-[#efe4d6] pt-3.5 dark:border-[#422c21]">
                        {furnitureItems.length > 0 && (
                          <div>
                            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7f3f10] dark:text-[#e6c88a]">
                              <BedDouble size={13} /> Furnished With
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {furnitureItems.map((item, index) => (
                                <span
                                  key={`furniture-${stay.id}-${index}`}
                                  className="rounded-lg border border-[#e8d7c3] bg-[#faf2e6] px-2.5 py-1 text-xs font-medium text-[#3b261c] transition-colors dark:border-[#593e30] dark:bg-[#35231b] dark:text-[#f0d9a8]"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {facilityItems.length > 0 && (
                          <div>
                            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5a3e2e] dark:text-[#d6c2ae]">
                              <ShieldCheck size={13} className="text-[#9e531a] dark:text-[#e6c88a]" /> Facilities &amp; Amenities
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {facilityItems.map((facility, index) => (
                                <span
                                  key={`facility-${stay.id}-${index}`}
                                  className="rounded-lg border border-[#e5d9ca] bg-[#f7efe4] px-2.5 py-1 text-xs font-medium text-[#4a3124] transition-colors dark:border-[#4e362a] dark:bg-[#231712] dark:text-[#e3d2c0]"
                                >
                                  {facility}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {furnitureItems.length === 0 && facilityItems.length === 0 && (
                          <p className="text-xs text-[#6b5041] dark:text-[#b49c88]">
                            Furnishing and amenity details available on visit.
                          </p>
                        )}
                      </div>

                      {stay.description && (
                        <p className="mt-4 text-sm leading-6 text-[#5a3e2e] dark:text-[#decbb8]">
                          {stay.description}
                        </p>
                      )}

                      <div className="mt-auto pt-4">
                        <div className="flex items-end justify-between gap-2 border-t border-[#efe4d6] pt-4 dark:border-[#422c21]">
                          <div>
                            <p className="text-xs text-[#6b5041] dark:text-[#b49c88]">Monthly rent</p>
                            <p className="text-2xl font-extrabold text-[#7f3f10] dark:text-[#e6c88a]">
                              ₹{rent.toLocaleString("en-IN")}
                              <span className="text-sm font-medium text-[#6b5041] dark:text-[#b49c88]">/month</span>
                            </p>
                          </div>
                          <ShareHeartButton
                            stay={stay}
                            onShareReady={handleShareReady}
                            variant="card"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => { setBookingMessage(""); setBookingError(""); setBookingStay(stay); }}
                          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-4 py-3 font-semibold text-[#faf5ed] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.985] dark:from-[#b86b43] dark:to-[#9e531a] dark:shadow-[0_6px_20px_rgba(230,200,138,0.18)]"
                        >
                          <CalendarDays size={18} /> Book a visit
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          
        
        </section>

        {(() => {
          const matchedSharedStay =
            sharedStayId && currentUser && isEmailVerified && !loading
              ? stays.find((item) => item.id === sharedStayId) || null
              : null;
          const activeStay = selectedStay || matchedSharedStay;
          if (!activeStay) return null;
          const { furnitureItems, facilityItems } = splitFurnishingAndFacilities(activeStay);
          const photos = (Array.isArray(activeStay.images) ? activeStay.images : []).filter(Boolean);
          const allPhotos = photos.length ? photos : [activeStay.image || activeStay.imageUrl].filter(Boolean);
          return (
            <div className={`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#1c120e]/65 p-3 sm:p-4 dark:bg-[#0d0806]/78 ${closingModal === "stay" ? "is-closing" : ""}`} onClick={closeStayDetails}>
              <section role="dialog" aria-modal="true" aria-label="Stay details" className={`modal-panel max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-2xl transition-colors sm:p-7 dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#faf3e8] ${closingModal === "stay" ? "is-closing" : ""}`} onClick={(event) => event.stopPropagation()}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold uppercase tracking-wide text-[#9e531a] dark:text-[#e6c88a]">Stay details</p>
                    <h2 className="mt-1 wrap-break-word text-2xl font-extrabold text-[#221610] dark:text-[#faf3e8]">{activeStay.name || activeStay.title || "Stay details"}</h2>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <ShareHeartButton
                      stay={activeStay}
                      onShareReady={handleShareReady}
                      variant="detail"
                    />
                    <button type="button" onClick={closeStayDetails} aria-label="Close details" className="shrink-0 rounded-full p-2 text-[#4a3124] hover:bg-[#f6ebdd] dark:text-[#decbb8] dark:hover:bg-[#3b271e]"><X size={20} /></button>
                  </div>
                </div>

                {allPhotos.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {allPhotos.map((photo, index) => (
                      <img
                        key={`${activeStay.id}-photo-${index}`}
                        src={photo}
                        alt={`${activeStay.name || "Accommodation"} photograph ${index + 1}`}
                        className={`w-full rounded-2xl object-cover ${index === 0 && allPhotos.length % 2 === 1 ? "h-48 sm:col-span-2 sm:h-56" : "h-44"}`}
                        loading="lazy"
                      />
                    ))}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#e8dac8] bg-[#faf3e9] p-4 text-sm transition-colors dark:border-[#4e362a] dark:bg-[#35231b]">
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Type</span><br /><strong>{activeStay.type || activeStay.roomType || "Not specified"}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Location</span><br /><strong>{activeStay.location || "Palampur"}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Institution</span><br /><strong>{activeStay.institution || "Not specified"}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Monthly rent</span><br /><strong className="text-[#7f3f10] dark:text-[#e6c88a]">₹{Number(activeStay.rent ?? activeStay.price ?? 0).toLocaleString("en-IN")}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Bathroom</span><br /><strong>{activeStay.bathroom || "Attached"}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Meals</span><br /><strong>{activeStay.meals === true ? "Available" : activeStay.meals === false ? "Not included" : activeStay.meals || "Not specified"}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Beds in room</span><br /><strong>{activeStay.beds || "Not specified"}</strong></p>
                  <p className="min-w-0 break-words"><span className="text-[#6b5041] dark:text-[#b49c88]">Furnishing</span><br /><strong>{activeStay.furnished || "Not specified"}</strong></p>
                </div>

                {activeStay.description && (
                  <p className="mt-4 text-sm leading-6 text-[#5a3e2e] sm:text-base dark:text-[#decbb8]">{activeStay.description}</p>
                )}

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#e8d7c3] bg-[#faf2e6] p-4 transition-colors dark:border-[#593e30] dark:bg-[#35231b]">
                    <p className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7f3f10] dark:text-[#e6c88a]">
                      <BedDouble size={15} /> Furnished With
                    </p>
                    {furnitureItems.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {furnitureItems.map((item, index) => (
                          <span key={`detail-furniture-${index}`} className="rounded-lg border border-[#e8dac8] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#3b261c] dark:border-[#573d2f] dark:bg-[#221610] dark:text-[#f0d9a8]">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6b5041] dark:text-[#b49c88]">Furnishing items available on request.</p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#e5d9ca] bg-[#f7efe4] p-4 transition-colors dark:border-[#4e362a] dark:bg-[#231712]">
                    <p className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4a3124] dark:text-[#efe3d5]">
                      <ShieldCheck size={15} className="text-[#9e531a] dark:text-[#e6c88a]" /> Facilities &amp; Amenities
                    </p>
                    {facilityItems.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {facilityItems.map((item, index) => (
                          <span key={`detail-facility-${index}`} className="rounded-lg border border-[#e5d9ca] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#4a3124] dark:border-[#4e362a] dark:bg-[#1a110d] dark:text-[#e3d2c0]">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6b5041] dark:text-[#b49c88]">Additional facilities available on request.</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBookingMessage("");
                    setBookingError("");
                    setBookingStay(activeStay);
                    setSelectedStay(null);
                    if (sharedStayId) {
                      setSharedStayId("");
                      clearStayUrlParam();
                    }
                  }}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-4 py-3 font-semibold text-[#faf5ed] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.985] dark:from-[#b86b43] dark:to-[#9e531a]"
                >
                  <CalendarDays size={18} /> Book a visit
                </button>
              </section>
            </div>
          );
        })()}

        {bookingStay && (
          <div className={`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#1c120e]/65 p-4 dark:bg-[#0d0806]/78 ${closingModal === "booking" ? "is-closing" : ""}`} onClick={() => { if (!bookingSubmitting) closeWithAnimation("booking", () => { setBookingStay(null); setBookingError(""); }); }}>
            <section role="dialog" aria-modal="true" aria-label="Book a visit" className={`modal-panel w-full max-w-md rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-6 shadow-2xl transition-colors dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#faf3e8] ${closingModal === "booking" ? "is-closing" : ""}`} onClick={(event) => event.stopPropagation()}>
              <div className="flex items-start justify-between gap-4"><div><p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#9e531a] dark:text-[#e6c88a]"><Sparkles size={15} /> A little step closer</p><h2 className="mt-1 text-2xl font-extrabold text-[#221610] dark:text-[#faf3e8]">Book a visit</h2><p className="mt-1 text-sm text-[#5a3e2e] dark:text-[#decbb8]">{bookingStay.name || bookingStay.title}</p></div><button type="button" onClick={() => { if (!bookingSubmitting) closeWithAnimation("booking", () => { setBookingStay(null); setBookingError(""); }); }} disabled={bookingSubmitting} aria-label="Close booking form" className="rounded-full p-2 text-[#4a3124] hover:bg-[#f6ebdd] dark:text-[#decbb8] dark:hover:bg-[#3b271e]"><X size={20} /></button></div>
              {!currentUser && <p className="mt-4 rounded-xl bg-[#f4eadc] p-3 text-sm text-[#7f3f10] dark:bg-[#35231b] dark:text-[#f0d9a8]">Please log in to submit a visit request.</p>}
              {bookingMessage ? <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-center text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"><div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-600 dark:bg-[#2a1c15] dark:text-emerald-300"><PartyPopper size={25} /></div><p className="font-bold">Request sent with love!</p><p className="mt-1">{bookingMessage}</p></div> : <form className="mt-5 space-y-4" onSubmit={handleBookingSubmit}>
                {bookingError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-rose-950/60 dark:text-rose-200">{bookingError}</p>}
                <label className="block text-sm font-semibold">Your name<input required name="visitorName" autoComplete="name" className="mt-1 w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 font-normal text-[#221610] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Enter your name" /></label>
                <label className="block text-sm font-semibold">Phone number<input required name="visitorPhone" type="tel" pattern="[0-9+() -]{7,18}" autoComplete="tel" className="mt-1 w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 font-normal text-[#221610] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" placeholder="Enter phone number" /></label>
                <label className="block text-sm font-semibold">Preferred visit date<input required name="visitDate" type="date" min={new Date().toLocaleDateString("en-CA")} className="mt-1 w-full rounded-xl border border-[#e6d6c3] bg-[#faf5ed] px-3 py-3 font-normal text-[#221610] dark:border-[#573d2f] dark:bg-[#1a110d] dark:text-[#faf3e8]" /></label>
                <button type="submit" disabled={bookingSubmitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-4 py-3 font-semibold text-[#faf5ed] transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 dark:from-[#b86b43] dark:to-[#9e531a]"><CalendarDays size={18} /> {bookingSubmitting ? "Sending..." : "Send visit request"}</button>
              </form>}
              {bookingMessage && <button type="button" onClick={() => closeWithAnimation("booking", () => { setBookingStay(null); setBookingError(""); })} className="mt-4 w-full rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-4 py-3 font-semibold text-[#faf5ed] transition hover:brightness-110 dark:from-[#b86b43] dark:to-[#9e531a]">Done</button>}
            </section>
          </div>
        )}

        <section id="colleges" className="border-y border-[#e8dac8] bg-[#fffdf9]/90 py-14 backdrop-blur-md transition-colors duration-300 dark:border-[#3e2a20] dark:bg-[#221610]/90">
          <div className="mx-auto max-w-7xl px-5">
            <p className="text-sm font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
              Student-focused
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-[#221610] dark:text-[#faf3e8]">
              Explore by institution
            </h2>

            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {institutions.map((college) => (
                <button
                  key={college}
                  type="button"
                  onClick={() => {
                    setInstitution(college);
                    setShowWishlist(false);
                    document
                      .getElementById("stays")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="rounded-2xl border border-[#e8dac8] bg-[#faf3e9] p-5 text-left font-semibold text-[#221610] shadow-xs transition hover:-translate-y-0.5 hover:border-[#b86b43] hover:bg-[#f4e8d8] hover:shadow-md dark:border-[#4a3327] dark:bg-[#2a1c15] dark:text-[#faf3e8] dark:hover:border-[#e6c88a]/65 dark:hover:bg-[#38251c]"
                >
                  <GraduationCap
                    className="mb-3 text-[#9e531a] dark:text-[#e6c88a]"
                    size={25}
                  />
                  {college}
                  <p className="mt-3 text-sm font-medium text-[#9e531a] dark:text-[#e6c88a]">
                    View stays →
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-5 sm:py-16">
          <div className="overflow-hidden rounded-4xl border border-[#e8dac8] bg-[#f4eadc]/95 p-6 shadow-xl backdrop-blur-md transition-colors duration-300 sm:p-8 md:p-12 dark:border-[#4a3327] dark:bg-[#2a1c15]/95">
            <div className="grid items-center gap-9 md:grid-cols-[1.15fr_0.85fr] md:gap-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9e531a] dark:text-[#e6c88a]">
                  About StayHunt
                </p>
                <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight text-[#221610] sm:text-4xl dark:text-[#faf3e8]">
                  Finding the right stay, made simpler.
                </h2>
                <p className="mt-5 max-w-2xl leading-7 text-[#5a3e2e] dark:text-[#decbb8]">
                  Moving to a new city for studies can feel overwhelming.
                  StayHunt helps students explore PGs and rooms around your
                  colleges and universities in Palampur, compare important
                  details, and shortlist places that suit their needs.
                </p>
                <p className="mt-3 max-w-2xl leading-7 text-[#5a3e2e] dark:text-[#decbb8]">
                  From room type and monthly rent to facilities and location,
                  the aim is to bring useful accommodation information together
                  in one simple place.
                </p>
                <a
                  href="#stays"
                  onClick={() => setShowWishlist(false)}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#9e531a] to-[#b86b43] px-6 py-3 font-semibold text-[#faf5ed] transition hover:brightness-110 dark:from-[#b86b43] dark:to-[#9e531a] dark:shadow-[0_6px_22px_rgba(230,200,138,0.2)]"
                >
                  Browse listings <Search size={17} />
                </a>
              </div>

              <div className="rounded-3xl border border-[#e8dac8] bg-[#fffdf9] p-5 shadow-sm transition-colors sm:p-6 dark:border-[#4e362a] dark:bg-[#221610]">
                <h3 className="text-lg font-extrabold text-[#221610] dark:text-[#faf3e8]">
                  What you can do on StayHunt
                </h3>
                <div className="mt-5 space-y-5">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f4e7d6] text-[#9e531a] transition-colors dark:bg-[#35231b] dark:text-[#e6c88a]">
                      <Search size={21} />
                    </span>
                    <div>
                      <p className="font-bold text-[#221610] dark:text-[#faf3e8]">Easy exploration</p>
                      <p className="mt-1 text-sm leading-6 text-[#5a3e2e] dark:text-[#decbb8]">
                        Browse stays and compare rent, room types and listed facilities.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f4e7d6] text-[#9e531a] transition-colors dark:bg-[#35231b] dark:text-[#e6c88a]">
                      <MapPin size={21} />
                    </span>
                    <div>
                      <p className="font-bold text-[#221610] dark:text-[#faf3e8]">Student-focused locations</p>
                      <p className="mt-1 text-sm leading-6 text-[#5a3e2e] dark:text-[#decbb8]">
                        Explore accommodation around institutions in and near Palampur.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f4e7d6] text-[#9e531a] transition-colors dark:bg-[#35231b] dark:text-[#e6c88a]">
                      <Heart size={21} />
                    </span>
                    <div>
                      <p className="font-bold text-[#221610] dark:text-[#faf3e8]">Save your favourites</p>
                      <p className="mt-1 text-sm leading-6 text-[#5a3e2e] dark:text-[#decbb8]">
                        Keep the stays you like together in your personal wishlist.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-6 rounded-2xl bg-linear-to-r from-[#2b1c15] via-[#4a2b19] to-[#874518] px-5 py-4 text-[#faf3e8] transition-colors dark:border dark:border-[#593e30] dark:from-[#382319] dark:via-[#61341b] dark:to-[#9e531a]">
                  <p className="text-lg font-extrabold text-[#faf3e8]">Your stay. Your comfort. Your choice.</p>
                  <p className="mt-1 text-sm leading-6 text-[#f0d9a8]">
                    Making the student stay search a little easier.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>


      </main>

      <footer className="relative z-10 border-t border-[#e8dac8] bg-[#f6eee3]/95 px-5 pb-6 pt-10 backdrop-blur-md transition-colors duration-300 dark:border-[#3e2a20] dark:bg-[#221610]/96">
        <div className="mx-auto grid max-w-7xl gap-9 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <a href="#home" onClick={scrollToTop} className="inline-flex items-center text-2xl font-extrabold tracking-tight text-[#221610] dark:text-[#faf3e8]">
              Stay<span className="text-[#9e531a] dark:text-[#e6c88a]">Hunt</span><Sparkles size={15} className="ml-1 text-[#b86b43] dark:text-[#e6c88a]" />
            </a>
            <p className="mt-3 max-w-md text-sm leading-7 text-[#5a3e2e] dark:text-[#decbb8]">A student-focused accommodation finder to help you explore rooms and PGs around Palampur and nearby institutions.</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#9e531a] dark:text-[#e6c88a]">Your stay. Your comfort. Your choice.</p>
          </div>
          <div>
            <h3 className="font-extrabold text-[#221610] dark:text-[#faf3e8]">Quick links</h3>
            <div className="mt-4 flex flex-col items-start gap-3 text-sm text-[#5a3e2e] dark:text-[#decbb8]">
              <button type="button" onClick={openStays} className="transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]">Explore stays</button>
              <button type="button" onClick={openWishlist} className="transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]">My wishlist</button>
              <a href="#about" className="transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]">About us</a>
              <button type="button" onClick={() => setLegalModalType("terms")} className="transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]">Terms &amp; Conditions</button>
              <button type="button" onClick={() => setLegalModalType("privacy")} className="transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]">Privacy Policy</button>
            </div>
          </div>
          <div>
            <h3 className="font-extrabold text-[#221610] dark:text-[#faf3e8]">Contact</h3>
            <div className="mt-4 space-y-3 text-sm text-[#5a3e2e] dark:text-[#decbb8]">
              <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 break-all transition hover:text-[#9e531a] dark:hover:text-[#e6c88a]">
                <Mail size={15} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                <span>Email: {CONTACT_EMAIL}</span>
              </a>
              <p>Palampur, Kangra,<br />Himachal Pradesh, India</p>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-9 flex max-w-7xl flex-col justify-between gap-2 border-t border-[#e8dac8] pt-5 text-xs text-[#6b5041] sm:flex-row dark:border-[#3e2a20] dark:text-[#b49c88]">
          <p>© {new Date().getFullYear()} StayHunt. All rights reserved.</p>
          <p>Made for students, with care · Palampur, Himachal Pradesh</p>
        </div>
      </footer>
      <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        {showBackToTop && <button type="button" onClick={scrollToTop} aria-label="Back to top" title="Back to top" className="floating-action inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e8dac8] bg-[#fffdf9] text-[#7f3f10] transition hover:-translate-y-1 hover:bg-[#f4e7d6] dark:border-[#573d2f] dark:bg-[#2a1c15] dark:text-[#e6c88a] dark:hover:bg-[#38251c]"><ArrowUp size={19} /></button>}
      </div>
        </>
      )}
      {shareModalStay && (
        <ShareOptionsModal
          stay={shareModalStay}
          onClose={() => setShareModalStay(null)}
          onCopied={(msg) => showToast(msg)}
        />
      )}
      {toastMessage && <div role="status" className="fixed bottom-5 left-1/2 z-[140] -translate-x-1/2 rounded-full bg-[#221610] px-5 py-3 text-sm font-semibold text-[#faf5ed] shadow-xl dark:border dark:border-[#593e30] dark:bg-[#35231b] dark:text-[#faf3e8]">{toastMessage}</div>}
      {legalModalType && (
        <LegalModal
          policyType={legalModalType}
          onSwitchPolicy={setLegalModalType}
          onClose={() => setLegalModalType("")}
        />
      )}
    </div>
  );
}

export default App;
