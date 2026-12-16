'use client';

// Un-personalized category catalog (guest / no-garage view). Always enabled —
// callers that also have a garage should prefer useGarageCategories and use
// this only as the pre-auth / fallback source.

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { catalogService } from '../services/catalogService';
import type { MarketCategoriesResponse } from '../types/catalog.types';

/** Category composition changes slowly (stock counts, price floors) — 5 min is plenty fresh. */
export const CATALOG_STALE_TIME = 5 * 60_000;

export function useMarketCategories(limit?: number) {
  return useQuery<MarketCategoriesResponse>({
    queryKey: qk.catalog.market(limit),
    queryFn: ({ signal }) => catalogService.getMarketCategories({ limit }, signal),
    staleTime: CATALOG_STALE_TIME,
    meta: { suppressGlobalError: true },
  });
}
