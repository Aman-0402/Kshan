// THE BEFORE-AND-AFTER SLIDERS READ ONLY THIS FILE.
//
// Right now these are PLACEHOLDERS (sample: true): the "before" is the same stock photo made flat and dim with a CSS filter,
// not a real unedited shot. They only show how the slider works. Each is labelled "Sample" on the page.
// To use the studio's own work: put two images of the same frame in public/photos/ba/ (the straight-from-camera one and
// the edited one), then replace an entry with  { before: "ba/riya-before", after: "ba/riya-after", caption: "...", alt: "..." }
// (names without the extension; both must be .webp). Leave `sample` out. Only show shots the client agreed to share.
export type Pair = { before?: string; after: string; caption: string; alt: string; sample?: boolean };

export const PAIRS: Pair[] = [
  { after: "s3", caption: "Placeholder pair: colour and contrast", alt: "Sample photo, shown flat on the left and finished on the right", sample: true },
  { after: "s6", caption: "Placeholder pair: light and warmth", alt: "Sample photo, shown flat on the left and finished on the right", sample: true },
];
