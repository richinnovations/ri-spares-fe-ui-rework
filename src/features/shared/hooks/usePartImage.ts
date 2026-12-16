'use client';

// Part-category image lookup for any surface showing a part. Prefers the
// exact TecDoc generic-article id (search/product surfaces); falls back to
// name matching for surfaces that only hold a part name (cart rows, order
// line items). The server guarantees the chain exact category ->
// assembly-group -> default 'parts' image, so a resolved lookup is the
// "never blank" path and the icon fallback is the last resort only.

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { imageService, type ImageLookup } from '../services/imageService';
import { IMAGE_QUERY_OPTS } from './useVehicleImage';

export interface UsePartImageArgs {
  /** Exact TecDoc generic article id when the surface has one. */
  genericArticleId?: number | null;
  /** Part display name; used when no id is available. */
  partName?: string | null;
  /** Gate the query (e.g. off while a real product image is showing). */
  enabled?: boolean;
}

export function usePartImage({ genericArticleId, partName, enabled = true }: UsePartImageArgs) {
  const ga = genericArticleId ?? null;
  const name = (partName ?? '').trim();
  return useQuery<ImageLookup>({
    queryKey: qk.resolver.partImage(ga, ga != null ? '' : name),
    queryFn: ({ signal }) =>
      ga != null
        ? imageService.partCategoryImage(ga, signal)
        : imageService.partImageByName(name, signal),
    enabled: enabled && (ga != null || name.length > 0),
    ...IMAGE_QUERY_OPTS,
  });
}
