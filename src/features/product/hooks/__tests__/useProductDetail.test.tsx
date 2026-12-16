import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useProductDetail } from '../useProductDetail';
import { productService } from '../../services/productService';

jest.mock('../../services/productService', () => ({
    productService: {
        getProductById: jest.fn(),
        getRelatedParts: jest.fn(),
    },
}));

const mockedGetProductById = productService.getProductById as jest.Mock;

const wrapper = ({ children }: { children: React.ReactNode }) => {
    const client = new QueryClient({
        defaultOptions: {
            queries: { retry: false, staleTime: 60_000, refetchOnWindowFocus: false },
        },
    });
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

const PRODUCT = {
    id: 'p1',
    partNumber: '87139-0D010',
    title: 'Cabin Air Filter',
    raw: { compatibility: [], aftermarket: [], interchanges: [], subImages: [] },
};

describe('useProductDetail', () => {
    beforeEach(() => {
        sessionStorage.clear();
        mockedGetProductById.mockReset();
    });

    it('uses the sessionStorage handoff without fetching', async () => {
        const id = encodeURIComponent('87139-0D010');
        sessionStorage.setItem(`plq_product_${id}`, JSON.stringify(PRODUCT));

        const { result } = renderHook(() => useProductDetail(id), { wrapper });

        await waitFor(() => expect(result.current.product).not.toBeNull());
        expect(result.current.product?.partNumber).toBe('87139-0D010');
        expect(result.current.normalized?.partNo).toBe('87139-0D010');
        expect(mockedGetProductById).not.toHaveBeenCalled();
    });

    it('falls back to the service when no handoff exists', async () => {
        mockedGetProductById.mockResolvedValue(PRODUCT);

        const { result } = renderHook(() => useProductDetail('some-id'), { wrapper });

        await waitFor(() => expect(result.current.product).not.toBeNull());
        expect(mockedGetProductById).toHaveBeenCalledWith('some-id', expect.any(AbortSignal));
    });

    it('surfaces a null product when the lookup finds nothing', async () => {
        mockedGetProductById.mockResolvedValue(null);

        const { result } = renderHook(() => useProductDetail('unknown'), { wrapper });

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.product).toBeNull();
        expect(result.current.normalized).toBeNull();
    });
});
