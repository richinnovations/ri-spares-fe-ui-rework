/**
 * Quote Queue Hook
 * 
 * Manages quote queue state, filtering, pagination, and data fetching.
 * Handles debounced search to avoid excessive API calls.
 */

// 'use client';

// import { useState, useEffect, useCallback } from 'react';
// import { useDebouncedValue } from '@mantine/hooks';
// import { adminQuoteService, type QuoteListFilters } from '../services/adminQuoteService';
// import type { PaginatedQuotes, QuoteStatus, QuoteScenario } from '../types/admin.types';

// export function useQuoteQueue() {
//   const [data, setData] = useState<PaginatedQuotes | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   // Filters
//   const [status, setStatus] = useState<QuoteStatus | undefined>(undefined);
//   const [scenario, setScenario] = useState<QuoteScenario | undefined>(undefined);
//   const [search, setSearch] = useState('');
//   const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
//   const [page, setPage] = useState(1);
//   const limit = 20;

//   // Debounce search to avoid excessive API calls (500ms delay)
//   const [debouncedSearch] = useDebouncedValue(search, 500);

//   const fetchQuoteQueue = useCallback(async () => {
//     setLoading(true);
//     setError(null);

//     try {
//       const filters: QuoteListFilters = {
//         status,
//         scenario,
//         search: debouncedSearch || undefined,
//         page,
//         limit,
//         from: dateRange[0] ? dateRange[0].toISOString() : undefined,
//         to: dateRange[1] ? dateRange[1].toISOString() : undefined,
//       };

//       const result = await adminQuoteService.listQuotes(filters);
//       setData(result);
//     } catch (err: any) {
//       console.error('[useQuoteQueue] Failed to fetch quote queue:', err);
//       setError(err.message || 'Failed to load quotes');
//     } finally {
//       setLoading(false);
//     }
//   }, [status, scenario, debouncedSearch, page, dateRange]);

//   // Fetch data when filters change
//   useEffect(() => {
//     fetchQuoteQueue();
//   }, [fetchQuoteQueue]);

//   // Reset to page 1 when filters change (except page itself)
//   useEffect(() => {
//     setPage(1);
//   }, [status, scenario, debouncedSearch, dateRange]);

//   // Action handlers
//   const handleSetStatus = useCallback((newStatus: QuoteStatus | undefined) => {
//     setStatus(newStatus);
//   }, []);

//   const handleSetScenario = useCallback((newScenario: QuoteScenario | undefined) => {
//     setScenario(newScenario);
//   }, []);

//   const handleSetSearch = useCallback((newSearch: string) => {
//     setSearch(newSearch);
//   }, []);

//   const handleSetDateRange = useCallback((newRange: [Date | null | string, Date | null | string]) => {
//     setDateRange([
//       newRange[0] ? new Date(newRange[0]) : null,
//       newRange[1] ? new Date(newRange[1]) : null,
//     ]);
//   }, []);

//   const handleSetPage = useCallback((newPage: number) => {
//     setPage(newPage);
//   }, []);

//   const handleRefetch = useCallback(() => {
//     fetchQuoteQueue();
//   }, [fetchQuoteQueue]);

//   return {
//     data,
//     loading,
//     error,
//     filters: {
//       status,
//       scenario,
//       search,
//       dateRange,
//       page,
//       limit,
//     },
//     actions: {
//       setStatus: handleSetStatus,
//       setScenario: handleSetScenario,
//       setSearch: handleSetSearch,
//       setDateRange: handleSetDateRange,
//       setPage: handleSetPage,
//       refetch: handleRefetch,
//     },
//   };
// }




// src/features/admin/hooks/useQuoteQueue.ts
//
// State + data hook for the Quote Management page.
//
// Server-side filtering: only `status` (the active tab) is sent to the backend
// and triggers a refetch.
//
// Client-side filtering: search, scenario, dateRange, and pagination all
// operate on the in-memory list (no refetch needed when they change).

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AxiosError } from 'axios';
import { quotesApi, type RawAdminQuote } from '../../../lib/api/quotesApi';
import type {
  QuoteStatus,
  QuoteScenario,
  QuoteListItem,
  PaginatedQuotes,
} from '../types/admin.types';

// ── Types ────────────────────────────────────────────────────────────────────

type DateRange = [Date | null, Date | null];

export interface QuoteQueueFilters {
  status?: QuoteStatus;
  scenario?: QuoteScenario;
  search: string;
  dateRange: DateRange;
  page: number;
  limit: number;
}

export interface QuoteQueueActions {
  setStatus: (status: QuoteStatus | undefined) => void;
  setScenario: (scenario: QuoteScenario | undefined) => void;
  setSearch: (search: string) => void;
  setDateRange: (range: DateRange) => void;
  setPage: (page: number) => void;
  refetch: () => void;
}

export interface UseQuoteQueueResult {
  data: PaginatedQuotes | null;
  loading: boolean;
  error: string | null;
  filters: QuoteQueueFilters;
  actions: QuoteQueueActions;
}

const DEFAULT_LIMIT = 10;

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Transform raw Prisma quote into the list-item shape the UI expects.
 */
function toListItem(raw: RawAdminQuote): QuoteListItem {
  const outOfStockCount = raw.lineItems.filter(
    (li) => li.isAvailable === false,
  ).length;

  return {
    id: raw.id,
    quoteNumber: raw.quoteNumber,
    customerName: raw.user?.fullName ?? undefined,
    customerEmail: raw.user?.email ?? raw.emailSentTo,
    status: raw.status,
    scenario: raw.scenario,
    itemCount: raw.lineItems.length,
    outOfStockCount,
    grandTotal: raw.totalAmount ?? '0',
    currency: 'USD',
    createdAt: raw.createdAt,
    expiresAt: raw.expiresAt ?? undefined,
  };
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const serverMsg = (err.response?.data as { message?: string } | undefined)?.message;
    return serverMsg || err.message || 'Failed to load quotes';
  }
  if (err instanceof Error) return err.message;
  return 'Failed to load quotes';
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useQuoteQueue(): UseQuoteQueueResult {
  // Server-side filter
  const [status, setStatusState] = useState<QuoteStatus | undefined>(undefined);

  // Client-side filters
  const [scenario, setScenarioState] = useState<QuoteScenario | undefined>(undefined);
  const [search, setSearchState] = useState('');
  const [dateRange, setDateRangeState] = useState<DateRange>([null, null]);
  const [page, setPageState] = useState(1);
  const [limit] = useState(DEFAULT_LIMIT);

  // Raw server data for the current `status` tab
  const [rawQuotes, setRawQuotes] = useState<RawAdminQuote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  // ── Fetch on tab (status) change or manual refetch ─────────────────────────
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await quotesApi.listQuotes({ status });
        if (!cancelled) {
          setRawQuotes(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractErrorMessage(err));
          setRawQuotes([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [status, reloadToken]);

  // ── Client-side: transform + filter + paginate ─────────────────────────────
  const pagedData = useMemo<PaginatedQuotes>(() => {
    const all = rawQuotes.map(toListItem);

    // Search: quoteNumber, customerName, customerEmail
    const searchTerm = search.trim().toLowerCase();
    const searched = searchTerm
      ? all.filter((q) =>
        q.quoteNumber.toLowerCase().includes(searchTerm) ||
        (q.customerName ?? '').toLowerCase().includes(searchTerm) ||
        q.customerEmail.toLowerCase().includes(searchTerm),
      )
      : all;

    // Scenario
    const scenarioFiltered = scenario
      ? searched.filter((q) => q.scenario === scenario)
      : searched;

    // Date range (on createdAt)
    const [start, end] = dateRange;
    const dateFiltered = (start || end)
      ? scenarioFiltered.filter((q) => {
        const created = new Date(q.createdAt).getTime();
        if (start && created < start.getTime()) return false;
        if (end) {
          // include the full end day
          const endOfDay = new Date(end);
          endOfDay.setHours(23, 59, 59, 999);
          if (created > endOfDay.getTime()) return false;
        }
        return true;
      })
      : scenarioFiltered;

    const total = dateFiltered.length;
    const start_idx = (page - 1) * limit;
    const items = dateFiltered.slice(start_idx, start_idx + limit);

    return { items, total, page, limit };
  }, [rawQuotes, search, scenario, dateRange, page, limit]);

  // ── Actions (reset page on filter change) ──────────────────────────────────
  const setStatus = useCallback((next: QuoteStatus | undefined) => {
    setStatusState(next);
    setPageState(1);
  }, []);

  const setScenario = useCallback((next: QuoteScenario | undefined) => {
    setScenarioState(next);
    setPageState(1);
  }, []);

  const setSearch = useCallback((next: string) => {
    setSearchState(next);
    setPageState(1);
  }, []);

  const setDateRange = useCallback((next: DateRange) => {
    setDateRangeState(next);
    setPageState(1);
  }, []);

  const setPage = useCallback((next: number) => {
    setPageState(next);
  }, []);

  const refetch = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  return {
    data: pagedData,
    loading,
    error,
    filters: { status, scenario, search, dateRange, page, limit },
    actions: { setStatus, setScenario, setSearch, setDateRange, setPage, refetch },
  };
}