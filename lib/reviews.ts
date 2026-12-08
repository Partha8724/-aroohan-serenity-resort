// Guest reviews and press shown on the home page.
//
// The "Guests Say" section stays hidden until at least one review is added here.
// Only add real reviews, copied from Google, TripAdvisor or a guest's own message,
// with their permission and the source named.
//
// Example:
//   { quote: "Waking up to the river was unforgettable.", name: "Priya S.", source: "Google review", date: "Nov 2026" },

export type Review = {
  quote: string;
  name: string;
  source: string; // e.g. "Google review", "TripAdvisor"
  date?: string;
};

export const REVIEWS: Review[] = [];

// Your overall rating, shown above the reviews when filled in, e.g. { score: 4.7, count: 312, source: "Google" }
export const RATING: { score: number; count: number; source: string } | null = null;
