// THE REVIEWS WALL READS ONLY THIS FILE.
//
// Right now it holds clearly marked PLACEHOLDERS (sample: true). They are not real clients and not real words.
// To go live for a studio: replace the entries with reviews the studio really received and has permission to show.
// - text:   the client's own words, copied exactly (do not edit or invent).
// - name:   as the client agreed to show it (a first name and an initial is fine).
// - shoot:  the kind of shoot, e.g. "Wedding".
// - rating: 1 to 5, only if the client really gave one.
// Entries with `sample: true` are never shown (owner, 2026-12-20). The section appears once a real review is added without it.
export type Review = { name: string; shoot: string; text: string; rating: 1 | 2 | 3 | 4 | 5; sample?: boolean };

export const REVIEWS: Review[] = [
  { name: "Client name", shoot: "Wedding", text: "A real client's words about their wedding shoot go here.", rating: 5, sample: true },
  { name: "Client name", shoot: "Family and kids", text: "A real client's words about how the studio worked with their family go here.", rating: 5, sample: true },
  { name: "Client name", shoot: "Portraits", text: "A real client's words about their portrait session go here.", rating: 5, sample: true },
  { name: "Client name", shoot: "Product photos", text: "A real shop owner's words about their product photos go here.", rating: 5, sample: true },
  { name: "Client name", shoot: "Birthdays and events", text: "A real client's words about the event coverage go here.", rating: 5, sample: true },
  { name: "Client name", shoot: "Newborn", text: "A real parent's words about the newborn session go here.", rating: 5, sample: true },
];
