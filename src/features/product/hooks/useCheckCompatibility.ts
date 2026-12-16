'use client';

// Pipeline fitment verdict for one (part, vehicle) pair. Gated on a canonical
// vehicle id — without one the local fuzzy matcher keeps ownership. Misses and
// resolver outages are expected churn, so the global error toast is suppressed
// (same rationale as the resolver query hooks).

import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { fitmentService } from '../services/fitmentService';
import type { FitmentVehicleRef, ServerFitmentVerdict } from '../types/product.types';

const COMPAT_STALE_TIME = 300_000;

export function useCheckCompatibility(
    partNumber: string,
    ref: FitmentVehicleRef | null,
    enabled: boolean,
) {
    const ltid = ref?.linkageTargetId ?? ref?.kTypeId ?? null;
    return useQuery<ServerFitmentVerdict>({
        queryKey: qk.catalog.compatibility(partNumber, ltid, ref?.linkageTargetType ?? 'P'),
        queryFn: ({ signal }) =>
            fitmentService.checkCompatibility(partNumber, ref as FitmentVehicleRef, signal),
        enabled: enabled && !!partNumber && ltid !== null,
        staleTime: COMPAT_STALE_TIME,
        meta: { suppressGlobalError: true },
    });
}
