import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";
import { enrichAndExpandListings } from "./data/listingsCatalog";

/**
 * Fetches accommodation listings in compliance with hardened Firestore rules:
 * - Admins (`includeAll: true`) query the full `listings` collection (including
 *   Pending, Rejected, and legacy listings missing a `status` field).
 * - Non-admins (`includeAll: false`) query only `where("status", "==", "Approved")`,
 *   preventing direct access to Pending/Rejected listings.
 */
export async function getFirestoreListings({ includeAll = false } = {}) {
  if (!db) {
    return enrichAndExpandListings([]);
  }

  const listingsRef = collection(db, "listings");
  const targetQuery = includeAll
    ? listingsRef
    : query(listingsRef, where("status", "==", "Approved"));

  const snapshot = await getDocs(targetQuery);

  const rawListings = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));

  return enrichAndExpandListings(rawListings);
}
