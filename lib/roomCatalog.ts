// lib/roomCatalog.ts
// The resort's real room types, rates and policies.
// All rates are per night, in rupees, INCLUDING GST (as given by the resort, 30 Nov 2026).
// To change a price, edit the `rates` below. `price` is the lowest rate and is used for "From ₹…".
// To add room photos: put them in /public/images/rooms/<room id>/ and list them in `images`.

export interface RoomRate {
  option: string; // which unit(s) this rate is for, e.g. "Villa A" or "Corner rooms (1 & 4)"
  guests: number;
  price: number; // per night, incl. GST
}

export interface CatalogRoom {
  id: string;
  name: string;
  desc: string;
  fullDesc: string;
  size: string;
  maxGuests: number;
  bedType: string;
  amenities: string[];
  price: number;
  images: string[];
  imagesAreGeneral?: boolean; // true = resort photos, not photos of this exact room
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  availableCount: number;
  units: string[];
  rates: RoomRate[];
  color: string;
  theme: string;
}

export const ROOM_AMENITIES = [
  "Breakfast included",
  "Air conditioning",
  "Flat-screen TV",
  "Hot water",
  "Tea / coffee maker & electric kettle",
  "Minibar",
  "Intercom",
  "Room service",
  "Daily housekeeping",
  "24/7 power backup",
  "Free parking",
  "Fire safety equipment",
];

export const POLICY = {
  checkIn: "2:00 PM",
  checkOut: "12:00 PM",
  advance: "50% advance of the room rate confirms your booking.",
  cancellation: "Fully refundable if cancelled up to 7 days before arrival.",
  extraBed: 1000,
  childMaxAge: 7,
};

const common = {
  size: "",
  checkInTime: POLICY.checkIn,
  checkOutTime: POLICY.checkOut,
  cancellationPolicy: `${POLICY.advance} ${POLICY.cancellation}`,
  amenities: ROOM_AMENITIES,
};

export const ROOM_CATALOG: CatalogRoom[] = [
  {
    ...common,
    id: "hilltop",
    name: "Hilltop Deluxe Villa",
    desc: "A-shaped duplex villas on the hilltop with two bedrooms and a private balcony over the Brahmaputra.",
    fullDesc:
      "Our largest stays. Each A-shaped duplex villa sits on the hilltop with views of the Brahmaputra, wooden furnishings, two bedrooms, two living rooms and a private balcony overlooking the river. Ideal for families and groups of 4 to 6.",
    maxGuests: 6,
    bedType: "2 bedrooms, 2 living rooms",
    availableCount: 2,
    units: ["Villa A", "Villa B"],
    rates: [
      { option: "Villa A", guests: 4, price: 14160 },
      { option: "Villa A", guests: 5, price: 15340 },
      { option: "Villa A", guests: 6, price: 16520 },
      { option: "Villa B", guests: 4, price: 11800 },
      { option: "Villa B", guests: 5, price: 12980 },
    ],
    price: 11800,
    images: ["/img/riverside-wedding.jpg", "/img/river-sunset.jpg", "/img/cliff-villas.jpg"],
    imagesAreGeneral: true,
    color: "#0b3d2e",
    theme: "#b89b72",
  },
  {
    ...common,
    id: "dream",
    name: "Dream Villa",
    desc: "Private villas for couples and small families, each with a river-facing balcony.",
    fullDesc:
      "Two private villas, C and D, themed on local culture in earthy tones, wood and stone, each with a private river-facing balcony. For 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    availableCount: 2,
    units: ["Villa C", "Villa D"],
    rates: [
      { option: "Villa C or D", guests: 2, price: 10620 },
      { option: "Villa C or D", guests: 3, price: 11800 },
    ],
    price: 10620,
    images: ["/img/cliff-villas.jpg", "/img/river-sunset.jpg", "/img/kayaking.jpg"],
    imagesAreGeneral: true,
    color: "#1a3644",
    theme: "#e1caa0",
  },
  {
    ...common,
    id: "gaia",
    name: "Gaia Villa",
    desc: "Four couple villas with panoramic views of the Brahmaputra.",
    fullDesc:
      "Gaia 1 to 4 are our couple villas, with panoramic views of the Brahmaputra. For 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    availableCount: 4,
    units: ["Gaia 1", "Gaia 2", "Gaia 3", "Gaia 4"],
    rates: [
      { option: "Gaia 1, 2, 3 or 4", guests: 2, price: 7350 },
      { option: "Gaia 1, 2, 3 or 4", guests: 3, price: 9440 },
    ],
    price: 7350,
    images: ["/img/cliff-villas.jpg", "/img/river-sunset.jpg", "/img/pond-boat.jpg"],
    imagesAreGeneral: true,
    color: "#2a3d1c",
    theme: "#c2d1b0",
  },
  {
    ...common,
    id: "meadow",
    name: "Meadow Villa",
    desc: "Comfortable villas for 2 or 3 guests, at a great price.",
    fullDesc:
      "Two villas, E and F, themed on local culture in earthy tones, wood and stone, each with a private river-facing balcony. For 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    availableCount: 2,
    units: ["Villa E", "Villa F"],
    rates: [
      { option: "Villa E or F", guests: 2, price: 6300 },
      { option: "Villa E or F", guests: 3, price: 7350 },
    ],
    price: 6300,
    images: ["/img/pond-boat.jpg", "/img/kayaking.jpg", "/img/river-sunset.jpg"],
    imagesAreGeneral: true,
    color: "#3b3320",
    theme: "#d8b25e",
  },
  {
    ...common,
    id: "hornbill",
    name: "Hornbill Room",
    desc: "Four rooms, our best value, for couples and small families.",
    fullDesc:
      "Four rooms in the Hornbill block. Corner rooms (1 and 4) and middle rooms (2 and 3), for 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    availableCount: 4,
    units: ["Hornbill 1 (corner)", "Hornbill 2 (middle)", "Hornbill 3 (middle)", "Hornbill 4 (corner)"],
    rates: [
      { option: "Middle room (2 or 3)", guests: 2, price: 5500 },
      { option: "Middle room (2 or 3)", guests: 3, price: 6550 },
      { option: "Corner room (1 or 4)", guests: 2, price: 6000 },
      { option: "Corner room (1 or 4)", guests: 3, price: 7050 },
    ],
    price: 5500,
    images: ["/img/river-sunset.jpg", "/img/kayaking.jpg", "/img/pond-boat.jpg"],
    imagesAreGeneral: true,
    color: "#3d1f1a",
    theme: "#e1caa0",
  },
];

export const inr = (n: number) => "₹" + Number(n).toLocaleString("en-IN");

/** Options (unit groups) a room offers, in order. */
export const roomOptions = (room: Pick<CatalogRoom, "rates">) =>
  Array.from(new Set((room.rates || []).map((r) => r.option)));

/**
 * Nightly rate (incl. GST) for a room option and guest count.
 * Uses the smallest listed rate that covers the guests. Returns null if the guests exceed the option's maximum.
 */
export const nightlyRate = (room: Pick<CatalogRoom, "rates" | "price">, option: string, guests: number) => {
  const list = (room.rates || []).filter((r) => r.option === option).sort((a, b) => a.guests - b.guests);
  if (list.length === 0) return room.price || null;
  const fit = list.find((r) => r.guests >= guests);
  return fit ? fit.price : null;
};

export const maxGuestsFor = (room: Pick<CatalogRoom, "rates" | "maxGuests">, option: string) => {
  const list = (room.rates || []).filter((r) => r.option === option);
  return list.length ? Math.max(...list.map((r) => r.guests)) : room.maxGuests;
};
