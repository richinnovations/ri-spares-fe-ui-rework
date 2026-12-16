/**
 * useQuoteRfqResponses
 *
 * Fetches the most recent RFQ for a given quote, including all supplier
 * responses. Maps to GET /rfq/by-quote/:quoteId/responses.
 *
 * Returns null data when no RFQ exists yet for the quote (quote is in
 * PENDING_RFQ state). The QuoteDetail component should hide the
 * Supplier Responses section in that case.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import mainApi from '../../../lib/api/mainApi';

// Use the same RFQ-with-responses shape that GET /rfq/:rfqId/responses returns.
// Defining it inline here (rather than importing) so this hook is self-contained
// and doesn't depend on a particular admin.types declaration.
export interface PerQuoteRfqLineResponse {
    id: string;
    supplierId: string;
    unitPrice: string | null;
    leadTimeDays: number | null;
    isAvailable: boolean;
    notes: string | null;
    respondedAt: string;
    supplier: {
        id: string;
        businessName: string | null;
        rating: string | number | null;
    };
}

export interface PerQuoteRfqLineItem {
    id: string;
    partNumber: string | null;
    partName: string | null;
    quantity: number;
    notes: string | null;
    selectedSupplierId: string | null;
    adminFinalPrice: string | null;
    responses: PerQuoteRfqLineResponse[];
}

export interface PerQuoteRfqDetail {
    id: string;
    rfqNumber: string;
    status: string;
    createdAt: string;
    sentAt: string | null;
    deadline: string | null;
    notes: string | null;
    lineItems: PerQuoteRfqLineItem[];
}

interface ApiEnvelope<T> {
    success: boolean;
    message?: string;
    data: T | null;
}

interface UseQuoteRfqResponsesReturn {
    rfq: PerQuoteRfqDetail | null;
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export function useQuoteRfqResponses(
    quoteId: string | null,
): UseQuoteRfqResponsesReturn {
    const [rfq, setRfq] = useState<PerQuoteRfqDetail | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchRfq = useCallback(async () => {
        if (!quoteId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await mainApi.get<ApiEnvelope<PerQuoteRfqDetail>>(
                `/rfq/by-quote/${quoteId}/responses`,
            );
            if (res.data.success && res.data.data) {
                setRfq(res.data.data);
            } else {
                setRfq(null);
            }
        } catch (err) {
            // 404 is expected for quotes that haven't been put into an RFQ yet
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setRfq(null);
            } else {
                const message =
                    axios.isAxiosError(err) && err.response?.data?.message
                        ? (err.response.data as { message: string }).message
                        : err instanceof Error
                            ? err.message
                            : 'Unknown error';
                setError(message);
            }
        } finally {
            setLoading(false);
        }
    }, [quoteId]);

    useEffect(() => {
        fetchRfq();
    }, [fetchRfq]);

    return { rfq, loading, error, refetch: fetchRfq };
}