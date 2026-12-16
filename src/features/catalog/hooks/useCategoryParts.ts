'use client';

// Parts within one catalog category, optionally scoped to the garage vehicles
// (linkage targets) the caller wants fitment-filtered against.

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { CATALOG_STALE_TIME } from './useMarketCategories';
import { catalogService, type CategoryPartsFilters } from '../services/catalogService';
import type { CategoryPartsResponse } from '../types/catalog.types';

/** One vehicle to filter/fit parts against — id required, type optional (garage vs. manual entry). */
export interface CategoryPartsLinkageTarget {
  id: number;
  type?: string;
}

// Encodes id AND type per entry (not just ids) so the cache key changes if the
// same vehicle ids get re-tagged with different linkage-target types.
const serializeLtids = (ltids: CategoryPartsLinkageTarget[]): string =>
  ltids.map((l) => `${l.id}:${l.type ?? ''}`).join(',');

export function useCategoryParts(
  gaId: number | string | undefined | null,
  ltids: CategoryPartsLinkageTarget[],
  filters: CategoryPartsFilters,
) {
  const ltidsKey = serializeLtids(ltids);
  const filtersKey = JSON.stringify(filters);
  // Only send linkageTargetTypes when at least one entry actually carries a type —
  // an all-empty aligned list would just be noise on the wire.
  const hasTypes = ltids.some((l) => !!l.type);

  return useQuery<CategoryPartsResponse>({
    queryKey: qk.catalog.parts(gaId ?? '', ltidsKey, filtersKey),
    queryFn: ({ signal }) =>
      catalogService.getCategoryParts(
        gaId as number | string,
        {
          ...filters,
          linkageTargetIds: ltids.length ? ltids.map((l) => l.id) : undefined,
          linkageTargetTypes: hasTypes ? ltids.map((l) => l.type ?? '') : undefined,
        },
        signal,
      ),
    enabled: !!gaId,
    staleTime: CATALOG_STALE_TIME,
    meta: { suppressGlobalError: true },
  });
}

// Re-exported so hook consumers don't also need a services/ import for the filters shape.
export type { CategoryPartsFilters };
