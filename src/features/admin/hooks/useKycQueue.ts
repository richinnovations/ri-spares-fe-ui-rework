/**
 * KYC Queue Hook
 * 
 * Manages KYC queue state, filtering, pagination, and data fetching.
 * Handles debounced search to avoid excessive API calls.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { adminKycService, type KycListFilters } from '../services/adminKycService';
import type { PaginatedKyc, KycStatus } from '../types/admin.types';

export function useKycQueue() {
  const [data, setData] = useState<PaginatedKyc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [status, setStatus] = useState<KycStatus | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [page, setPage] = useState(1);
  const limit = 20;

  // Debounce search to avoid excessive API calls (500ms delay)
  const [debouncedSearch] = useDebouncedValue(search, 500);

  const fetchKycQueue = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const filters: KycListFilters = {
        status,
        search: debouncedSearch || undefined,
        page,
        limit,
        from: dateRange[0] ? dateRange[0].toISOString() : undefined,
        to: dateRange[1] ? dateRange[1].toISOString() : undefined,
      };

      const result = await adminKycService.listKyc(filters);
      setData(result);
    } catch (err: any) {
      console.error('[useKycQueue] Failed to fetch KYC queue:', err);
      setError(err.message || 'Failed to load KYC applications');
    } finally {
      setLoading(false);
    }
  }, [status, debouncedSearch, page, dateRange]);

  // Fetch data when filters change
  useEffect(() => {
    fetchKycQueue();
  }, [fetchKycQueue]);

  // Reset to page 1 when filters change (except page itself)
  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch, dateRange]);

  // Action handlers
  const handleSetStatus = useCallback((newStatus: KycStatus | undefined) => {
    setStatus(newStatus);
  }, []);

  const handleSetSearch = useCallback((newSearch: string) => {
    setSearch(newSearch);
  }, []);

  const handleSetDateRange = useCallback((newRange: [Date | null | string, Date | null | string]) => {
    setDateRange([
      newRange[0] ? new Date(newRange[0]) : null,
      newRange[1] ? new Date(newRange[1]) : null,
    ]);
  }, []);

  const handleSetPage = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handleRefetch = useCallback(() => {
    fetchKycQueue();
  }, [fetchKycQueue]);

  return {
    data,
    loading,
    error,
    filters: {
      status,
      search,
      dateRange,
      page,
      limit,
    },
    actions: {
      setStatus: handleSetStatus,
      setSearch: handleSetSearch,
      setDateRange: handleSetDateRange,
      setPage: handleSetPage,
      refetch: handleRefetch,
    },
  };
}
