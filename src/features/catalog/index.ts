// src/features/catalog/index.ts — public surface of the catalog feature's data layer.

export * from './types/catalog.types';

export { catalogService } from './services/catalogService';
export type {
  CategoryPartsFilters,
  CategoryPartsParams,
  GarageCategoriesParams,
  MarketCategoriesParams,
} from './services/catalogService';

export { useMarketCategories, CATALOG_STALE_TIME } from './hooks/useMarketCategories';
export { useGarageCategories } from './hooks/useGarageCategories';
export { useCategoryGroups } from './hooks/useCategoryGroups';
export { useCategoryParts } from './hooks/useCategoryParts';
export type { CategoryPartsLinkageTarget } from './hooks/useCategoryParts';

export { toListingCard } from './utils/toListingCard';
