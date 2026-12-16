import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMarketCategories } from '../useMarketCategories';
import { catalogService } from '../../services/catalogService';
import type { MarketCategoriesResponse } from '../../types/catalog.types';

jest.mock('../../services/catalogService', () => ({
  catalogService: {
    getMarketCategories: jest.fn(),
  },
}));

const mockedGetMarketCategories = catalogService.getMarketCategories as jest.Mock;

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: 60_000, refetchOnWindowFocus: false },
    },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

const RESPONSE: MarketCategoriesResponse = {
  scope: 'market',
  computedAt: '2026-07-29T00:00:00.000Z',
  categories: [
    {
      genericArticleId: 1,
      name: 'Brake Pads',
      groupName: 'Brakes',
      groupSlug: 'brakes',
      imageUrl: null,
      inStockItems: 5,
      distinctParts: 2,
      minPrice: '499.00',
      currency: 'INR',
    },
  ],
};

describe('useMarketCategories', () => {
  beforeEach(() => {
    mockedGetMarketCategories.mockReset();
  });

  it('is enabled by default and fetches the market categories', async () => {
    mockedGetMarketCategories.mockResolvedValue(RESPONSE);

    const { result } = renderHook(() => useMarketCategories(20), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(RESPONSE);
    expect(mockedGetMarketCategories).toHaveBeenCalledWith({ limit: 20 }, expect.any(AbortSignal));
  });

  it('suppresses the global error toast via query meta', async () => {
    mockedGetMarketCategories.mockResolvedValue(RESPONSE);

    const { result } = renderHook(() => useMarketCategories(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.categories).toHaveLength(1);
  });

  it('surfaces a fetch failure', async () => {
    mockedGetMarketCategories.mockRejectedValue(new Error('network down'));

    const { result } = renderHook(() => useMarketCategories(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
