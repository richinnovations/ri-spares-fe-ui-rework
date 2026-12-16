// Wire types for the dynamic category catalog (partlogiq-server `/catalog/*`).
// These mirror the backend response shapes verbatim — one definition per type,
// no `any`. `MarketCategory` is the un-personalized (guest/no-garage) view;
// `GarageCategory` extends it with the garage-vehicle ids a category matched
// against when the garage-personalized endpoint is serving real (not
// fallback) results.

export interface MarketCategory {
  genericArticleId: number;
  name: string;
  groupName: string | null;
  groupSlug: string | null;
  /** TecDoc assembly-group node this category belongs to (null = "Other" bucket). */
  assemblyGroupNodeId: number | null;
  imageUrl: string | null;
  groupImageUrl: string | null;
  inStockItems: number;
  distinctParts: number;
  minPrice: string | null;
  currency: string;
}

/** Availability rollup on the two-level category-groups endpoint. */
export interface CategoryGroupAvailability {
  inStockParts: number;
  totalParts: number;
  supplierCount: number;
}

export interface CategoryGroupCategory {
  genericArticleId: number;
  name: string;
  assemblyGroupNodeId: number | null;
  imageUrl: string | null;
  availability: CategoryGroupAvailability;
}

/** One assembly-group node with its member generic-article categories. */
export interface CategoryGroup {
  assemblyGroupNodeId: number | null;
  name: string;
  slug: string | null;
  imageUrl: string | null;
  categoryCount: number;
  availability: CategoryGroupAvailability;
  categories: CategoryGroupCategory[];
}

export interface CategoryGroupsResponse {
  groups: CategoryGroup[];
}

export interface GarageCategory extends MarketCategory {
  /** Garage vehicle ids (see `CatalogVehicleRef.id`) this category matched. */
  vehicleIds?: string[];
}

/** One of the caller's garage vehicles, as referenced by the garage-categories response. */
export interface CatalogVehicleRef {
  id: string;
  label: string;
  linkageTargetId: number;
}

export interface MarketCategoriesResponse {
  scope: 'market';
  computedAt: string | null;
  categories: MarketCategory[];
}

export interface GarageCategoriesResponse {
  /** `'garage'` when personalized; `'market'` when degraded to the market view. */
  scope: 'garage' | 'market';
  /** Present (`true`) when the server fell back off the garage-personalized path. */
  degraded?: boolean;
  /** Why it degraded — currently only the caller-has-no-vehicles case. */
  fallback?: 'no_vehicles';
  computedAt: string | null;
  vehicles?: CatalogVehicleRef[];
  categories: GarageCategory[];
}

/** One supplier/admin offer for a `CategoryPart`. */
export interface CategoryPartOffer {
  catalogItemId: string;
  supplierId: string;
  supplierName: string;
  isAdminInventory: boolean;
  condition: 'NEW' | 'OPEN_BOX' | 'REFURBISHED' | 'USED';
  price: string | null;
  currency: string;
  quantityAvailable: number;
}

export interface CategoryPart {
  partNumber: string;
  partName: string | null;
  brandName: string | null;
  genericArticleId: number;
  /** Vehicle linkage-target ids this part fits (null when fitment data is unavailable). */
  fitsLinkageTargetIds: number[] | null;
  offers: CategoryPartOffer[];
  bestPrice: string | null;
  totalQuantity: number;
  inStock: boolean;
}

/** Category summary embedded in the parts-of-a-category response. */
export interface CategoryPartsCategorySummary {
  genericArticleId: number;
  name: string;
  groupName: string | null;
  groupSlug: string | null;
  imageUrl: string | null;
}

export interface CategoryPartsResponse {
  category: CategoryPartsCategorySummary;
  fitmentAvailable: boolean;
  counts: { inStock: number; total: number };
  parts: CategoryPart[];
}
