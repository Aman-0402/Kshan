// The Gallery page photos, grouped for its filter buttons. All stock (credits in PHOTOS.md); put the studio's own in here.
const set = (kind: string, names: string[]) => names.map((name) => ({ name, kind }));
const numbered = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `${prefix}-${i + 1}`);

export const KINDS = ["All", "Weddings", "Portraits", "Family", "Product", "Events", "Newborn", "Studio"];

const groups = [
  set("Weddings", [...numbered("wedding", 4), "s3", "s4"]),
  set("Portraits", numbered("portrait", 4)),
  set("Family", numbered("family", 3)),
  set("Product", numbered("product", 3)),
  set("Events", numbered("events", 4)),
  set("Newborn", numbered("newborn", 3)),
  set("Studio", ["hero", "s1", "s2", "s5", "s6", "s7", "s8"]),
];

// One from each group in turn, so "All" is mixed rather than seven blocks.
export const PHOTOS = Array.from({ length: Math.max(...groups.map((g) => g.length)) }, (_, i) => groups.flatMap((g) => (g[i] ? [g[i]] : []))).flat();
