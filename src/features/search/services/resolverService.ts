// src/features/search/services/resolverService.ts
//
// Calls the apresolver FastAPI service directly via the `resolver` axios preset
// (baseURL = NEXT_PUBLIC_RESOLVER_BACKEND_URL, no auth/tenant). Used as queryFns by the
// search hooks; the in-browser gate decides WHEN these fire (see useHeroSearch).

import { resolverApi } from '@/lib/api/client';
import { ENDPOINTS } from '@/lib/api/endpoints';
import type {
  ParseQueryResult,
  VehicleSelectorResponse,
  PartSearchEnrichmentResponse,
} from '../types/resolver.types';

export const resolverService = {
  /** Free-text vehicle resolution → SUCCESS / SELECT_VARIANT / INCOMPLETE / ERROR. */
  parseQuery: async (query: string, signal?: AbortSignal): Promise<ParseQueryResult> => {
    const { data } = await resolverApi.post<ParseQueryResult>(
      ENDPOINTS.resolver.parseQuery,
      { query },
      { signal },
    );
    return data;
  },

  /** VIN → vehicle selector (candidate variants). */
  resolveByVin: async (vin: string, signal?: AbortSignal): Promise<VehicleSelectorResponse> => {
    const { data } = await resolverApi.post<VehicleSelectorResponse>(
      ENDPOINTS.resolver.resolveByVin,
      { vin },
      { signal },
    );
    return data;
  },

  /** Part number → identified part + matches. */
  searchPartNumber: async (
    partNumber: string,
    signal?: AbortSignal,
  ): Promise<PartSearchEnrichmentResponse> => {
    const { data } = await resolverApi.post<PartSearchEnrichmentResponse>(
      ENDPOINTS.resolver.partNumberSearch,
      { partNumber },
      { signal },
    );
    return data;
  },
};
