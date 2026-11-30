// lib/events.ts
// Events, party hall and party menu content. Edit this file to update the Events section.

// Put your event video in /public/videos/ and write its path here, e.g. "/videos/events.mp4".
// While empty, the section shows the event photos instead.
export const EVENT_VIDEO = "";
export const EVENT_POSTER = "/img/riverside-wedding.jpg";

export const EVENT_TYPES = [
  "Wedding / Reception",
  "Engagement / Ring ceremony",
  "Birthday party",
  "Anniversary",
  "Corporate event / Team outing",
  "Conference / Meeting",
  "Kitty party / Get-together",
  "Family reunion",
  "Other",
];

export const PARTY_HALL = {
  name: "Arowana",
  summary:
    "Our restaurant on a reclaimed ship by the Brahmaputra seats 150 guests, with indoor and outdoor seating. Book it for birthdays, anniversaries, kitty parties, office lunches and family get-togethers.",
  facts: ["Seats 150 guests", "Indoor and outdoor seating", "River views", "Indian and local Assamese food"],
  image: "/img/rooms/resort-aerial.jpg",
};

export const EVENT_AREAS = [
  {
    name: "Riverside Lawn",
    text: "An open lawn among the teak trees by the Brahmaputra, for weddings, receptions and large celebrations.",
    image: "/img/riverside-wedding.jpg",
  },
  {
    name: "Arowana",
    text: "Our 150-seat restaurant on a reclaimed ship, with indoor and outdoor seating. Ideal for parties and dinners.",
    image: "/img/rooms/resort-aerial.jpg",
  },
  {
    name: "The Mongolian Yurt",
    text: "A distinctive yurt for intimate events, ceremonies and private gatherings.",
    image: "", // add a photo path when available
  },
];

// Party menu. Add your packages here, for example:
// { name: "Silver Package", price: "₹850 per plate", items: ["Welcome drink", "2 starters", "Main course", "Dessert"] },
export const PARTY_MENU: { name: string; price?: string; items: string[] }[] = [];
