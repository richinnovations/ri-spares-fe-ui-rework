'use client';

// Two-level taxonomy (assembly group → generic-article categories) with availability
// rollups. Shared by the landing CategorySection, the categories index page, and the
// vehicle-selector drilldown (as its availability source / degraded fallback).

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { catalogService } from '../services/catalogService';
import type { CategoryGroupsResponse } from '../types/catalog.types';
import { CATALOG_STALE_TIME } from './useMarketCategories';

export function useCategoryGroups(enabled = true) {
  return useQuery<CategoryGroupsResponse>({
    queryKey: qk.catalog.groups(),
    queryFn: ({ signal }) => catalogService.getCategoryGroups(signal),
    enabled,
    staleTime: CATALOG_STALE_TIME,
    meta: { suppressGlobalError: true },
  });
}
