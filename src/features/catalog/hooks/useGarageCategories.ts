'use client';

// Garage-personalized category catalog. The caller (a component that knows
// whether the customer is authed and has a garage) controls `enabled` — this
// hook has no opinion on auth state.

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { CATALOG_STALE_TIME } from './useMarketCategories';
import { catalogService } from '../services/catalogService';
import type { GarageCategoriesResponse } from '../types/catalog.types';

export function useGarageCategories(limit: number | undefined, enabled: boolean) {
  return useQuery<GarageCategoriesResponse>({
    queryKey: qk.catalog.garage(limit),
    queryFn: ({ signal }) => catalogService.getGarageCategories({ limit }, signal),
    enabled,
    staleTime: CATALOG_STALE_TIME,
    meta: { suppressGlobalError: true },
  });
}
