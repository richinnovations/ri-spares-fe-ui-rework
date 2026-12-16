import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import CartPage from './CartPage';
import authReducer, { authHydrated } from '@/store/modules/auth/slice';
import cartReducer from '@/store/modules/cart/slice';
import { cartService } from '../../services/cartService';
import { quoteService } from '@/features/quote/services/quoteService';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush }),
}));

jest.mock('../../services/cartService', () => ({
    cartService: {
        getCart: jest.fn(),
        updateItem: jest.fn(),
        removeItem: jest.fn(),
    },
}));

jest.mock('@/features/quote/services/quoteService', () => ({
    quoteService: { processQuote: jest.fn() },
}));

// CartItemRow renders PartThumb (react-query + imageService); resolve to a
// miss so rows deterministically show the icon fallback.
jest.mock('@/features/shared/services/imageService', () => ({
    imageService: {
        partCategoryImage: jest.fn().mockResolvedValue({ image_url: null, thumb_url: null, matched: null }),
        partImageByName: jest.fn().mockResolvedValue({ image_url: null, thumb_url: null, matched: null }),
    },
}));

const mockedGetCart = cartService.getCart as jest.Mock;
const mockedUpdateItem = cartService.updateItem as jest.Mock;
const mockedProcessQuote = quoteService.processQuote as jest.Mock;

const BACKEND_CART = {
    items: [
        {
            id: 'line-1',
            catalogItemId: 'cat-1',
            quantity: 2,
            unitPrice: 25,
            catalogItem: { part: { partName: 'Brake Pad Set', partNumber: 'BP-1', brand: 'Bosch' } },
        },
    ],
};

const makeStore = () => configureStore({ reducer: { auth: authReducer, cart: cartReducer } });

const renderCart = (authed = true, store = makeStore()) => {
    store.dispatch(authHydrated(authed ? { name: 'T', email: 't@t.co' } : null));
    render(
        <Provider store={store}>
            <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
                <MantineProvider>
                    <CartPage />
                </MantineProvider>
            </QueryClientProvider>
        </Provider>
    );
    return store;
};

describe('CartPage', () => {
    beforeEach(() => {
        mockPush.mockClear();
        mockedGetCart.mockReset();
        mockedUpdateItem.mockReset();
        mockedProcessQuote.mockReset();
        mockedGetCart.mockResolvedValue({ items: [] });
    });

    it('shows the locked state for guests and never fetches the cart', () => {
        renderCart(false);
        expect(screen.getByText('Shopping Cart Locked')).toBeInTheDocument();
        expect(mockedGetCart).not.toHaveBeenCalled();
    });

    it('fetches the backend cart on authed mount and renders mapped items', async () => {
        mockedGetCart.mockResolvedValue(BACKEND_CART);

        const store = renderCart(true);

        expect(await screen.findByText('Brake Pad Set')).toBeInTheDocument();
        expect(mockedGetCart).toHaveBeenCalledTimes(1);
        expect(store.getState().cart.items[0]).toMatchObject({
            id: 'line-1',
            title: 'Brake Pad Set',
            price: 25,
            quantity: 2,
        });
    });

    it('opens the stock-exceed modal on a capped update and accepting moves the item to OOS', async () => {
        mockedGetCart.mockResolvedValue(BACKEND_CART);
        mockedUpdateItem.mockRejectedValue({
            response: { data: { message: 'Only 2 unit(s) available.' } },
        });

        renderCart(true);
        await screen.findByText('Brake Pad Set');

        fireEvent.click(screen.getByRole('button', { name: /increase quantity/i }));

        expect(await screen.findByText('Available Quantity Exceeded')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /^accept$/i }));

        expect(await screen.findByText('Out of Stock')).toBeInTheDocument();
        // Totals exclude the now-OOS item: subtotal shows $0.00 and checkout disables.
        expect(screen.getByRole('button', { name: /^checkout$/i })).toBeDisabled();
    });

    it('navigates to checkout for in-stock carts', async () => {
        mockedGetCart.mockResolvedValue(BACKEND_CART);

        renderCart(true);
        await screen.findByText('Brake Pad Set');

        fireEvent.click(screen.getByRole('button', { name: /checkout \(1 item\)/i }));
        expect(mockPush).toHaveBeenCalledWith('/checkout/delivery');
    });

    it('requests a quote and shows the success modal', async () => {
        mockedGetCart.mockResolvedValue(BACKEND_CART);
        mockedProcessQuote.mockResolvedValue({});

        renderCart(true);
        await screen.findByText('Brake Pad Set');

        fireEvent.click(screen.getByRole('button', { name: /request for quote/i }));

        expect(await screen.findByText('Quote Requested!')).toBeInTheDocument();
        expect(mockedProcessQuote).toHaveBeenCalledTimes(1);
        const payload = mockedProcessQuote.mock.calls[0][0];
        expect(payload.items).toHaveLength(1);
        expect(payload.currency).toBe('USD');
    });

    it('shows the failure modal with retry when the quote fails', async () => {
        mockedGetCart.mockResolvedValue(BACKEND_CART);
        mockedProcessQuote.mockRejectedValue(new Error('Service unavailable'));

        renderCart(true);
        await screen.findByText('Brake Pad Set');

        fireEvent.click(screen.getByRole('button', { name: /request for quote/i }));

        expect(await screen.findByText('Quote Request Failed')).toBeInTheDocument();
        expect(screen.getByText('Service unavailable')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('renders the empty state when the cart has no items', async () => {
        renderCart(true);
        expect(await screen.findByText('Your cart is current empty.')).toBeInTheDocument();
    });
});
