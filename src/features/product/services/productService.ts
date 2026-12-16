// Product-detail data access. Thin delegation to searchService — the search
// backend is the system of record for parts; this seam exists so the detail
// page gets a dedicated product endpoint swap later without touching hooks.

import { searchService, type MappedProduct } from '@/features/search/services/searchService';

export const productService = {
  getProductById: (id: string, signal?: AbortSignal): Promise<MappedProduct | null> =>
    searchService.getProductById(id, signal),

  getRelatedParts: (
    partNumber: string,
    brand: string,
    signal?: AbortSignal,
  ): Promise<MappedProduct[]> => searchService.getRelatedParts(partNumber, brand, signal),
};
