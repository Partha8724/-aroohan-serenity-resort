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
  unitList?: { id: string; name: string; note?: string; rates: { guests: number; price: number }[]; images?: string[] }[];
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

// One entry per bookable villa / room inside a category.
export interface RoomUnit {
  id: string;
  name: string;
  note?: string;
  rates: { guests: number; price: number }[]; // per night, incl. GST
  images?: string[]; // photos of this exact unit (optional)
}

type CategoryInput = Omit<CatalogRoom, "rates" | "price" | "units" | "availableCount" | keyof typeof common> & {
  unitList: RoomUnit[];
};

const category = (c: CategoryInput): CatalogRoom & { unitList: RoomUnit[] } => {
  const rates = c.unitList.flatMap((u) => u.rates.map((r) => ({ option: u.name, guests: r.guests, price: r.price })));
  return {
    ...common,
    ...c,
    units: c.unitList.map((u) => u.name),
    availableCount: c.unitList.length,
    rates,
    price: Math.min(...rates.map((r) => r.price)),
  };
};

const two = (p2: number, p3: number) => [
  { guests: 2, price: p2 },
  { guests: 3, price: p3 },
];

// Order shown on the website (as asked by the resort, 30 Nov 2026)
export const ROOM_CATALOG = [
  category({
    id: "hornbill",
    name: "Hornbill Essential Room",
    desc: "Our essential rooms: four comfortable rooms, the best value for couples and small families.",
    fullDesc:
      "Four rooms in the Hornbill block: two corner rooms (1 and 4) and two middle rooms (2 and 3). Each sleeps 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    unitList: [
      { id: "hornbill-1", name: "Hornbill 1", note: "Corner room", rates: two(6000, 7050), images: ["/img/rooms/hornbill/hornbill-1-bedroom.jpg", "/img/rooms/hornbill/hornbill-1-lounge.jpg", "/img/rooms/hornbill/hornbill-1-balcony.jpg", "/img/rooms/hornbill/hornbill-1-bathroom.jpg"] },
      { id: "hornbill-2", name: "Hornbill 2", note: "Middle room", rates: two(5500, 6550), images: ["/img/rooms/hornbill/hornbill-2-bedroom.jpg", "/img/rooms/hornbill/hornbill-2-lounge.jpg", "/img/rooms/hornbill/hornbill-2-balcony.jpg", "/img/rooms/hornbill/hornbill-2-bathroom.jpg"] },
      { id: "hornbill-3", name: "Hornbill 3", note: "Middle room", rates: two(5500, 6550), images: ["/img/rooms/hornbill/hornbill-3-room.jpg", "/img/rooms/hornbill/hornbill-3-bedroom.jpg", "/img/rooms/hornbill/hornbill-3-balcony-door.jpg", "/img/rooms/hornbill/hornbill-3-balcony.jpg", "/img/rooms/hornbill/hornbill-3-bathroom.jpg"] },
      { id: "hornbill-4", name: "Hornbill 4", note: "Corner room", rates: two(6000, 7050), images: ["/img/rooms/hornbill/hornbill-4-bedroom.jpg", "/img/rooms/hornbill/hornbill-4-lounge.jpg", "/img/rooms/hornbill/hornbill-4-balcony.jpg", "/img/rooms/hornbill/hornbill-4-bathroom.jpg"] },
    ],
    images: ["/img/rooms/hornbill/hornbill-1-bedroom.jpg", "/img/rooms/hornbill-room-1.jpg", "/img/rooms/hornbill-room-2.jpg", "/img/rooms/hornbill/hornbill-1-balcony.jpg", "/img/rooms/resort-aerial.jpg", "/img/rooms/pool.jpg"],
    color: "#3d1f1a",
    theme: "#e1caa0",
  }),
  category({
    id: "dream",
    name: "Dream Villa",
    desc: "Two private villas, C and D, each with a river-facing balcony.",
    fullDesc:
      "Two private villas, C and D, themed on local culture in earthy tones, wood and stone, each with a private river-facing balcony. Each sleeps 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    unitList: [
      { id: "dream-c", name: "Dream Villa C", rates: two(10620, 11800) },
      { id: "dream-d", name: "Dream Villa D", rates: two(10620, 11800), images: ["/img/rooms/dream/dream-d-bedroom-loft.jpg", "/img/rooms/dream/dream-d-bedroom.jpg", "/img/rooms/dream/dream-d-sitting-area.jpg", "/img/rooms/dream/dream-d-bathtub.jpg", "/img/rooms/dream/dream-d-aerial.jpg", "/img/rooms/dream/dream-d-exterior.jpg"] },
    ],
    images: ["/img/rooms/dream/dream-d-bedroom-loft.jpg", "/img/rooms/dream/dream-d-bedroom.jpg", "/img/rooms/dream/dream-d-sitting-area.jpg", "/img/rooms/dream/dream-d-bathtub.jpg", "/img/rooms/dream/dream-d-aerial.jpg", "/img/rooms/dream/dream-d-exterior.jpg"],
    color: "#1a3644",
    theme: "#e1caa0",
  }),
  category({
    id: "hilltop",
    name: "Hilltop Deluxe Villa",
    desc: "A-shaped duplex villas on the hilltop with two bedrooms and a balcony over the Brahmaputra.",
    fullDesc:
      "Our largest stays. Each A-shaped duplex villa sits on the hilltop with views of the Brahmaputra, wooden furnishings, two bedrooms, two living rooms and a private balcony overlooking the river. Ideal for families and groups of 4 to 6.",
    maxGuests: 6,
    bedType: "2 bedrooms, 2 living rooms",
    unitList: [
      {
        id: "hilltop-a",
        name: "Hilltop Villa A",
        note: "Up to 6 guests",
        images: ["/img/rooms/hilltop/exterior-garden.jpg"],
        rates: [
          { guests: 4, price: 14160 },
          { guests: 5, price: 15340 },
          { guests: 6, price: 16520 },
        ],
      },
      {
        id: "hilltop-b",
        name: "Hilltop Villa B",
        note: "Up to 5 guests",
        images: ["/img/rooms/hilltop/among-teak-trees.jpg"],
        rates: [
          { guests: 4, price: 11800 },
          { guests: 5, price: 12980 },
        ],
      },
    ],
    images: ["/img/rooms/hilltop/exterior-garden.jpg", "/img/rooms/hilltop/loft-lounge.jpg", "/img/rooms/hilltop/among-teak-trees.jpg", "/img/rooms/hilltop/interior-double-height.jpg", "/img/rooms/hilltop/loft-living.jpg", "/img/rooms/hilltop/attic-bedroom.jpg", "/img/rooms/hilltop/exterior-lawn.jpg", "/img/rooms/hilltop/sunset.jpg", "/img/rooms/hilltop/evening-garden.jpg", "/img/rooms/hilltop/hilltop-autumn.jpg", "/img/rooms/hilltop/garden-view.jpg"],
    color: "#0b3d2e",
    theme: "#b89b72",
  }),
  category({
    id: "meadow",
    name: "Meadow Villa",
    desc: "Two villas, E and F, for 2 or 3 guests, at a great price.",
    fullDesc:
      "Two villas, E and F, themed on local culture in earthy tones, wood and stone, each with a private river-facing balcony. Each sleeps 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    unitList: [
      { id: "meadow-e", name: "Meadow Villa E", rates: two(6300, 7350) },
      { id: "meadow-f", name: "Meadow Villa F", rates: two(6300, 7350), images: ["/img/rooms/meadow/meadow-f-bedroom.jpg", "/img/rooms/meadow/meadow-f-bedroom-window.jpg", "/img/rooms/meadow/meadow-f-exterior.jpg", "/img/rooms/meadow/meadow-f-exterior-side.jpg", "/img/rooms/meadow/meadow-f-bathroom.jpg"] },
    ],
    images: ["/img/rooms/meadow/meadow-f-bedroom.jpg", "/img/rooms/meadow/meadow-f-bedroom-window.jpg", "/img/rooms/meadow/meadow-f-exterior.jpg", "/img/rooms/meadow/meadow-f-exterior-side.jpg", "/img/rooms/meadow/meadow-f-bathroom.jpg"],
    color: "#3b3320",
    theme: "#d8b25e",
  }),
  category({
    id: "gaia",
    name: "Gaia Room",
    desc: "Four couple rooms, Gaia 1 to 4, with panoramic views of the Brahmaputra.",
    fullDesc:
      "Gaia 1 to 4 are our couple rooms, with panoramic views of the Brahmaputra. Each sleeps 2 guests, or 3 with an extra bed.",
    maxGuests: 3,
    bedType: "Double bed (+ extra bed)",
    unitList: [
      { id: "gaia-1", name: "Gaia 1", rates: two(7350, 9440), images: ["/img/rooms/gaia/gaia-1-bedroom.jpg", "/img/rooms/gaia/gaia-1-bedroom-river-view.jpg", "/img/rooms/gaia/gaia-1-bedroom-tv.jpg", "/img/rooms/gaia/gaia-1-room-to-balcony.jpg", "/img/rooms/gaia/gaia-1-balcony-river.jpg", "/img/rooms/gaia/gaia-1-balcony.jpg", "/img/rooms/gaia/gaia-1-wardrobe.jpg", "/img/rooms/gaia/gaia-1-bathroom.jpg", "/img/rooms/gaia/gaia-1-bathroom-entry.jpg"] },
      { id: "gaia-2", name: "Gaia 2", rates: two(7350, 9440), images: ["/img/rooms/gaia/gaia-2-bedroom.jpg", "/img/rooms/gaia/gaia-2-bedroom-sofa.jpg", "/img/rooms/gaia/gaia-2-river-view-window.jpg", "/img/rooms/gaia/gaia-2-balcony-door.jpg", "/img/rooms/gaia/gaia-2-balcony.jpg", "/img/rooms/gaia/gaia-2-wardrobe.jpg", "/img/rooms/gaia/gaia-2-bathroom.jpg", "/img/rooms/gaia/gaia-2-bathroom-entry.jpg"] },
      { id: "gaia-3", name: "Gaia 3", rates: two(7350, 9440), images: ["/img/rooms/gaia/gaia-3-room.jpg", "/img/rooms/gaia/gaia-3-bedroom-tv.jpg", "/img/rooms/gaia/gaia-3-bedroom.jpg", "/img/rooms/gaia/gaia-3-river-view-window.jpg", "/img/rooms/gaia/gaia-3-balcony-river.jpg", "/img/rooms/gaia/gaia-3-balcony.jpg", "/img/rooms/gaia/gaia-3-bathroom.jpg"] },
      { id: "gaia-4", name: "Gaia 4", rates: two(7350, 9440), images: ["/img/rooms/gaia/gaia-4-room.jpg", "/img/rooms/gaia/gaia-4-bedroom-tv.jpg", "/img/rooms/gaia/gaia-4-bedroom.jpg", "/img/rooms/gaia/gaia-4-river-view-window.jpg", "/img/rooms/gaia/gaia-4-balcony-river.jpg", "/img/rooms/gaia/gaia-4-balcony.jpg", "/img/rooms/gaia/gaia-4-bathroom.jpg"] },
    ],
    images: ["/img/rooms/gaia/gaia-1-bedroom.jpg", "/img/rooms/gaia/gaia-1-balcony-river.jpg", "/img/rooms/gaia-room.jpg", "/img/rooms/gaia-balcony.jpg", "/img/rooms/resort-aerial.jpg", "/img/rooms/pool.jpg"],
    color: "#2a3d1c",
    theme: "#c2d1b0",
  }),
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
