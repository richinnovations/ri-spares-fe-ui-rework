// Canonical wire + view types for the product listing (search results) page.
// Field names mirror partlogiq-search's SearchResponseBuilder exactly — these
// replace the older lossy shapes in searchTypes.ts (now aliased to these).

import type { MappedProduct } from '../services/searchService';

/** One vehicle-compatibility row on a part (backend `compatibility[]`). */
export interface VehicleFitment {
  manufacturerName?: string | null;
  modelName?: string | null;
  yearStart?: number | string | null;
  yearEnd?: number | string | null;
  trim?: string | null;
  engine?: string | null;
  submodel?: string | null;
}

/** Backend `aftermarket[]` entry (inventory-enriched). */
export interface AftermarketOption {
  partNumber?: string | null;
  brandName?: string | null;
  /** 'premium' | 'mid-range' | 'economy' (free-form from data). */
  tier?: string | null;
  estimatedPrice?: number | null;
  catalogPrice?: number | string | null;
  currency?: string | null;
  quantityAvailable?: number | null;
  availabilityStatus?: string | null;
}

/** Backend `interchanges[]` entry — the only per-item confidence score. */
export interface InterchangeRef {
  partNumber?: string | null;
  brandName?: string | null;
  relationType?: string | null;
  confidenceScore?: number | null;
  catalogPrice?: number | string | null;
  currency?: string | null;
  quantityAvailable?: number | null;
  availabilityStatus?: string | null;
}

export type ListingSection = 'exact' | 'compatible' | 'oem_equivalent' | 'aftermarket';

/** The one typed card shape every listing section renders. */
export interface ListingCard {
  id: string;
  section: ListingSection;
  partNumber: string;
  title: string;
  brand: string;
  /** 'OEM Genuine' | 'OEM' | 'OEM Equivalent' | 'Aftermarket' | 'Premium Aftermarket'. */
  conditionLabel: string;
  /** Real score (interchanges only) as 0–100, else null — never fabricated. */
  matchPercent: number | null;
  price: number | null;
  currency: string | null;
  priceDisplay: string | null;
  /** Highest priceOption when a real spread exists (hero strike-through). */
  compareAtPrice: number | null;
  /** Aftermarket supplier estimate (quote context) — null elsewhere. */
  estimatedPrice: number | null;
  image: string | null;
  /** TecDoc generic article id — exact key for the category-image fallback. */
  genericArticleId: number | null;
  availabilityStatus: string;
  quantityAvailable: number;
  catalogItemId: string | null;
  inStock: boolean;
  /** Raw fitment rows (filter predicates) + rendered summary line. */
  fitment: VehicleFitment[];
  fitmentSummary: string;
  /** The part-type facet bucket (primary partName; children inherit parent's). */
  partTypeLabel: string;
  parentPartNumber: string | null;
  /** Full mapped product for the detail-page sessionStorage contract. */
  source: MappedProduct;
}

export interface SectionedResults {
  exactMatch: ListingCard | null;
  compatible: ListingCard[];
  oemEquivalents: ListingCard[];
  aftermarket: ListingCard[];
}

export type FilterGroup = 'makes' | 'models' | 'years' | 'conditions' | 'partTypes';

export interface ListingFilters {
  includeOutOfStock: boolean;
  makes: string[];
  models: string[];
  years: string[];
  conditions: string[];
  partTypes: string[];
}

export type ListingSort = 'best' | 'price_asc' | 'price_desc';

/** Distinct values available per filter group, derived from the live results. */
export type ListingFacets = Record<FilterGroup, string[]>;

export interface FilterChip {
  group: FilterGroup;
  value: string;
}
