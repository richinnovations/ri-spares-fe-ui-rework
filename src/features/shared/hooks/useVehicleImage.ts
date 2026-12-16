'use client';

// Vehicle/category image lookups for surfaces that hold only display names
// (garage cards, brand tiles, home category tiles). Misses are the normal
// case for uncovered vehicles, so global error toasts are suppressed and the
// callers keep their icon fallbacks.

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { imageService, type ImageLookup } from '../services/imageService';

/** Shared options for all self-hosted image lookups (also usePartImage):
 *  misses are normal, assets only change when the fetch script re-runs. */
export const IMAGE_QUERY_OPTS = {
  staleTime: Infinity,
  retry: false,
  meta: { suppressGlobalError: true },
};

export function useVehicleImage(make?: string, model?: string) {
  const makeName = (make ?? '').trim();
  const modelName = (model ?? '').trim();
  return useQuery<ImageLookup>({
    queryKey: qk.resolver.vehicleImage(makeName, modelName),
    queryFn: ({ signal }) => imageService.vehicleImage(makeName, modelName, signal),
    enabled: makeName.length > 0,
    ...IMAGE_QUERY_OPTS,
  });
}

/** One query for all home category tiles; resolves to slug -> lookup. */
export function useCategoryGroupImages(slugs: string[]) {
  return useQuery<Record<string, ImageLookup>>({
    queryKey: qk.resolver.groupImages(slugs.join(',')),
    queryFn: async ({ signal }) => {
      const results = await Promise.all(
        slugs.map((slug) => imageService.categoryGroupImage(slug, signal).catch(() => null)),
      );
      return Object.fromEntries(
        slugs.map((slug, i) => [slug, results[i] ?? { image_url: null, thumb_url: null, matched: null }]),
      );
    },
    enabled: slugs.length > 0,
    ...IMAGE_QUERY_OPTS,
  });
}
