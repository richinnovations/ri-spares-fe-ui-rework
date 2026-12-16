/**
 * useAllAggregatedRfqs
 *
 * Fetches every aggregated RFQ (any status) for the By Product table.
 * Server-driven — no localStorage. Works for any admin on any browser.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { aggregatedRfqApi } from '../../../lib/api/aggregatedRfqApi';
import type { AggregatedRfqSummary } from '../types/admin.types';

interface UseAllAggregatedRfqsReturn {
    data: AggregatedRfqSummary[];
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useAllAggregatedRfqs(): UseAllAggregatedRfqsReturn {
    const [data, setData] = useState<AggregatedRfqSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const rfqs = await aggregatedRfqApi.getAllAggregatedRfqs();
            setData(rfqs);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    return {
        data,
        loading,
        error,
        refetch: fetchAll,
    };
}