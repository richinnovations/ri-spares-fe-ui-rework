'use client';

// Supplier RFQ list, via TanStack Query. Data access lives in supplierRfqApi; this hook
// wires it to the cache and threads the AbortSignal for auto-cancellation. Fetch errors
// surface through the global QueryCache onError (see providers/QueryProvider.tsx).

import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supplierRfqApi } from '@/lib/api/supplierRfqApi';
import { qk } from '@/lib/api/queryKeys';
import type { SupplierRfqListItem } from '@/features/supplier/types/supplier.types';

export function useSupplierRfqs() {
    const query = useQuery<SupplierRfqListItem[]>({
        queryKey: qk.supplier.rfqs(),
        queryFn: ({ signal }) => supplierRfqApi.listRfqs(signal),
    });

    // Stable reference so findById's useCallback deps don't change every render.
    const rfqs = useMemo(() => query.data ?? [], [query.data]);

    const findById = useCallback(
        (id: string) => rfqs.find(r => r.id === id) ?? null,
        [rfqs],
    );

    return {
        rfqs,
        loading: query.isLoading,
        error: query.error ? query.error.message : null,
        refetch: query.refetch,
        findById,
    };
}
