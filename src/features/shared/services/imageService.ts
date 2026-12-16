// src/features/shared/services/imageService.ts
//
// Lookups against apresolver's self-hosted image endpoints (/images/v1/...).
// Images are free-licensed (Wikimedia Commons); provenance for the credits
// page comes from the attributions endpoint. Shared feature because both the
// account garage and the home sections consume it.

import { resolverApi } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export interface ImageLookup {
  image_url: string | null;
  thumb_url: string | null;
  matched: 'model' | 'make' | 'part_category' | 'category_group' | null;
}

export interface ImageAttribution {
  file: string;
  title: string | null;
  author: string | null;
  license: string | null;
  license_url: string | null;
  source_page_url: string | null;
  attribution_html: string | null;
}

export const imageService = {
  /** Vehicle image by display names (family match, else make-level fallback). */
  vehicleImage: async (make: string, model = '', signal?: AbortSignal): Promise<ImageLookup> => {
    const { data } = await resolverApi.get<ImageLookup>(ENDPOINTS.resolver.vehicleImage, {
      params: { make, model },
      signal,
    });
    return data;
  },

  /** Part-category image by TecDoc generic article id. Server chain: exact
   *  category -> assembly-group image -> default 'parts' image -> null. */
  partCategoryImage: async (
    genericArticleId: number,
    signal?: AbortSignal,
  ): Promise<ImageLookup> => {
    const { data } = await resolverApi.get<ImageLookup>(
      ENDPOINTS.resolver.partCategoryImage(genericArticleId),
      { signal },
    );
    return data;
  },

  /** Part-category image for surfaces that only hold a part NAME (cart rows,
   *  order line items). Same fallback chain, entered via name matching. */
  partImageByName: async (name: string, signal?: AbortSignal): Promise<ImageLookup> => {
    const { data } = await resolverApi.get<ImageLookup>(
      ENDPOINTS.resolver.partCategoryImageByName,
      { params: { name }, signal },
    );
    return data;
  },

  /** Home category-tile image by group slug (filters/bearings/brakes/engine/clutch). */
  categoryGroupImage: async (slug: string, signal?: AbortSignal): Promise<ImageLookup> => {
    const { data } = await resolverApi.get<ImageLookup>(
      ENDPOINTS.resolver.categoryGroupImage(slug),
      { signal },
    );
    return data;
  },

  /** License/author provenance for every self-hosted image (credits page). */
  attributions: async (signal?: AbortSignal): Promise<ImageAttribution[]> => {
    const { data } = await resolverApi.get<{ count: number; attributions: ImageAttribution[] }>(
      ENDPOINTS.resolver.imageAttributions,
      { signal },
    );
    return data.attributions ?? [];
  },
};
