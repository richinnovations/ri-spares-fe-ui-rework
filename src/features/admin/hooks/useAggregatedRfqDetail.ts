/**
 * useAggregatedRfqDetail
 *
 * Fetches a single aggregated RFQ with all supplier responses + customer
 * allocations. Used on the post-distribution Product Detail page.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { aggregatedRfqApi } from '../../../lib/api/aggregatedRfqApi';
import type { AggregatedRfqDetail } from '../types/admin.types';

interface UseAggregatedRfqDetailReturn {
    data: AggregatedRfqDetail | null;
    loading: boolean;
    error: string | null;
    actions: {
        refetch: () => Promise<void>;
    };
}

export function useAggregatedRfqDetail(
    rfqId: string | null,
): UseAggregatedRfqDetailReturn {
    const [data, setData] = useState<AggregatedRfqDetail | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        if (!rfqId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const detail = await aggregatedRfqApi.getRfqWithResponses(rfqId);
            setData(detail);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, [rfqId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return {
        data,
        loading,
        error,
        actions: { refetch: fetchData },
    };
}
