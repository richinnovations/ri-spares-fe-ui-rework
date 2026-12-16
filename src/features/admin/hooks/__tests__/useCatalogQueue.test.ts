/**
 * Integration Tests for useCatalogQueue Hook
 * 
 * Tests hook behavior with mocked service calls.
 */

import { renderHook, waitFor, act } from '@testing-library/react';
import { useCatalogQueue } from '../useCatalogQueue';
import { adminCatalogService } from '../../services/adminCatalogService';
import type { PaginatedCatalog } from '../../types/admin.types';

// Mock the service
jest.mock('../../services/adminCatalogService');
const mockedService = adminCatalogService as jest.Mocked<typeof adminCatalogService>;

// Mock Mantine notifications
jest.mock('@mantine/notifications', () => ({
  notifications: {
    show: jest.fn(),
  },
}));

describe('useCatalogQueue', () => {
  const mockCatalog: PaginatedCatalog = {
    items: [
      {
        id: '1',
        partNumber: 'PART-001',
        partName: 'Test Part 1',
        supplierSku: 'SKU-001',
        listPrice: '100.00',
        currency: 'USD',
        isActive: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '2',
        partNumber: 'PART-002',
        partName: 'Test Part 2',
        supplierSku: 'SKU-002',
        listPrice: '200.00',
        currency: 'USD',
        isActive: false,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
    ],
    pagination: {
      page: 1,
      limit: 20,
      total: 2,
      totalPages: 1,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedService.listCatalog.mockResolvedValue(mockCatalog);
  });

  describe('initialization', () => {
    it('should initialize with default values', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      expect(result.current.loading).toBe(true);
      expect(result.current.search).toBe('');
      expect(result.current.isActive).toBeNull();
      expect(result.current.page).toBe(1);
      expect(result.current.limit).toBe(20);

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });

    it('should initialize with custom options', async () => {
      const { result } = renderHook(() =>
        useCatalogQueue({ initialPage: 2, initialLimit: 50 })
      );

      expect(result.current.page).toBe(2);
      expect(result.current.limit).toBe(50);

      await waitFor(() => {
        expect(mockedService.listCatalog).toHaveBeenCalledWith(2, 50);
      });
    });
  });

  describe('data fetching', () => {
    it('should fetch catalog on mount', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(mockedService.listCatalog).toHaveBeenCalledWith(1, 20);
      expect(result.current.items).toHaveLength(2);
      expect(result.current.catalog).toEqual(mockCatalog);
    });

    it('should handle fetch errors', async () => {
      const error = new Error('Network error');
      mockedService.listCatalog.mockRejectedValueOnce(error);

      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBe('Failed to load catalog');
      expect(result.current.items).toHaveLength(0);
    });

    it('should handle API error responses', async () => {
      mockedService.listCatalog.mockRejectedValueOnce({
        response: { data: { message: 'Unauthorized' } },
      });

      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.error).toBe('Unauthorized');
      });
    });
  });

  describe('search filtering', () => {
    it('should filter by part number', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleSearchChange('PART-001');
      });

      // Wait for debounce (500ms)
      await waitFor(
        () => {
          expect(result.current.items).toHaveLength(1);
          expect(result.current.items[0].partNumber).toBe('PART-001');
        },
        { timeout: 1000 }
      );
    });

    it('should filter by part name', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleSearchChange('Test Part 2');
      });

      await waitFor(
        () => {
          expect(result.current.items).toHaveLength(1);
          expect(result.current.items[0].partName).toBe('Test Part 2');
        },
        { timeout: 1000 }
      );
    });

    it('should filter by supplier SKU', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleSearchChange('SKU-002');
      });

      await waitFor(
        () => {
          expect(result.current.items).toHaveLength(1);
          expect(result.current.items[0].supplierSku).toBe('SKU-002');
        },
        { timeout: 1000 }
      );
    });

    it('should be case-insensitive', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleSearchChange('part-001');
      });

      await waitFor(
        () => {
          expect(result.current.items).toHaveLength(1);
        },
        { timeout: 1000 }
      );
    });

    it('should debounce search input', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Clear initial call
      mockedService.listCatalog.mockClear();

      // Rapid changes
      act(() => {
        result.current.handleSearchChange('P');
      });
      act(() => {
        result.current.handleSearchChange('PA');
      });
      act(() => {
        result.current.handleSearchChange('PAR');
      });

      // Should not trigger fetch immediately
      expect(mockedService.listCatalog).not.toHaveBeenCalled();

      // Wait for debounce
      await waitFor(
        () => {
          expect(mockedService.listCatalog).toHaveBeenCalledTimes(1);
        },
        { timeout: 1000 }
      );
    });
  });

  describe('active status filtering', () => {
    it('should filter active items', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleActiveFilterChange(true);
      });

      await waitFor(() => {
        expect(result.current.items).toHaveLength(1);
        expect(result.current.items[0].isActive).toBe(true);
      });
    });

    it('should filter inactive items', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleActiveFilterChange(false);
      });

      await waitFor(() => {
        expect(result.current.items).toHaveLength(1);
        expect(result.current.items[0].isActive).toBe(false);
      });
    });

    it('should show all items when filter is null', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleActiveFilterChange(true);
      });

      await waitFor(() => {
        expect(result.current.items).toHaveLength(1);
      });

      act(() => {
        result.current.handleActiveFilterChange(null);
      });

      await waitFor(() => {
        expect(result.current.items).toHaveLength(2);
      });
    });
  });

  describe('pagination', () => {
    it('should handle page changes', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      mockedService.listCatalog.mockClear();

      act(() => {
        result.current.handlePageChange(2);
      });

      await waitFor(() => {
        expect(mockedService.listCatalog).toHaveBeenCalledWith(2, 20);
      });
    });

    it('should handle limit changes and reset page', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Change to page 2
      act(() => {
        result.current.handlePageChange(2);
      });

      await waitFor(() => {
        expect(result.current.page).toBe(2);
      });

      mockedService.listCatalog.mockClear();

      // Change limit - should reset to page 1
      act(() => {
        result.current.handleLimitChange(50);
      });

      await waitFor(() => {
        expect(result.current.page).toBe(1);
        expect(result.current.limit).toBe(50);
        expect(mockedService.listCatalog).toHaveBeenCalledWith(1, 50);
      });
    });

    it('should reset to page 1 when search changes', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Go to page 2
      act(() => {
        result.current.handlePageChange(2);
      });

      await waitFor(() => {
        expect(result.current.page).toBe(2);
      });

      // Change search - should reset to page 1
      act(() => {
        result.current.handleSearchChange('test');
      });

      await waitFor(() => {
        expect(result.current.page).toBe(1);
      });
    });

    it('should reset to page 1 when active filter changes', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Go to page 2
      act(() => {
        result.current.handlePageChange(2);
      });

      await waitFor(() => {
        expect(result.current.page).toBe(2);
      });

      // Change filter - should reset to page 1
      act(() => {
        result.current.handleActiveFilterChange(true);
      });

      await waitFor(() => {
        expect(result.current.page).toBe(1);
      });
    });
  });

  describe('utility functions', () => {
    it('should refetch data', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      mockedService.listCatalog.mockClear();

      act(() => {
        result.current.refetch();
      });

      await waitFor(() => {
        expect(mockedService.listCatalog).toHaveBeenCalled();
      });
    });

    it('should clear all filters', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Set filters
      act(() => {
        result.current.handleSearchChange('test');
        result.current.handleActiveFilterChange(true);
        result.current.handlePageChange(2);
      });

      await waitFor(() => {
        expect(result.current.search).toBe('test');
      });

      // Clear filters
      act(() => {
        result.current.clearFilters();
      });

      expect(result.current.search).toBe('');
      expect(result.current.isActive).toBeNull();
      expect(result.current.page).toBe(1);
    });
  });

  describe('combined filters', () => {
    it('should apply search and active filter together', async () => {
      const { result } = renderHook(() => useCatalogQueue());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      act(() => {
        result.current.handleSearchChange('PART');
        result.current.handleActiveFilterChange(true);
      });

      await waitFor(
        () => {
          expect(result.current.items).toHaveLength(1);
          expect(result.current.items[0].partNumber).toBe('PART-001');
          expect(result.current.items[0].isActive).toBe(true);
        },
        { timeout: 1000 }
      );
    });
  });
});
