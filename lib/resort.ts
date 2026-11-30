// lib/resort.ts
// All real resort details live here. Change a price or phone number in this
// one file and the home page updates everywhere.

export const resort = {
  name: "Aroohan Serenity Resort",
  tagline: "A Serenity Park",
  restaurant: "Arowana",
  restaurantSeats: 150,
  phoneDisplay: "86386 82265",
  phoneIntl: "+918638682265",
  tollFreeDisplay: "1800 891 3902",
  tollFreeTel: "18008913902",
  instagram: "https://instagram.com/aroohanserenity",
  // Online booking engine already used by the resort (ResAvenue)
  bookingUrl: "https://bookings.resavenue.com/resBooking/availsearch?regCode=VGZA0216",
  checkIn: "2 PM",
  checkOut: "12 noon",
  whatsapp: "918638682265",
  email: "aroohanserenity@gmail.com",
  address: {
    line1: "Chandrapur Bagicha",
    city: "Guwahati",
    state: "Assam",
    pin: "781150",
  },
  // Paste the resort's own Google Maps link here when you have it.
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Aroohan+Serenity+Resort+Chandrapur+Guwahati+Assam+781150",
  mapsEmbed:
    "https://www.google.com/maps?q=Aroohan+Serenity+Resort,+Chandrapur+Bagicha,+Guwahati,+Assam+781150&output=embed",
  siteUrl: "https://aroohanserenityresort.com", // change if your domain is different
};

export const goodToKnow = [
  `Check-in from 2 PM, check-out by 12 noon.`,
  "Prices include GST and breakfast.",
  "A 50% advance confirms your booking.",
  "Full refund if you cancel 7 days or more before arrival.",
  "Extra bed: ₹1,000. Guests aged 8 and over count as adults.",
];

export const villaAmenities = [
  "Air conditioning",
  "TV",
  "Hot water",
  "Tea and coffee maker",
  "Minibar",
  "Intercom",
  "Room service",
  "Daily housekeeping",
  "24-hour power backup",
  "Parking",
];

export const activities = [
  { name: "Kayaking", note: "best in the calm evening light" },
  { name: "Farm tours", note: "our organic poultry, piggery, fish ponds and vegetable gardens" },
  { name: "Fishing", note: "for staying guests" },
  { name: "Bird watching", note: "across our two hillocks and two ponds" },
  { name: "Cycling", note: "around the grounds" },
  { name: "Barbecue", note: "made with produce from our own farms" },
  { name: "Playground and board games", note: "for children" },
];

export type Rate = { guests: number; price: number };
export type Unit = { label: string; rates: Rate[] };
export type Stay = {
  id: string;
  name: string;
  summary: string;
  units: Unit[];
};

// Prices per night in rupees, including GST, as given by the resort (30 Nov 2026).
export const stays: Stay[] = [
  {
    id: "hornbill",
    name: "Hornbill Rooms",
    summary: "Four rooms. Good value for couples and small families.",
    units: [
      { label: "Middle rooms (2 and 3)", rates: [{ guests: 2, price: 5500 }, { guests: 3, price: 6550 }] },
      { label: "Corner rooms (1 and 4)", rates: [{ guests: 2, price: 6000 }, { guests: 3, price: 7050 }] },
    ],
  },
  {
    id: "meadow",
    name: "Meadow Villas",
    summary: "Two villas, E and F, for 2 or 3 guests.",
    units: [{ label: "Villa E or F", rates: [{ guests: 2, price: 6300 }, { guests: 3, price: 7350 }] }],
  },
  {
    id: "gaia",
    name: "Gaia",
    summary: "Four units, Gaia 1 to 4, for 2 or 3 guests.",
    units: [{ label: "Gaia 1, 2, 3 or 4", rates: [{ guests: 2, price: 7350 }, { guests: 3, price: 9440 }] }],
  },
  {
    id: "dream",
    name: "Dream Villas",
    summary: "Two villas, C and D, for 2 or 3 guests.",
    units: [{ label: "Villa C or D", rates: [{ guests: 2, price: 10620 }, { guests: 3, price: 11800 }] }],
  },
  {
    id: "hilltop",
    name: "Hilltop Deluxe Villas",
    summary:
      "Duplex villas on the hill, each with two bedrooms, two living rooms and a private balcony over the Brahmaputra. For families and groups of 4 to 6.",
    units: [
      { label: "Villa B", rates: [{ guests: 4, price: 11800 }, { guests: 5, price: 12980 }] },
      { label: "Villa A", rates: [{ guests: 4, price: 14160 }, { guests: 5, price: 15340 }, { guests: 6, price: 16520 }] },
    ],
  },
];

export const lowestPrice = Math.min(...stays.flatMap((s) => s.units.flatMap((u) => u.rates.map((r) => r.price))));
export const highestPrice = Math.max(...stays.flatMap((s) => s.units.flatMap((u) => u.rates.map((r) => r.price))));

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

export const waLink = (text: string) =>
  `https://wa.me/${resort.whatsapp}?text=${encodeURIComponent(text)}`;
