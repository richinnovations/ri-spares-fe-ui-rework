// src/features/admin/hooks/useQuoteDetail.ts
//
// Manages quote detail page state and actions.
// Fetches full quote record on mount and provides mutation functions.

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { notifications } from '@mantine/notifications';
import { quotesApi, rfqApi } from '@/lib/api/quotesApi';
import type {
  QuoteRecord,
  SupplierResponse,
  CreateRfqBody,
  FinalizePricingBody,
} from '../types/admin.types';

export function useQuoteDetail(quoteId: string) {
  const router = useRouter();
  const [quote, setQuote] = useState<QuoteRecord | null>(null);
  const [supplierResponses, setSupplierResponses] = useState<SupplierResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [distributing, setDistributing] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [sending, setSending] = useState(false);

  const fetchQuote = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await quotesApi.getQuote(quoteId);
      setQuote(data);
    } catch (err) {
      console.error('Failed to fetch quote:', err);
      setError(err instanceof Error ? err.message : 'Failed to load quote');
    } finally {
      setLoading(false);
    }
  }, [quoteId]);

  const fetchSupplierResponses = useCallback(async () => {
    if (!quote) return;

    const shouldFetch =
      quote.status === 'SUPPLIER_RESPONDED' ||
      quote.status === 'ADMIN_REVIEWING' ||
      quote.status === 'FINALIZED';

    if (!shouldFetch) return;

    try {
      const responses = await quotesApi.getSupplierResponses(quoteId);
      setSupplierResponses(responses);
    } catch (err) {
      console.error('Failed to fetch supplier responses:', err);
      // Optional data — don't block the UI
    }
  }, [quoteId, quote]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  useEffect(() => {
    fetchSupplierResponses();
  }, [fetchSupplierResponses]);

  const distributeRfq = useCallback(
    async (body: CreateRfqBody) => {
      setDistributing(true);
      try {
        await rfqApi.createRfq(body);
        // RFQ create endpoint doesn't return the updated quote — refetch instead
        const refreshed = await quotesApi.getQuote(quoteId);
        setQuote(refreshed);
        notifications.show({
          title: 'RFQ Distributed',
          message: `RFQ sent to ${body.supplierIds.length} supplier(s)`,
          color: 'green',
        });
      } catch (err) {
        console.error('Failed to distribute RFQ:', err);
        notifications.show({
          title: 'Distribution Failed',
          message: err instanceof Error ? err.message : 'Failed to distribute RFQ',
          color: 'red',
        });
        throw err;
      } finally {
        setDistributing(false);
      }
    },
    [quoteId],
  );

  const finalizePricing = useCallback(
    async (body: FinalizePricingBody) => {
      setFinalizing(true);
      try {
        await rfqApi.finalizeRfq(body);   // ← renamed, takes the body directly
        const refreshed = await quotesApi.getQuote(quoteId);
        setQuote(refreshed);
        notifications.show({
          title: 'Pricing Finalized',
          message: 'Final quote sent to customer',
          color: 'green',
        });
      } catch (err) {
        console.error('Failed to finalize pricing:', err);
        notifications.show({
          title: 'Finalization Failed',
          message: err instanceof Error ? err.message : 'Failed to finalize pricing',
          color: 'red',
        });
        throw err;
      } finally {
        setFinalizing(false);
      }
    },
    [quoteId],
  );

  const sendToCustomer = useCallback(async () => {
    setSending(true);
    try {
      const updated = await quotesApi.sendToCustomer(quoteId);
      setQuote(updated);
      notifications.show({
        title: 'Quote Sent',
        message: 'Quote has been sent to customer successfully',
        color: 'green',
      });
      setTimeout(() => router.push('/admin/quotes'), 1500);
    } catch (err) {
      console.error('Failed to send quote to customer:', err);
      notifications.show({
        title: 'Send Failed',
        message: err instanceof Error ? err.message : 'Failed to send quote to customer',
        color: 'red',
      });
      throw err;
    } finally {
      setSending(false);
    }
  }, [quoteId, router]);

  return {
    quote,
    supplierResponses,
    loading,
    error,
    actions: {
      distributeRfq,
      finalizePricing,
      sendToCustomer,
      refetch: fetchQuote,
    },
    actionStates: {
      distributing,
      finalizing,
      sending,
    },
  };
}