'use client';

import { useEffect, useState, useCallback } from 'react';
import { rfqApi } from '@/lib/api/quotesApi';
import type { RfqComparison } from '@/features/admin/types/admin.types';

export function useRfqComparison(quoteId: string, enabled: boolean) {
    const [comparison, setComparison] = useState<RfqComparison | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetch = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await rfqApi.getComparisonForQuote(quoteId);
            setComparison(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load comparison');
        } finally {
            setLoading(false);
        }
    }, [quoteId]);

    useEffect(() => {
        if (enabled) fetch();
    }, [enabled, fetch]);

    return { comparison, loading, error, refetch: fetch };
}