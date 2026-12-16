import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProductDetailPage from './ProductDetailPage';
import authReducer, { authHydrated } from '@/store/modules/auth/slice';
import cartReducer from '@/store/modules/cart/slice';
import { productService } from '../../services/productService';
import { cartService } from '@/features/cart/services/cartService';

jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));

jest.mock('../../services/productService', () => ({
    productService: {
        getProductById: jest.fn(),
        getRelatedParts: jest.fn(),
    },
}));

jest.mock('@/features/cart/services/cartService', () => ({
    cartService: { addItem: jest.fn() },
}));

jest.mock('@/features/search/hooks/useResolver', () => ({
    useResolveVehicle: jest.fn(() => ({ data: undefined, isFetching: false, isError: false })),
    useResolveByVin: jest.fn(() => ({ data: undefined, isFetching: false, isError: false })),
}));

const mockedGetProductById = productService.getProductById as jest.Mock;
const mockedGetRelatedParts = productService.getRelatedParts as jest.Mock;
const mockedAddItem = cartService.addItem as jest.Mock;

const PRODUCT = {
    id: 'p1',
    partNumber: '87139-0D010',
    partName: 'Cabin Air Filter',
    title: 'Cabin Air Filter for Toyota Innova Hycross',
    brand: 'Toyota Genuine Parts',
    image: '/img/main.png',
    price: 42.5,
    category: 'Filters',
    availabilityStatus: 'IN_STOCK',
    quantityAvailable: 5,
    catalogItemId: 'cat-1',
    raw: {
        partType: 'OEM',
        specifications: { material: 'HNBR' },
        compatibility: [{ manufacturerName: 'Toyota', modelName: 'Innova Hycross' }],
        aftermarket: [],
        interchanges: [],
        subImages: [],
    },
};

const renderPage = (authed = true) => {
    const store = configureStore({
        reducer: { auth: authReducer, cart: cartReducer },
    });
    if (authed) store.dispatch(authHydrated({ name: 'Test', email: 't@t.co' }));

    const client = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: 60_000 } },
    });

    render(
        <Provider store={store}>
            <QueryClientProvider client={client}>
                <MantineProvider>
                    <ProductDetailPage id="87139-0D010" />
                </MantineProvider>
            </QueryClientProvider>
        </Provider>
    );
    return store;
};

describe('ProductDetailPage', () => {
    beforeEach(() => {
        sessionStorage.clear();
        mockedGetProductById.mockReset();
        mockedGetRelatedParts.mockReset();
        mockedAddItem.mockReset();
        mockedGetRelatedParts.mockResolvedValue([]);
    });

    it('shows the loader, then all page sections on the happy path', async () => {
        mockedGetProductById.mockResolvedValue(PRODUCT);

        renderPage();
        expect(screen.getByRole('status', { name: 'Loading product' })).toBeInTheDocument();

        expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
            'Cabin Air Filter for Toyota Innova Hycross'
        );
        expect(screen.getByText('Check if this fits my vehicle')).toBeInTheDocument();
        expect(screen.getByText('Compatible Vehicles')).toBeInTheDocument();
        expect(screen.getByText('OEM Technical Specifications')).toBeInTheDocument();
        expect(screen.getByText('$42.50')).toBeInTheDocument();
    });

    it('shows the error state when the product cannot be found', async () => {
        mockedGetProductById.mockResolvedValue(null);

        renderPage();
        expect(await screen.findByText('Product not found')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /back to results/i })).toBeInTheDocument();
    });

    it('adds the product to the cart via addToCartSmart and shows the toast', async () => {
        mockedGetProductById.mockResolvedValue(PRODUCT);
        mockedAddItem.mockResolvedValue({});

        const store = renderPage(true);
        await screen.findByRole('heading', { level: 1 });

        fireEvent.click(screen.getByRole('button', { name: /add to cart/i }));

        await waitFor(() => expect(mockedAddItem).toHaveBeenCalled());
        await waitFor(() => expect(store.getState().cart.items).toHaveLength(1));
        expect(store.getState().cart.items[0].partNumber).toBe('87139-0D010');
        expect(await screen.findByRole('status')).toHaveTextContent(/Cabin Air Filter/);
    });
});
