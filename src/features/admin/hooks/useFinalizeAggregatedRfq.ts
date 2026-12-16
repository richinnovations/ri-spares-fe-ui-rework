/**
 * useFinalizeAggregatedRfq
 *
 * Mutation hook for finalizing the RFQ (selecting suppliers + setting prices).
 */

'use client';

import { useState } from 'react';
import { aggregatedRfqApi } from '../../../lib/api/aggregatedRfqApi';
import type { FinalizeAggregatedRfqBody } from '../types/admin.types';

interface UseFinalizeAggregatedRfqReturn {
    finalize: (body: FinalizeAggregatedRfqBody) => Promise<void>;
    finalizing: boolean;
    error: string | null;
}

export function useFinalizeAggregatedRfq(): UseFinalizeAggregatedRfqReturn {
    const [finalizing, setFinalizing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const finalize = async (body: FinalizeAggregatedRfqBody): Promise<void> => {
        setFinalizing(true);
        setError(null);
        try {
            await aggregatedRfqApi.finalizeAggregatedRfq(body);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown error';
            setError(message);
            throw err;
        } finally {
            setFinalizing(false);
        }
    };

    return { finalize, finalizing, error };
}
