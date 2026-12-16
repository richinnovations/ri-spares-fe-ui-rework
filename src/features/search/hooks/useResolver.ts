'use client';

// TanStack Query hooks over the apresolver resolver service. Each is gated by an `enabled`
// flag driven by the gate decision + detected context (see useHeroSearch), and cancels via
// the query signal. Resolver misses are expected churn, so they opt out of the global error
// toast (meta.suppressGlobalError).

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { resolverService } from '@/features/search/services/resolverService';
import type {
  ParseQueryResult,
  VehicleSelectorResponse,
  PartSearchEnrichmentResponse,
} from '@/features/search/types/resolver.types';

const RESOLVER_QUERY_OPTS = {
  staleTime: 60_000,
  meta: { suppressGlobalError: true },
};

/** Free-text vehicle resolution (semantic / make+model queries). */
export function useResolveVehicle(query: string, enabled: boolean) {
  const trimmed = query.trim();
  return useQuery<ParseQueryResult>({
    queryKey: qk.resolver.parse(trimmed),
    queryFn: ({ signal }) => resolverService.parseQuery(trimmed, signal),
    enabled: enabled && trimmed.length > 0,
    ...RESOLVER_QUERY_OPTS,
  });
}

/** VIN → candidate vehicle variants. */
export function useResolveByVin(vin: string, enabled: boolean) {
  const normalized = vin.trim().toUpperCase();
  return useQuery<VehicleSelectorResponse>({
    queryKey: qk.resolver.vin(normalized),
    queryFn: ({ signal }) => resolverService.resolveByVin(normalized, signal),
    enabled: enabled && normalized.length > 0,
    ...RESOLVER_QUERY_OPTS,
  });
}

/** Part number → identified part + matches. */
export function usePartLookup(partNumber: string, enabled: boolean) {
  const trimmed = partNumber.trim();
  return useQuery<PartSearchEnrichmentResponse>({
    queryKey: qk.resolver.part(trimmed),
    queryFn: ({ signal }) => resolverService.searchPartNumber(trimmed, signal),
    enabled: enabled && trimmed.length > 0,
    ...RESOLVER_QUERY_OPTS,
  });
}
