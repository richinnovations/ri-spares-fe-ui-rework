// src/features/catalog/services/catalogService.ts
//
// Calls partlogiq-server's `/catalog/*` endpoints directly via the `serverApi` preset
// (module-scoped token flows automatically — see src/lib/api/client.ts). Responses arrive
// wrapped as `ApiResponse<T>`; unwrap `.data` the same way garageService does.

import { serverApi } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type { ApiResponse } from '@/lib/api/types';
import type {
  CategoryGroupsResponse,
  CategoryPartsResponse,
  GarageCategoriesResponse,
  MarketCategoriesResponse,
} from '../types/catalog.types';

export interface MarketCategoriesParams {
  limit?: number;
  includeEmpty?: boolean;
}

export interface GarageCategoriesParams {
  limit?: number;
}

/** Filters for the category-parts lookup, excluding the linkage-target ids/types
 *  (those are supplied separately by the caller — see `useCategoryParts`). */
export interface CategoryPartsFilters {
  fit?: string;
  includeOutOfStock?: boolean;
  condition?: string;
  sort?: string;
}

export interface CategoryPartsParams extends CategoryPartsFilters {
  linkageTargetIds?: number[];
  linkageTargetTypes?: string[];
}

/**
 * UI sort vocabulary ('best' | 'price_asc' | 'price_desc' — see
 * CategorySort in useCategoryPartsPage) -> wire vocabulary the server's
 * CategoryPartsQueryDto actually accepts ('price' | 'price_desc' | 'name').
 * 'best' has no wire equivalent — omit the param so the server default
 * (bestPrice ascending) applies. Unrecognized values pass through as-is so a
 * future 'name' sort (server-supported, no UI control yet) still works.
 */
const SORT_TO_WIRE: Record<string, string | undefined> = {
  best: undefined,
  price_asc: 'price',
  price_desc: 'price_desc',
};

const toWireSort = (sort?: string): string | undefined =>
  sort === undefined ? undefined : (sort in SORT_TO_WIRE ? SORT_TO_WIRE[sort] : sort);

export const catalogService = {
  /** GET /catalog/category-groups — the two-level assembly-group → category taxonomy. */
  getCategoryGroups: async (signal?: AbortSignal): Promise<CategoryGroupsResponse> => {
    const { data } = await serverApi.get<ApiResponse<CategoryGroupsResponse>>(
      ENDPOINTS.catalog.categoryGroups,
      { signal },
    );
    return data.data;
  },

  /** GET /catalog/categories — un-personalized market view. */
  getMarketCategories: async (
    params: MarketCategoriesParams = {},
    signal?: AbortSignal,
  ): Promise<MarketCategoriesResponse> => {
    const { data } = await serverApi.get<ApiResponse<MarketCategoriesResponse>>(
      ENDPOINTS.catalog.categories,
      { params, signal },
    );
    return data.data;
  },

  /** GET /catalog/categories/garage — garage-personalized (auth'd). */
  getGarageCategories: async (
    params: GarageCategoriesParams = {},
    signal?: AbortSignal,
  ): Promise<GarageCategoriesResponse> => {
    const { data } = await serverApi.get<ApiResponse<GarageCategoriesResponse>>(
      ENDPOINTS.catalog.garageCategories,
      { params, signal },
    );
    return data.data;
  },

  /** GET /catalog/categories/:gaId/parts — parts within one category, optionally filtered by fitment. */
  getCategoryParts: async (
    gaId: number | string,
    params: CategoryPartsParams = {},
    signal?: AbortSignal,
  ): Promise<CategoryPartsResponse> => {
    const { linkageTargetIds, linkageTargetTypes, sort, ...filters } = params;
    const { data } = await serverApi.get<ApiResponse<CategoryPartsResponse>>(
      ENDPOINTS.catalog.categoryParts(gaId),
      {
        params: {
          ...filters,
          sort: toWireSort(sort),
          // Comma-joined (not repeated keys) to match the resolver/search convention
          // for list query params (see qk.resolver.groupImages). Omitted entirely
          // (undefined) when empty — axios drops undefined params from the query string.
          linkageTargetIds: linkageTargetIds?.length ? linkageTargetIds.join(',') : undefined,
          linkageTargetTypes: linkageTargetTypes?.length ? linkageTargetTypes.join(',') : undefined,
        },
        signal,
      },
    );
    return data.data;
  },
};
