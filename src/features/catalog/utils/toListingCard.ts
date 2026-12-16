// Maps a catalog `CategoryPart` (partlogiq-server `/catalog/categories/:gaId/parts`) onto the
// shared `ListingCard` type the search-results page renders, so category browsing can reuse the
// existing card components.
//
// The catalog and search pipelines disagree on vocabulary in a few places — offer `condition` is
// NEW/OPEN_BOX/REFURBISHED/USED, not the OEM/aftermarket tiering `ListingCard.conditionLabel`
// expects; there's no per-item match score, vehicle-fitment detail, or single canonical
// catalogItemId (a part can carry several supplier offers). Those fields get their null/neutral
// default per the type rather than a fabricated value. Reuses the same price helpers
// `search/utils/sectioning.ts` uses for search cards, for consistent `$`/`₹` formatting.

import { formatPrice, toNumericPrice } from '@/features/search/utils/price';
import type { MappedProduct } from '@/features/search/services/searchService';
import type { ListingCard } from '@/features/search/types/listing.types';
import type { CategoryPart, CategoryPartOffer } from '../types/catalog.types';

/** The offer backing the card's headline price — the one matching `bestPrice`, else the first. */
function pickBestOffer(part: CategoryPart): CategoryPartOffer | null {
  return part.offers.find((o) => o.price === part.bestPrice) ?? part.offers[0] ?? null;
}

// Same vocabulary/labels as admin's formatCondition (adminHelpers.ts) for the identical
// NEW/OPEN_BOX/REFURBISHED/USED union — duplicated locally rather than imported so the
// customer-facing catalog feature doesn't depend on the admin feature. 'New' is the repo-wide
// default condition (see InventoryFormModal's useState<Condition>('NEW')) — used when a part
// has no offers at all, so PartCard's unconditional `<Tag label={conditionLabel} .../>` never
// renders empty.
const CONDITION_LABELS: Record<CategoryPartOffer['condition'], string> = {
  NEW: 'New',
  OPEN_BOX: 'Open Box',
  REFURBISHED: 'Refurbished',
  USED: 'Used',
};

function conditionLabelFor(offer: CategoryPartOffer | null): string {
  return offer ? CONDITION_LABELS[offer.condition] : 'New';
}

export function toListingCard(part: CategoryPart): ListingCard {
  const bestOffer = pickBestOffer(part);
  const price = toNumericPrice(part.bestPrice);
  const currency = bestOffer?.currency ?? null;
  const catalogItemId = bestOffer?.catalogItemId ?? null;
  const conditionLabel = conditionLabelFor(bestOffer);
  const title = part.partName ?? part.partNumber;
  const brand = part.brandName ?? '';
  // Not query-driven browsing, so there is no "exact match" hero — 'compatible' is the
  // most neutral of the four ListingSection literals (the type has no nullable variant).
  const section: ListingCard['section'] = 'compatible';
  const availabilityStatus = part.inStock ? 'IN_STOCK' : 'OUT_OF_STOCK';

  // Minimal MappedProduct stand-in — `source` backs the product-detail sessionStorage
  // handoff, which this data-layer task doesn't wire up; a later UI task owns that contract.
  const source: MappedProduct = {
    partNumber: part.partNumber,
    type: 'oem',
    partName: part.partName ?? part.partNumber,
    partDescription: '',
    imageUrl: '',
    compatibility: [],
    aftermarket: [],
    subImages: [],
    id: part.partNumber,
    catalogItemId,
    brand,
    title,
    description: '',
    image: null,
    price,
    category: '',
    availabilityStatus,
    quantityAvailable: part.totalQuantity,
    genericArticleId: part.genericArticleId,
    raw: {
      partNumber: part.partNumber,
      partName: part.partName ?? undefined,
      genericArticleId: part.genericArticleId,
      compatibility: [],
      aftermarket: [],
      interchanges: [],
      subImages: [],
    },
  };

  return {
    id: part.partNumber,
    section,
    partNumber: part.partNumber,
    title,
    brand,
    conditionLabel,
    matchPercent: null,
    price,
    currency,
    priceDisplay: formatPrice(price, currency),
    compareAtPrice: null,
    estimatedPrice: null,
    image: null,
    genericArticleId: part.genericArticleId,
    availabilityStatus,
    quantityAvailable: part.totalQuantity,
    catalogItemId,
    inStock: part.inStock,
    fitment: [],
    fitmentSummary: '',
    partTypeLabel: part.partName ?? '',
    parentPartNumber: null,
    source,
  };
}
