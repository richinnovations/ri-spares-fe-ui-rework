/**
 * useCatalogQueue Hook
 *
 * Manages catalog queue state, filtering, search, and pagination.
 */

import { useState, useEffect, useCallback } from "react";
import { useDebouncedValue } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { adminCatalogService } from "../services/adminCatalogService";
import type { PaginatedCatalog } from "../types/admin.types";

interface UseCatalogQueueOptions {
  initialPage?: number;
  initialLimit?: number;
}

export function useCatalogQueue(options: UseCatalogQueueOptions = {}) {
  const { initialPage = 1, initialLimit = 20 } = options;

  // State
  const [catalog, setCatalog] = useState<PaginatedCatalog | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  // Debounced search
  const [debouncedSearch] = useDebouncedValue(search, 500);

  // Fetch catalog
  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // const data = await adminCatalogService.listCatalog(page, limit);
      const data = await adminCatalogService.list(page, limit);
      // Apply client-side filters (search and isActive)
      let filteredItems = data.items;

      // Filter by search
      // if (debouncedSearch) {
      //   const searchLower = debouncedSearch.toLowerCase();
      //   filteredItems = filteredItems.filter((item: { partNumber: string; partName: string; supplierSku: string; }) =>
      //     item.partNumber?.toLowerCase().includes(searchLower) ||
      //     item.partName?.toLowerCase().includes(searchLower) ||
      //     item.supplierSku?.toLowerCase().includes(searchLower)
      //   );
      // }

      if (debouncedSearch) {
        const searchLower = debouncedSearch.toLowerCase();
        filteredItems = filteredItems.filter(
          (item) =>
            item.partNumber?.toLowerCase().includes(searchLower) ||
            item.partName?.toLowerCase().includes(searchLower) ||
            item.supplierSku?.toLowerCase().includes(searchLower),
        );
      }
      // Filter by active status
      if (isActive !== null) {
        filteredItems = filteredItems.filter(
          (item) => item.isActive === isActive,
        );
      }
//bypassed the pagination from the server and applied client-side filtering, so we need to update the pagination info accordingly
      // setCatalog({
      //   ...data,
      //   items: filteredItems,
      // });
    } catch (err: unknown) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message || "Failed to load catalog";
      setError(errorMessage);
      notifications.show({
        title: "Error",
        message: errorMessage,
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, isActive]);

  // Auto-fetch on mount and when dependencies change
  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Reset to page 1 when filters change
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [debouncedSearch, isActive]);

  // Handlers
  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handleActiveFilterChange = (value: boolean | null) => {
    setIsActive(value);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page when limit changes
  };

  const refetch = () => {
    fetchCatalog();
  };

  const clearFilters = () => {
    setSearch("");
    setIsActive(null);
    setPage(1);
  };

  return {
    // Data
    catalog,
    items: catalog?.items || [],
    pagination: catalog?.pagination,

    // State
    loading,
    error,

    // Filters
    search,
    isActive,
    page,
    limit,

    // Handlers
    handleSearchChange,
    handleActiveFilterChange,
    handlePageChange,
    handleLimitChange,
    refetch,
    clearFilters,
  };
}
