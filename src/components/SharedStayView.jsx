import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarDays,
  GraduationCap,
  Heart,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Utensils,
} from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  enrichAndExpandListings,
  normalizeStayRecord,
  splitFurnishingAndFacilities,
} from "../data/listingsCatalog";
import { sanitizeStayIdParam, stripPrivateStayFields } from "../utils/shareStay";
import PuppyLoader from "./PuppyLoader";
import ShareHeartButton from "./ShareHeartButton";

export default function SharedStayView({
  stayId,
  onExplore,
  onLogin,
  onShareReady,
  onOpenLegal,
}) {
  const cleanId = sanitizeStayIdParam(stayId);
  const [stay, setStay] = useState(null);
  const [loading, setLoading] = useState(Boolean(cleanId));
  const [unavailable, setUnavailable] = useState(!cleanId);

  useEffect(() => {
    let cancelled = false;

    async function loadSharedStay() {
      if (!cleanId) {
        if (!cancelled) {
          setStay(null);
          setUnavailable(true);
          setLoading(false);
        }
        return;
      }

      if (!cancelled) {
        setLoading(true);
        setUnavailable(false);
      }

      try {
        if (db) {
          const snap = await getDoc(doc(db, "listings", cleanId));
          if (snap.exists()) {
            const raw = { id: snap.id, ...snap.data() };
            // Strictly allow only publicly Approved listings
            if (raw.status === "Approved") {
              const safe = stripPrivateStayFields(normalizeStayRecord(raw));
              if (!cancelled) {
                setStay(safe);
                setUnavailable(false);
                setLoading(false);
              }
              return;
            }
            if (!cancelled) {
              setStay(null);
              setUnavailable(true);
              setLoading(false);
            }
            return;
          }
        }

        // Check Approved catalog entries only when no Firestore doc existed
        const catalogMatch = enrichAndExpandListings([]).find(
          (item) => item.id === cleanId && item.status === "Approved"
        );
        if (!cancelled) {
          if (catalogMatch) {
            setStay(stripPrivateStayFields(catalogMatch));
            setUnavailable(false);
          } else {
            setStay(null);
            setUnavailable(true);
          }
          setLoading(false);
        }
      } catch (err) {
        // Permission denials happen intentionally for Pending/Rejected listings
        console.warn("Shared stay could not be loaded publicly:", err?.code || err);
        if (!cancelled) {
          setStay(null);
          setUnavailable(true);
          setLoading(false);
        }
      }
    }

    void loadSharedStay();
    return () => {
      cancelled = true;
    };
  }, [cleanId]);

  const photos = stay
    ? (Array.isArray(stay.images) ? stay.images : [stay.image || stay.imageUrl]).filter(
        Boolean
      )
    : [];
  const { furnitureItems, facilityItems } = stay
    ? splitFurnishingAndFacilities(stay)
    : { furnitureItems: [], facilityItems: [] };
  const rent = Number(stay?.rent ?? stay?.price ?? 0);

  return (
    <div className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip">
      {/* Shared Listing Header */}
      <header className="sticky top-0 z-30 border-b border-[#e8dac8]/85 bg-[#fffdf9]/92 backdrop-blur-md transition-colors dark:border-[#463025] dark:bg-[#231711]/92">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-3.5 pl-4 pr-14 sm:px-6 sm:pr-16">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dcc7ae] bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#4a3124] transition hover:bg-[#f6ede0] sm:text-sm dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
            >
              <ArrowLeft size={15} />
              Explore
            </button>
            <span className="inline-flex items-center text-xl font-extrabold tracking-tight text-[#221610] sm:text-2xl dark:text-[#faf3e8]">
              Stay<span className="text-[#9e531a] dark:text-[#e6c88a]">Hunt</span>
              <Sparkles size={13} className="ml-1 text-[#b86b43] dark:text-[#e6c88a]" />
            </span>
          </div>

          <button
            type="button"
            onClick={() => onLogin("Please log in to save wishlists and book property visits.")}
            className="shrink-0 whitespace-nowrap rounded-full bg-[#9e531a] px-4 py-2 text-xs font-semibold text-[#faf5ed] transition hover:bg-[#844212] sm:text-sm dark:bg-[#b86b43] dark:hover:bg-[#9e531a]"
          >
            Login
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {loading ? (
          <div className="flex min-h-[55svh] items-center justify-center">
            <PuppyLoader
              message="Opening this shared stay..."
              subMessage="Checking public listing details"
            />
          </div>
        ) : unavailable || !stay ? (
          <section className="mx-auto max-w-lg rounded-3xl border border-[#e8dac8] bg-[#fffdf9]/95 p-8 text-center shadow-lg backdrop-blur-sm dark:border-[#4a3327] dark:bg-[#2a1c15]/95 dark:text-[#faf3e8]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f6ede0] text-[#9e531a] dark:bg-[#3a271d] dark:text-[#e6c88a]">
              <BedDouble size={24} />
            </div>
            <h1 className="text-2xl font-extrabold">This stay isn&apos;t available</h1>
            <p className="mt-2 text-sm leading-6 text-[#6e5242] dark:text-[#b89f8b]">
              The shared link may have expired, been removed, or may not be publicly
              listed yet. Log in to explore approved student stays on StayHunt.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onExplore}
                className="rounded-full bg-[#9e531a] px-5 py-2.5 text-sm font-semibold text-[#faf5ed] hover:bg-[#844212] dark:bg-[#b86b43]"
              >
                Back to StayHunt
              </button>
              <button
                type="button"
                onClick={() => onLogin("")}
                className="rounded-full border border-[#dcc7ae] bg-[#fffdf9] px-5 py-2.5 text-sm font-semibold text-[#4a3124] hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8]"
              >
                Login / Sign up
              </button>
            </div>
          </section>
        ) : (
          <article className="overflow-hidden rounded-3xl border border-[#e8dac8] bg-[#fffdf9]/95 p-5 shadow-[0_24px_70px_rgba(34,22,16,0.12)] backdrop-blur-sm sm:p-8 dark:border-[#4a3327] dark:bg-[#2a1c15]/95 dark:text-[#faf3e8]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#9e531a] dark:text-[#e6c88a]">
                  <ShieldCheck size={14} /> Approved Public Listing
                </p>
                <h1 className="mt-1.5 wrap-break-word text-2xl font-extrabold text-[#221610] sm:text-3xl dark:text-[#faf3e8]">
                  {stay.name || stay.title || "Stay details"}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#6b5041] dark:text-[#c7b09d]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={16} className="text-[#9e531a] dark:text-[#e6c88a]" />
                    {stay.location || "Palampur"}
                  </span>
                  {stay.institution && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap size={16} className="text-[#9e531a] dark:text-[#e6c88a]" />
                      {stay.institution}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ShareHeartButton
                  stay={stay}
                  onShareReady={onShareReady}
                  variant="detail"
                />
                <button
                  type="button"
                  onClick={() =>
                    onLogin("Please log in to save this accommodation to your wishlist.")
                  }
                  aria-label="Log in to save to wishlist"
                  title="Log in to save to wishlist"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dcc7ae] bg-[#fffdf9] text-[#5a3e2e] transition hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                >
                  <Heart size={18} />
                </button>
              </div>
            </div>

            {/* Photos */}
            {photos.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {photos.map((photo, index) => (
                  <img
                    key={`${stay.id}-shared-photo-${index}`}
                    src={photo}
                    alt={`${stay.name || "Accommodation"} photograph ${index + 1}`}
                    className={`w-full rounded-2xl object-cover ${
                      index === 0 && photos.length % 2 === 1
                        ? "h-56 sm:col-span-2 sm:h-72"
                        : "h-48 sm:h-52"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Key Facts */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-[#e8dac8] bg-[#faf3e9] p-4 text-sm sm:grid-cols-4 dark:border-[#4e362a] dark:bg-[#35231b]">
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Type</span>
                <br />
                <strong>{stay.type || stay.roomType || "Not specified"}</strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Monthly rent</span>
                <br />
                <strong className="text-[#7f3f10] dark:text-[#e6c88a]">
                  ₹{rent.toLocaleString("en-IN")}
                </strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Bathroom</span>
                <br />
                <strong className="inline-flex items-center gap-1">
                  <Bath size={14} className="text-[#9e531a] dark:text-[#e6c88a]" />
                  {stay.bathroom || "Attached"}
                </strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Meals</span>
                <br />
                <strong className="inline-flex items-center gap-1">
                  <Utensils size={14} className="text-[#9e531a] dark:text-[#e6c88a]" />
                  {stay.meals || "Not specified"}
                </strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Beds in room</span>
                <br />
                <strong>{stay.beds || "Not specified"}</strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Furnishing</span>
                <br />
                <strong>{stay.furnished || "Not specified"}</strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Availability</span>
                <br />
                <strong>{stay.availability || "Available"}</strong>
              </p>
              <p>
                <span className="text-[#6b5041] dark:text-[#b49c88]">Location</span>
                <br />
                <strong>{stay.location || "Palampur"}</strong>
              </p>
            </div>

            {stay.description && (
              <p className="mt-5 text-sm leading-7 text-[#5a3e2e] sm:text-base dark:text-[#decbb8]">
                {stay.description}
              </p>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#e8d7c3] bg-[#faf2e6] p-4 dark:border-[#593e30] dark:bg-[#35231b]">
                <p className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7f3f10] dark:text-[#e6c88a]">
                  <BedDouble size={15} /> Furnished With
                </p>
                {furnitureItems.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {furnitureItems.map((item, idx) => (
                      <span
                        key={`shared-furn-${idx}`}
                        className="rounded-lg border border-[#e8dac8] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#3b261c] dark:border-[#573d2f] dark:bg-[#221610] dark:text-[#f0d9a8]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6b5041] dark:text-[#b49c88]">
                    Furnishing details available on visit.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-[#e5d9ca] bg-[#f7efe4] p-4 dark:border-[#4e362a] dark:bg-[#231712]">
                <p className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4a3124] dark:text-[#efe3d5]">
                  <ShieldCheck size={15} className="text-[#9e531a] dark:text-[#e6c88a]" />
                  Facilities &amp; Amenities
                </p>
                {facilityItems.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {facilityItems.map((item, idx) => (
                      <span
                        key={`shared-fac-${idx}`}
                        className="rounded-lg border border-[#e5d9ca] bg-[#fffdf9] px-3 py-1 text-xs font-semibold text-[#4a3124] dark:border-[#4e362a] dark:bg-[#1a110d] dark:text-[#e3d2c0]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6b5041] dark:text-[#b49c88]">
                    Additional facilities available on request.
                  </p>
                )}
              </div>
            </div>

            {/* Protected Actions Prompt */}
            <div className="mt-6 rounded-2xl border border-[#e6d5bf] bg-[#fbf4ea] p-4 dark:border-[#573d2f] dark:bg-[#221712]">
              <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-[#6e5242] dark:text-[#c7b09d]">
                <Lock size={13} className="shrink-0 text-[#9e531a] dark:text-[#e6c88a]" />
                Log in to save stays to your wishlist, request a visit, or browse all
                accommodations.
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    onLogin("Please log in to book a property visit.")
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#9e531a] to-[#b86b43] px-4 py-3 text-sm font-semibold text-[#faf5ed] transition hover:-translate-y-0.5 hover:brightness-110 dark:from-[#b86b43] dark:to-[#9e531a]"
                >
                  <CalendarDays size={17} /> Log in to book a visit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onLogin("Please log in to save this accommodation to your wishlist.")
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#dcc7ae] bg-[#fffdf9] px-4 py-3 text-sm font-semibold text-[#4a3124] transition hover:bg-[#f6ede0] dark:border-[#573d2f] dark:bg-[#2c1d16] dark:text-[#f0d9a8] dark:hover:bg-[#3a271d]"
                >
                  <Heart size={17} /> Save to wishlist
                </button>
              </div>
            </div>
          </article>
        )}
      </main>

      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 px-4 py-4 text-center text-xs text-[#6e5242] dark:text-[#b89f8b]">
        <span>StayHunt · Palampur Student Stays</span>
        <button
          type="button"
          onClick={() => onOpenLegal("terms")}
          className="compact-dot underline decoration-[#b86b43]/40 underline-offset-2 hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
          style={{ minHeight: "auto" }}
        >
          Terms &amp; Conditions
        </button>
        <button
          type="button"
          onClick={() => onOpenLegal("privacy")}
          className="compact-dot underline decoration-[#b86b43]/40 underline-offset-2 hover:text-[#9e531a] dark:hover:text-[#e6c88a]"
          style={{ minHeight: "auto" }}
        >
          Privacy Policy
        </button>
      </footer>
    </div>
  );
}
