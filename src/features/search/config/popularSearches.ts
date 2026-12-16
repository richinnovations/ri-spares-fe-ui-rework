// Curated fallback for the hero's popular-searches ticker. Mirrors the dev seed
// vocabulary in partlogiq-search (prisma/seed.ts) so the fallback → API swap is
// visually seamless. Used whenever the popular-searches call is pending, empty,
// or failing — the ticker must never leave the hero band blank.
export const DEFAULT_POPULAR_SEARCHES: readonly string[] = [
  'Brake Pad Set',
  'Oil Filter',
  'Air Filter',
  'Spark Plug',
  'Brake Disc',
  'Shock Absorber',
  'Timing Belt Kit',
  'Alternator',
  'Wiper Blade Set',
  'Cabin Air Filter',
];
