/**
 * Integration Tests for useKycQueue Hook
 */

import { renderHook, waitFor, act } from '@testing-library/react';
import { useKycQueue } from '../useKycQueue';
import { adminKycService } from '../../services/adminKycService';

jest.mock('../../services/adminKycService');
const mockedService = adminKycService as jest.Mocked<typeof adminKycService>;

describe('useKycQueue', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('should fetch KYC list on mount', async () => {
    const mockData = {
      items: [
        {
          id: 'kyc-1',
          supplierId: 'supplier-1',
          businessName: 'Test Business',
          email: 'test@example.com',
          status: 'PENDING_REVIEW' as const,
          submittedAt: '2026-04-11T10:00:00Z',
          documentCount: 5,
        },
      ],
      total: 1,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValueOnce(mockData);

    const { result } = renderHook(() => useKycQueue());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(mockedService.listKyc).toHaveBeenCalledWith({
      page: 1,
      limit: 10,
    });
  });

  it('should handle fetch errors', async () => {
    mockedService.listKyc.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
    expect(result.current.data).toBeNull();
  });

  it('should filter by status', async () => {
    const mockData = {
      items: [],
      total: 0,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValue(mockData);

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.actions.setStatus('APPROVED');
    });

    await waitFor(() => {
      expect(mockedService.listKyc).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        status: 'APPROVED',
      });
    });
  });

  it('should debounce search input', async () => {
    const mockData = {
      items: [],
      total: 0,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValue(mockData);

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Type search query
    act(() => {
      result.current.actions.setSearch('test');
    });

    // Should not call immediately
    expect(mockedService.listKyc).toHaveBeenCalledTimes(1);

    // Fast-forward 500ms (debounce delay)
    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(mockedService.listKyc).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'test',
      });
    });
  });

  it('should reset to page 1 when filters change', async () => {
    const mockData = {
      items: [],
      total: 0,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValue(mockData);

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Go to page 2
    act(() => {
      result.current.actions.setPage(2);
    });

    await waitFor(() => {
      expect(result.current.filters.page).toBe(2);
    });

    // Change status filter
    act(() => {
      result.current.actions.setStatus('APPROVED');
    });

    await waitFor(() => {
      expect(result.current.filters.page).toBe(1);
    });
  });

  it('should handle date range filter', async () => {
    const mockData = {
      items: [],
      total: 0,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValue(mockData);

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const startDate = new Date('2026-01-01');
    const endDate = new Date('2026-12-31');

    act(() => {
      result.current.actions.setDateRange([startDate, endDate]);
    });

    await waitFor(() => {
      expect(mockedService.listKyc).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        startDate: '2026-01-01',
        endDate: '2026-12-31',
      });
    });
  });

  it('should refetch data', async () => {
    const mockData = {
      items: [],
      total: 0,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValue(mockData);

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockedService.listKyc).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.actions.refetch();
    });

    await waitFor(() => {
      expect(mockedService.listKyc).toHaveBeenCalledTimes(2);
    });
  });

  it('should handle pagination', async () => {
    const mockData = {
      items: [],
      total: 50,
      page: 1,
      limit: 10,
    };

    mockedService.listKyc.mockResolvedValue(mockData);

    const { result } = renderHook(() => useKycQueue());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.actions.setPage(3);
    });

    await waitFor(() => {
      expect(mockedService.listKyc).toHaveBeenCalledWith({
        page: 3,
        limit: 10,
      });
    });
  });
});
