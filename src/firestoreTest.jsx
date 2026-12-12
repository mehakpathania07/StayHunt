import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";
import { enrichAndExpandListings } from "./data/listingsCatalog";

export async function getFirestoreListings() {
  if (!db) {
    return enrichAndExpandListings([]);
  }

  const snapshot = await getDocs(collection(db, "listings"));

  const rawListings = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));

  return enrichAndExpandListings(rawListings);
}
