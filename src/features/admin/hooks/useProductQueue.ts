/**
 * useProductQueue
 *
 * Mirrors the `useQuoteQueue` pattern but for the product-aggregation view.
 * Wraps `aggregatedRfqApi.getAggregatableLines()` and applies search + date
 * filtering + pagination client-side.
 */

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { aggregatedRfqApi } from '../../../lib/api/aggregatedRfqApi';
import type { AggregatableGroup } from '../types/admin.types';

interface ProductQueueFilters {
    search: string;
    page: number;
    limit: number;
    dateRange: [Date | null, Date | null];
}

interface PaginatedProducts {
    items: AggregatableGroup[];
    total: number;
}

interface UseProductQueueReturn {
    data: PaginatedProducts | null;
    loading: boolean;
    error: string | null;
    filters: ProductQueueFilters;
    actions: {
        setSearch: (s: string) => void;
        setDateRange: (r: [Date | null, Date | null]) => void;
        setPage: (p: number) => void;
        refetch: () => Promise<void>;
    };
}

export function useProductQueue(): UseProductQueueReturn {
    const [allRows, setAllRows] = useState<AggregatableGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
        null,
        null,
    ]);
    const [page, setPage] = useState(1);
    const limit = 10;

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const rows = await aggregatedRfqApi.getAggregatableLines();
            setAllRows(rows);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Reset to first page whenever filters change
    useEffect(() => {
        setPage(1);
    }, [search, dateRange]);

    const filteredRows = useMemo(() => {
        let rows = allRows;

        if (search.trim()) {
            const q = search.trim().toLowerCase();
            rows = rows.filter(
                (r) =>
                    (r.partNumber ?? '').toLowerCase().includes(q) ||
                    (r.partName ?? '').toLowerCase().includes(q) ||
                    r.contributors.some(
                        (c) =>
                            (c.customerName ?? '').toLowerCase().includes(q) ||
                            c.customerEmail.toLowerCase().includes(q) ||
                            c.quoteNumber.toLowerCase().includes(q),
                    ),
            );
        }

        if (dateRange[0] || dateRange[1]) {
            const [from, to] = dateRange;
            rows = rows.filter((r) => {
                const latest = r.contributors.length
                    ? Math.max(
                          ...r.contributors.map((c) =>
                              new Date(c.requestedAt).getTime(),
                          ),
                      )
                    : 0;
                if (from && latest < from.getTime()) return false;
                if (to && latest > to.getTime() + 24 * 60 * 60 * 1000) return false;
                return true;
            });
        }

        return rows;
    }, [allRows, search, dateRange]);

    const paginated = useMemo(() => {
        const start = (page - 1) * limit;
        return {
            items: filteredRows.slice(start, start + limit),
            total: filteredRows.length,
        };
    }, [filteredRows, page]);

    return {
        data: paginated,
        loading,
        error,
        filters: { search, page, limit, dateRange },
        actions: {
            setSearch,
            setDateRange,
            setPage,
            refetch: fetchData,
        },
    };
}