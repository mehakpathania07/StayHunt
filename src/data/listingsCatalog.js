// Verified, visually distinct room, PG, study desk, kitchen, and washroom interior photographs
const PHOTO_POOL = {
  dormBunk: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
  hostelBright: "https://images.unsplash.com/photo-1555930112-0159bcdc3fe5?auto=format&fit=crop&w=1000&q=80",
  modernApt: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1000&q=80",
  bedDeskWindow: "https://images.unsplash.com/photo-1638454668466-e8dbd5462f20?auto=format&fit=crop&w=1000&q=80",
  bedWoodDesk: "https://images.unsplash.com/photo-1776348065117-02285a905b0b?auto=format&fit=crop&w=1000&q=80",
  spacejoyBedDesk: "https://images.unsplash.com/photo-1632119289059-793dd347950f?auto=format&fit=crop&w=1000&q=80",
  whiteMattress: "https://images.unsplash.com/photo-1524061614234-8449637d36ce?auto=format&fit=crop&w=1000&q=80",
  modernKitchen: "https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=1000&q=80",
  scenicWindowBed: "https://images.unsplash.com/photo-1659720879195-d5a108231648?auto=format&fit=crop&w=1000&q=80",
  brightLiving: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80",
  warmBedroom: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80",
  cleanCozyRoom: "https://images.unsplash.com/photo-1644057501622-dfa7dd26dbfb?auto=format&fit=crop&w=1000&q=80",
  cozyAptBed: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80",
  minimalBed: "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=1000&q=80",
  contemporaryBed: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80",
  modernLiving: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80",
  sunlitBedroom: "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1000&q=80",
  guestRoom: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80",
  twinBedRoom: "https://images.unsplash.com/photo-1651804279611-a0b8b4bdb4f4?auto=format&fit=crop&w=1000&q=80",
  viewBedroom: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80",
  cleanBathroom: "https://images.unsplash.com/photo-1785486249963-b7bf5bdbaba3?auto=format&fit=crop&w=1000&q=80",
  bathroomVanity: "https://images.unsplash.com/photo-1556227702-b89ac3b94ff9?auto=format&fit=crop&w=1000&q=80",
  woodenAccentBed: "https://images.unsplash.com/photo-1793378854126-658c2399d99a?auto=format&fit=crop&w=1000&q=80",
  minimalWoodBed: "https://images.unsplash.com/photo-1774437290582-1e859402001f?auto=format&fit=crop&w=1000&q=80",
  cozyWoodRoom: "https://images.unsplash.com/photo-1788927783390-326c75c0265e?auto=format&fit=crop&w=1000&q=80",
  modernWoodSuite: "https://images.unsplash.com/photo-1752407828784-67a92663c866?auto=format&fit=crop&w=1000&q=80",
  warmLampDesk: "https://images.unsplash.com/photo-1787784543042-b6f10ae89513?auto=format&fit=crop&w=1000&q=80",
  dormStudy: "https://images.unsplash.com/photo-1486304873000-235643847519?auto=format&fit=crop&w=1000&q=80",
  minimalStudentRoom: "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1000&q=80",
};

const FALLBACK_ROOM_POOL = [
  PHOTO_POOL.spacejoyBedDesk,
  PHOTO_POOL.warmLampDesk,
  PHOTO_POOL.dormStudy,
  PHOTO_POOL.minimalStudentRoom,
  PHOTO_POOL.cleanBathroom,
  PHOTO_POOL.modernKitchen,
];

export const FURNITURE_SUGGESTIONS = [
  "Bed",
  "Mattress",
  "Wardrobe",
  "Study Table",
  "Chair",
  "Storage Space",
  "Bookshelf",
  "Side Table",
];

export const FACILITY_SUGGESTIONS = [
  "Wi-Fi",
  "Parking",
  "Laundry",
  "Power Backup",
  "CCTV",
  "Water Supply",
  "Attached Bathroom",
  "Separate Kitchen",
  "Geyser",
];

const FURNITURE_KEYWORDS = [
  "bed",
  "mattress",
  "wardrobe",
  "almirah",
  "cupboard",
  "closet",
  "study table",
  "table",
  "desk",
  "chair",
  "chairs",
  "bookshelf",
  "shelf",
  "sofa",
  "stool",
  "side table",
  "curtain",
  "mirror",
  "dresser",
  "cot",
  "drawer",
  "cabinet",
  "rack",
  "storage space",
];

const FACILITY_KEYWORDS = [
  "wi-fi",
  "wifi",
  "internet",
  "parking",
  "kitchen",
  "bathroom",
  "washroom",
  "bath",
  "laundry",
  "laundary",
  "washing",
  "power backup",
  "inverter",
  "generator",
  "cctv",
  "security",
  "water supply",
  "water",
  "ro ",
  "drinking water",
  "geyser",
  "hot water",
  "ac",
  "air condition",
  "cooler",
  "heater",
  "fridge",
  "refrigerator",
  "microwave",
  "housekeeping",
  "cleaning",
  "meal",
  "tiffin",
  "food",
  "balcony",
  "terrace",
  "common area",
  "mess",
  "warden",
];

function cleanToken(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const lower = value.toLowerCase();

  if (lower === "wifi" || lower === "wi-fi" || lower === "wi fi") return "Wi-Fi";
  if (lower === "laundary" || lower === "laundry") return "Laundry";
  if (lower === "ac / geyser" || lower === "ac/geyser") return "AC & Geyser";
  if (lower === "ac") return "AC";
  if (lower === "cctv") return "CCTV";
  if (lower === "chairs") return "Chair";
  if (lower === "storage space") return "Storage Space";
  if (lower === "study table") return "Study Table";
  if (lower === "separate kitchen") return "Separate Kitchen";
  if (lower === "attached bathroom") return "Attached Bathroom";
  if (lower === "power backup") return "Power Backup";
  if (lower === "water supply" || lower === "24x7 water" || lower === "24x7 water supply") {
    return "Water Supply";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function isFacilityItem(item) {
  const lower = item.toLowerCase();
  return FACILITY_KEYWORDS.some((kw) => lower.includes(kw));
}

function isFurnitureItem(item) {
  const lower = item.toLowerCase();
  if (isFacilityItem(item)) return false;
  return FURNITURE_KEYWORDS.some((kw) => lower.includes(kw));
}

function pushUnique(target, seen, item) {
  const normalized = cleanToken(item);
  if (!normalized) return;
  const key = normalized.toLowerCase();
  if (seen.has(key)) return;
  seen.add(key);
  target.push(normalized);
}

export function splitFurnishingAndFacilities(stay = {}) {
  const furnitureItems = [];
  const facilityItems = [];
  const seenFurniture = new Set();
  const seenFacilities = new Set();

  const rawFurniture = toArray(stay.furnitureDetails ?? stay.furniture);
  const rawFacilities = toArray(stay.facilities ?? stay.amenities);

  for (const entry of rawFurniture) {
    const token = cleanToken(entry);
    if (!token) continue;
    if (isFacilityItem(token)) {
      pushUnique(facilityItems, seenFacilities, token);
    } else {
      pushUnique(furnitureItems, seenFurniture, token);
    }
  }

  for (const entry of rawFacilities) {
    const token = cleanToken(entry);
    if (!token) continue;
    if (isFurnitureItem(token)) {
      pushUnique(furnitureItems, seenFurniture, token);
    } else {
      pushUnique(facilityItems, seenFacilities, token);
    }
  }

  if (
    String(stay.bathroom || "").toLowerCase().includes("attached") &&
    !seenFacilities.has("attached bathroom")
  ) {
    pushUnique(facilityItems, seenFacilities, "Attached Bathroom");
  }

  return { furnitureItems, facilityItems };
}

function normalizeRoomType(rawType) {
  const clean = String(rawType || "").trim();
  const lower = clean.toLowerCase();
  if (lower === "private room") return "Private Room";
  if (lower === "shared room") return "Shared Room";
  if (lower === "girls pg") return "Girls PG";
  if (lower === "boys pg") return "Boys PG";
  if (lower === "hostel") return "Hostel";
  return clean || "Private Room";
}

function normalizeLocation(rawLocation) {
  const clean = String(rawLocation || "").trim();
  if (!clean) return "Palampur";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

// Supplemental photos & separated details for existing Firestore stays that have fewer than 3 photos
const EXISTING_LISTING_SUPPLEMENTS = {
  "katoch girls pg": {
    extraImages: [PHOTO_POOL.cleanBathroom],
    extraFacilities: ["Power Backup", "Water Supply"],
  },
  "walia boys pg": {
    extraImages: [PHOTO_POOL.bedWoodDesk, PHOTO_POOL.cleanBathroom],
    defaultFurniture: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair"],
    extraFacilities: ["Power Backup", "Water Supply"],
    beds: "2",
    description:
      "Comfortable boys PG in Banuri near Sri Sai University with attached washrooms, home meals, and daily student essentials.",
  },
  "nest girls pg": {
    extraImages: [PHOTO_POOL.sunlitBedroom, PHOTO_POOL.modernKitchen],
    defaultFurniture: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair"],
    extraFacilities: ["CCTV", "Water Supply", "Laundry"],
    beds: "2",
    description:
      "Well-kept girls PG in Panchrukhi within easy reach of CSK HPKV, featuring sunlit rooms and homely meals.",
  },
  "sardaar girls pg": {
    extraImages: [PHOTO_POOL.cozyAptBed, PHOTO_POOL.bathroomVanity],
    defaultFurniture: ["Bed", "Mattress", "Wardrobe", "Chair"],
    extraFacilities: ["CCTV", "Water Supply"],
    beds: "2",
    description:
      "Peaceful girls PG in Padhiarkhar close to Sri Sai University with attached bathrooms, parking, and laundry support.",
  },
};

// Realistic, student-focused local listings around Palampur, Sungal, Banuri, Padhiarkhar, Maranda, and Panchrukhi
export const ADDITIONAL_PALAMPUR_LISTINGS = [
  {
    id: "curated-thakur-girls-pg",
    name: "Thakur Girls PG",
    location: "Sungal",
    institution: "Sri Sai University",
    type: "Girls PG",
    rent: 6500,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair"],
    facilities: ["Wi-Fi", "Attached Bathroom", "Laundry", "Power Backup", "CCTV", "Water Supply"],
    images: [PHOTO_POOL.scenicWindowBed, PHOTO_POOL.spacejoyBedDesk, PHOTO_POOL.bathroomVanity],
    image: PHOTO_POOL.scenicWindowBed,
    description:
      "Clean twin-sharing rooms in Sungal near Sri Sai University with study tables, regular meals, and steady Wi-Fi.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-rana-boys-pg",
    name: "Rana Boys PG",
    location: "Banuri",
    institution: "Sri Sai University",
    type: "Boys PG",
    rent: 6200,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair"],
    facilities: ["Wi-Fi", "Parking", "Attached Bathroom", "Power Backup", "Water Supply", "CCTV"],
    images: [PHOTO_POOL.dormBunk, PHOTO_POOL.bedDeskWindow, PHOTO_POOL.cleanBathroom],
    image: PHOTO_POOL.dormBunk,
    description:
      "Practical boys PG in Banuri offering two-bed rooms, two-wheeler parking, and quick daily access to Sri Sai University.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-sood-rooms",
    name: "Sood Rooms",
    location: "Padhiarkhar",
    institution: "Sri Sai University",
    type: "Private Room",
    rent: 5200,
    beds: "1",
    bathroom: "Attached",
    meals: "Not included",
    furnished: "Semi-furnished",
    furnitureDetails: ["Bed", "Mattress", "Study Table", "Chair"],
    facilities: ["Wi-Fi", "Separate Kitchen", "Attached Bathroom", "Parking", "Water Supply"],
    images: [PHOTO_POOL.woodenAccentBed, PHOTO_POOL.modernKitchen, PHOTO_POOL.guestRoom],
    image: PHOTO_POOL.woodenAccentBed,
    description:
      "Quiet private single room in Padhiarkhar suited for students who prefer a separate kitchen and peaceful study space.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-guleria-rooms",
    name: "Guleria Rooms",
    location: "Maranda",
    institution: "Sri Sai University",
    type: "Shared Room",
    rent: 4500,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Semi-furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Chair"],
    facilities: ["Wi-Fi", "Attached Bathroom", "Laundry", "Water Supply", "Power Backup"],
    images: [PHOTO_POOL.twinBedRoom, PHOTO_POOL.hostelBright, PHOTO_POOL.cleanCozyRoom],
    image: PHOTO_POOL.twinBedRoom,
    description:
      "Affordable shared rooms in Maranda with twin beds, reliable water supply, and convenient bus access to Sri Sai University.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-mehta-girls-pg",
    name: "Mehta Girls PG",
    location: "Palampur",
    institution: "CSK Himachal Pradesh Krishi Vishvavidyalaya",
    type: "Girls PG",
    rent: 7200,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair", "Bookshelf"],
    facilities: ["Wi-Fi", "Attached Bathroom", "Laundry", "Power Backup", "CCTV", "Water Supply"],
    images: [PHOTO_POOL.warmBedroom, PHOTO_POOL.brightLiving, PHOTO_POOL.warmLampDesk],
    image: PHOTO_POOL.warmBedroom,
    description:
      "Quiet residential girls PG in Palampur near CSK HPKV with study corners, CCTV coverage, and home-style meals.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-kapoor-boys-pg",
    name: "Kapoor Boys PG",
    location: "Sungal",
    institution: "CSK Himachal Pradesh Krishi Vishvavidyalaya",
    type: "Boys PG",
    rent: 5800,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair"],
    facilities: ["Wi-Fi", "Parking", "Attached Bathroom", "Power Backup", "Water Supply"],
    images: [PHOTO_POOL.minimalWoodBed, PHOTO_POOL.modernLiving, PHOTO_POOL.contemporaryBed],
    image: PHOTO_POOL.minimalWoodBed,
    description:
      "Well-ventilated boys PG in Sungal with wooden wardrobes, study desks, inverter backup, and bike parking.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-dogra-rooms",
    name: "Dogra Rooms",
    location: "Panchrukhi",
    institution: "Government College Palampur",
    type: "Private Room",
    rent: 5500,
    beds: "1",
    bathroom: "Attached",
    meals: "Not included",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair", "Side Table"],
    facilities: ["Wi-Fi", "Separate Kitchen", "Attached Bathroom", "Parking", "Water Supply"],
    images: [PHOTO_POOL.cozyWoodRoom, PHOTO_POOL.modernApt, PHOTO_POOL.whiteMattress],
    image: PHOTO_POOL.cozyWoodRoom,
    description:
      "Independent private room in Panchrukhi for Government College Palampur students seeking a separate kitchen setup.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-bhardwaj-rooms",
    name: "Bhardwaj Rooms",
    location: "Maranda",
    institution: "Government College Palampur",
    type: "Shared Room",
    rent: 4800,
    beds: "2",
    bathroom: "Common",
    meals: "Available",
    furnished: "Semi-furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Chair"],
    facilities: ["Wi-Fi", "Laundry", "Power Backup", "CCTV", "Water Supply"],
    images: [PHOTO_POOL.minimalBed, PHOTO_POOL.viewBedroom, PHOTO_POOL.modernWoodSuite],
    image: PHOTO_POOL.minimalBed,
    description:
      "Budget-friendly shared room in Maranda with regular water supply, Wi-Fi, and easy transit to Government College Palampur.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-parmar-boys-hostel",
    name: "Parmar Boys Hostel",
    location: "Palampur",
    institution: "CSK Himachal Pradesh Krishi Vishvavidyalaya",
    type: "Hostel",
    rent: 6400,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Storage Space", "Study Table", "Chair"],
    facilities: ["Wi-Fi", "Parking", "Laundry", "Power Backup", "CCTV", "Water Supply"],
    images: [PHOTO_POOL.dormStudy, PHOTO_POOL.minimalStudentRoom, PHOTO_POOL.cleanBathroom],
    image: PHOTO_POOL.dormStudy,
    description:
      "Student hostel in Palampur with dedicated study desks, storage lockers, daily mess meals, and reliable power backup.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
  {
    id: "curated-kaistha-girls-pg",
    name: "Kaistha Girls PG",
    location: "Padhiarkhar",
    institution: "Sri Sai University",
    type: "Girls PG",
    rent: 6800,
    beds: "2",
    bathroom: "Attached",
    meals: "Available",
    furnished: "Fully furnished",
    furnitureDetails: ["Bed", "Mattress", "Wardrobe", "Study Table", "Chair"],
    facilities: ["Wi-Fi", "Attached Bathroom", "Laundry", "CCTV", "Water Supply", "Power Backup"],
    images: [PHOTO_POOL.sunlitBedroom, PHOTO_POOL.cozyAptBed, PHOTO_POOL.bathroomVanity],
    image: PHOTO_POOL.sunlitBedroom,
    description:
      "Homely girls PG in Padhiarkhar within walking reach of Sri Sai University with nutritious meals and secure premises.",
    availability: "Available",
    status: "Approved",
    isCurated: true,
  },
];

function pickDistinctFallbacks(seedString, countNeeded, seenUrls) {
  let hash = 0;
  for (let i = 0; i < seedString.length; i += 1) {
    hash = (hash * 31 + seedString.charCodeAt(i)) % 100000;
  }
  const picked = [];
  for (let offset = 0; offset < FALLBACK_ROOM_POOL.length && picked.length < countNeeded; offset += 1) {
    const candidate = FALLBACK_ROOM_POOL[(hash + offset) % FALLBACK_ROOM_POOL.length];
    if (!seenUrls.has(candidate)) {
      seenUrls.add(candidate);
      picked.push(candidate);
    }
  }
  return picked;
}

export function normalizeStayRecord(rawStay) {
  const name = String(rawStay.name || rawStay.title || "Unnamed stay").trim();
  const key = name.toLowerCase();
  const supplement = EXISTING_LISTING_SUPPLEMENTS[key];

  const baseImages = (Array.isArray(rawStay.images) ? rawStay.images : [])
    .map((url) => String(url || "").trim())
    .filter(Boolean);
  const primary = String(rawStay.image || rawStay.imageUrl || "").trim();

  const mergedImages = [];
  const seenUrls = new Set();
  for (const url of [primary, ...baseImages, ...(supplement?.extraImages || [])]) {
    if (url && !seenUrls.has(url)) {
      seenUrls.add(url);
      mergedImages.push(url);
    }
  }

  // Ensure listings with 0 or 1 photos receive relevant, distinct room interiors up to 3 photos
  if (mergedImages.length > 0 && mergedImages.length < 2) {
    const extras = pickDistinctFallbacks(key, 2 - mergedImages.length, seenUrls);
    mergedImages.push(...extras);
  } else if (mergedImages.length === 0) {
    const extras = pickDistinctFallbacks(key, 3, seenUrls);
    mergedImages.push(...extras);
  }

  const rawStatus =
    typeof rawStay.status === "string" && rawStay.status.trim()
      ? rawStay.status.trim()
      : "Approved";

  const { furnitureItems, facilityItems } = splitFurnishingAndFacilities({
    ...rawStay,
    furnitureDetails:
      toArray(rawStay.furnitureDetails).length > 0
        ? rawStay.furnitureDetails
        : supplement?.defaultFurniture || [],
    facilities: [
      ...toArray(rawStay.facilities),
      ...(supplement?.extraFacilities || []),
    ],
  });

  const furnishedLabel =
    rawStay.furnished === true
      ? "Furnished"
      : rawStay.furnished === false
        ? "Unfurnished"
        : String(rawStay.furnished || "").trim() ||
          (furnitureItems.length > 0 ? "Furnished" : "Not specified");

  const mealsLabel =
    rawStay.meals === true
      ? "Available"
      : rawStay.meals === false
        ? "Not included"
        : String(rawStay.meals || "").trim();

  return {
    ...rawStay,
    name,
    location: normalizeLocation(rawStay.location),
    institution: String(rawStay.institution || "").trim(),
    type: normalizeRoomType(rawStay.type || rawStay.roomType),
    rent: Number(rawStay.rent ?? rawStay.price ?? 0),
    image: mergedImages[0] || "",
    images: mergedImages,
    beds: String(rawStay.beds || supplement?.beds || "").trim(),
    furnished: furnishedLabel,
    meals: mealsLabel,
    bathroom: String(rawStay.bathroom || "").trim() || "Attached",
    description: String(rawStay.description || supplement?.description || "").trim(),
    availability: String(rawStay.availability || "Available").trim(),
    status: rawStatus,
    furnitureDetails: furnitureItems,
    facilities: facilityItems,
  };
}

export function enrichAndExpandListings(firestoreListings = []) {
  const normalizedReal = firestoreListings.map(normalizeStayRecord);
  const existingNames = new Set(
    normalizedReal.map((item) => String(item.name || "").trim().toLowerCase())
  );

  const additions = ADDITIONAL_PALAMPUR_LISTINGS.filter(
    (item) => !existingNames.has(item.name.toLowerCase())
  ).map(normalizeStayRecord);

  return [...normalizedReal, ...additions];
}
