// lib/events.ts
// Events, party hall and party menu content. Edit this file to update the Events section.

// Put your event video in /public/videos/ and write its path here, e.g. "/videos/events.mp4".
// While empty, the section shows the event photos instead.
export const EVENT_VIDEO = "";
export const EVENT_POSTER = "/img/events/reception-lawn.jpg";

// Photos shown as a slideshow in the events film area (until a video is added)
export const EVENT_SLIDES = [
  { src: "/img/events/reception-lawn.jpg", caption: "Reception on the lawn" },
  { src: "/img/events/mandap-lawn.jpg", caption: "Wedding mandap by the river" },
  { src: "/img/events/wedding-aisle.jpg", caption: "Ceremony aisle on the riverside lawn" },
  { src: "/img/events/yurt-night.jpg", caption: "The Mongolian yurt at night" },
  { src: "/img/restaurant/arowana-ship.jpg", caption: "Arowana, our restaurant on a reclaimed ship" },
];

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
  image: "/img/restaurant/arowana-dining-hall.jpg",
  gallery: ["/img/restaurant/arowana-dining-hall.jpg", "/img/restaurant/arowana-lounge.jpg", "/img/restaurant/arowana-ship.jpg"],
};

export const EVENT_AREAS = [
  {
    name: "Reception Lawn",
    text: "An open lawn under the teak trees, with fairy lights and canopies, for receptions, sangeet nights and large parties.",
    image: "/img/events/reception-lawn.jpg",
  },
  {
    name: "Riverside Lawn",
    text: "A green lawn on the bank of the Brahmaputra, beside the A-frame villa, for wedding mandaps and ceremonies with a river view.",
    image: "/img/events/mandap-lawn.jpg",
  },
  {
    name: "Yurt Garden",
    text: "A lawn among the teak trees around our glass-roofed Mongolian yurt, lit with string lights at night. For intimate events and private gatherings.",
    image: "/img/events/yurt-day.jpg",
  },
]

// The full wedding & party menus live in lib/partyMenu.ts (from the resort's menu PDFs).
