// Pure sectioning/filter/sort/facet engine for the product listing. Everything
// here derives from REAL backend fields — no fabricated scores or placeholder
// values. Consumed by the memoized selectors in store/modules/search/selectors.

import type { MappedProduct } from '../services/searchService';
import type {
  AftermarketOption,
  FilterChip,
  InterchangeRef,
  ListingCard,
  ListingFacets,
  ListingFilters,
  ListingSort,
  SectionedResults,
  VehicleFitment,
} from '../types/listing.types';
import { formatPrice, toNumericPrice } from './price';

export const DEFAULT_FILTERS: ListingFilters = {
  includeOutOfStock: true,
  makes: [],
  models: [],
  years: [],
  conditions: [],
  partTypes: [],
};

// Same predicate the legacy page used — a card is orderable only with a
// catalog link, stock and a price.
const isInStock = (card: Pick<ListingCard, 'availabilityStatus' | 'catalogItemId' | 'quantityAvailable' | 'price'>): boolean =>
  card.availabilityStatus === 'IN_STOCK' &&
  !!card.catalogItemId &&
  card.quantityAvailable > 0 &&
  (card.price ?? 0) > 0;

const conditionFromPartType = (partType: string | undefined): string => {
  const t = (partType ?? '').toUpperCase();
  if (t === 'ORIGINAL') return 'OEM Genuine';
  if (t === 'OEM') return 'OEM';
  if (t === 'AFTERMARKET') return 'Aftermarket';
  return partType || 'OEM';
};

const aftermarketCondition = (tier: string | null | undefined): string =>
  (tier ?? '').toLowerCase() === 'premium' ? 'Premium Aftermarket' : 'Aftermarket';

const summariseFitment = (fitment: VehicleFitment[]): string => {
  const names = fitment
    .map((f) => [f.manufacturerName, f.modelName].filter(Boolean).join(' ').trim())
    .filter(Boolean);
  if (!names.length) return '';
  const shown = names.slice(0, 2).join(', ');
  const extra = names.length - 2;
  return extra > 0 ? `${shown} +${extra} more` : shown;
};

const readFitment = (product: MappedProduct): VehicleFitment[] =>
  (product.raw?.compatibility ?? []) as VehicleFitment[];

/** Highest real priceOption above the current price → hero strike-through. */
const compareAtFrom = (product: MappedProduct, price: number | null): number | null => {
  const options = (product.raw?.priceOptions ?? []) as { price?: number | string | null }[];
  if (!Array.isArray(options) || options.length < 2) return null;
  const numeric = options
    .map((o) => toNumericPrice(o?.price))
    .filter((n): n is number => n != null);
  if (numeric.length < 2 || price == null) return null;
  const max = Math.max(...numeric);
  return max > price ? max : null;
};

const currencyOf = (product: MappedProduct): string | null =>
  ((product.raw?.currency as string | undefined) ?? null);

/** Map a product to a standalone ListingCard. Shared with the product-detail page. */
export function toPrimaryCard(product: MappedProduct, section: 'exact' | 'compatible'): ListingCard {
  const price = toNumericPrice(product.price);
  const currency = currencyOf(product);
  const fitment = readFitment(product);
  const partType = (product.raw?.partType as string | undefined) ?? product.category;
  const base = {
    id: product.id,
    section,
    partNumber: product.partNumber,
    title: product.title || product.partName,
    brand: product.brand,
    conditionLabel: conditionFromPartType(partType),
    matchPercent: null,
    price,
    currency,
    priceDisplay: formatPrice(price, currency),
    compareAtPrice: section === 'exact' ? compareAtFrom(product, price) : null,
    estimatedPrice: null,
    image: product.image,
    genericArticleId: product.genericArticleId ?? null,
    availabilityStatus: product.availabilityStatus ?? 'NOT_LISTED',
    quantityAvailable: product.quantityAvailable ?? 0,
    catalogItemId: product.catalogItemId ?? null,
    fitment,
    fitmentSummary: summariseFitment(fitment),
    partTypeLabel: product.partName || product.title,
    parentPartNumber: null,
    source: product,
  };
  return { ...base, inStock: isInStock(base) };
}

/** Map an interchange/aftermarket entry to a child ListingCard. Shared with the product-detail page. */
export function toChildCard(
  parent: MappedProduct,
  entry: AftermarketOption | InterchangeRef,
  section: 'oem_equivalent' | 'aftermarket',
): ListingCard | null {
  const partNumber = entry.partNumber ?? null;
  if (!partNumber) return null;
  const price = toNumericPrice(entry.catalogPrice);
  const currency = entry.currency ?? currencyOf(parent);
  const fitment = readFitment(parent);
  const isInterchange = section === 'oem_equivalent';
  const confidence = isInterchange ? (entry as InterchangeRef).confidenceScore ?? null : null;
  const base = {
    id: `${parent.id}-${partNumber}`,
    section,
    partNumber,
    title: parent.title || parent.partName,
    brand: entry.brandName ?? '',
    conditionLabel: isInterchange
      ? 'OEM Equivalent'
      : aftermarketCondition((entry as AftermarketOption).tier),
    matchPercent: confidence != null ? Math.round(confidence * 100) : null,
    price,
    currency,
    priceDisplay: formatPrice(price, currency),
    compareAtPrice: null,
    estimatedPrice: isInterchange ? null : ((entry as AftermarketOption).estimatedPrice ?? null),
    image: parent.image,
    genericArticleId: parent.genericArticleId ?? null,
    availabilityStatus: entry.availabilityStatus ?? 'NOT_LISTED',
    quantityAvailable: entry.quantityAvailable ?? 0,
    catalogItemId: null,
    fitment,
    fitmentSummary: summariseFitment(fitment),
    partTypeLabel: parent.partName || parent.title,
    parentPartNumber: parent.partNumber,
    source: parent,
  };
  return { ...base, inStock: isInStock(base) };
}

/** Backend ranking order decides the hero; every product lands in a section. */
export function buildSections(products: MappedProduct[]): SectionedResults {
  const [first, ...rest] = products;
  const oemEquivalents: ListingCard[] = [];
  const aftermarket: ListingCard[] = [];

  for (const product of products) {
    for (const ic of (product.raw?.interchanges ?? []) as InterchangeRef[]) {
      const card = toChildCard(product, ic, 'oem_equivalent');
      if (card) oemEquivalents.push(card);
    }
    for (const aft of (product.raw?.aftermarket ?? []) as AftermarketOption[]) {
      const card = toChildCard(product, aft, 'aftermarket');
      if (card) aftermarket.push(card);
    }
  }

  return {
    exactMatch: first ? toPrimaryCard(first, 'exact') : null,
    compatible: rest.map((p) => toPrimaryCard(p, 'compatible')),
    oemEquivalents,
    aftermarket,
  };
}

const yearOf = (v: number | string | null | undefined): number | null => {
  const n = typeof v === 'string' ? parseInt(v, 10) : v ?? null;
  return n != null && !Number.isNaN(n) ? n : null;
};

const matchesYear = (fitment: VehicleFitment[], years: string[]): boolean =>
  years.some((y) => {
    const year = parseInt(y, 10);
    if (Number.isNaN(year)) return false;
    return fitment.some((f) => {
      const start = yearOf(f.yearStart);
      const end = yearOf(f.yearEnd) ?? start;
      return start != null && year >= start && (end == null || year <= end);
    });
  });

const cardPassesFilters = (card: ListingCard, filters: ListingFilters): boolean => {
  if (!filters.includeOutOfStock && !card.inStock) return false;
  if (
    filters.makes.length &&
    !card.fitment.some((f) => f.manufacturerName && filters.makes.includes(f.manufacturerName))
  )
    return false;
  if (
    filters.models.length &&
    !card.fitment.some((f) => f.modelName && filters.models.includes(f.modelName))
  )
    return false;
  if (filters.years.length && !matchesYear(card.fitment, filters.years)) return false;
  if (filters.conditions.length && !filters.conditions.includes(card.conditionLabel)) return false;
  if (filters.partTypes.length && !filters.partTypes.includes(card.partTypeLabel)) return false;
  return true;
};

export function applyFilters(sections: SectionedResults, filters: ListingFilters): SectionedResults {
  return {
    exactMatch:
      sections.exactMatch && cardPassesFilters(sections.exactMatch, filters)
        ? sections.exactMatch
        : null,
    compatible: sections.compatible.filter((c) => cardPassesFilters(c, filters)),
    oemEquivalents: sections.oemEquivalents.filter((c) => cardPassesFilters(c, filters)),
    aftermarket: sections.aftermarket.filter((c) => cardPassesFilters(c, filters)),
  };
}

const priceSort = (cards: ListingCard[], sort: ListingSort): ListingCard[] => {
  if (sort === 'best') return cards;
  const dir = sort === 'price_asc' ? 1 : -1;
  return [...cards].sort((a, b) => ((a.price ?? 0) - (b.price ?? 0)) * dir);
};

export function applySort(sections: SectionedResults, sort: ListingSort): SectionedResults {
  if (sort === 'best') return sections;
  return {
    exactMatch: sections.exactMatch,
    compatible: priceSort(sections.compatible, sort),
    oemEquivalents: priceSort(sections.oemEquivalents, sort),
    aftermarket: priceSort(sections.aftermarket, sort),
  };
}

const distinct = (values: (string | null | undefined)[]): string[] =>
  [...new Set(values.filter((v): v is string => !!v))];

/** Facets come from the live result set — never a hardcoded list. */
export function buildFacets(products: MappedProduct[]): ListingFacets {
  const sections = buildSections(products);
  const all = [
    ...(sections.exactMatch ? [sections.exactMatch] : []),
    ...sections.compatible,
    ...sections.oemEquivalents,
    ...sections.aftermarket,
  ];
  const fitment = all.flatMap((c) => c.fitment);
  const years = new Set<string>();
  for (const f of fitment) {
    const start = yearOf(f.yearStart);
    const end = yearOf(f.yearEnd) ?? start;
    if (start == null) continue;
    // Enumerate the covered range so users can pick any in-between year.
    for (let y = start; y <= (end ?? start) && y - start <= 30; y += 1) years.add(String(y));
  }
  return {
    makes: distinct(fitment.map((f) => f.manufacturerName)).sort(),
    models: distinct(fitment.map((f) => f.modelName)).sort(),
    years: [...years].sort((a, b) => Number(b) - Number(a)),
    conditions: distinct(all.map((c) => c.conditionLabel)).sort(),
    partTypes: distinct(all.map((c) => c.partTypeLabel)).sort(),
  };
}

export function buildChips(filters: ListingFilters): FilterChip[] {
  const groups: FilterChip['group'][] = ['makes', 'models', 'years', 'conditions', 'partTypes'];
  return groups.flatMap((group) => filters[group].map((value) => ({ group, value })));
}
