import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import QuotesList from './QuotesList';
import cartReducer from '@/store/modules/cart/slice';
import checkoutReducer from '@/store/modules/checkout/checkoutSlice';
import { quoteService } from '@/features/quote/services/quoteService';
import { cartService } from '@/features/cart/services/cartService';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
    useRouter: () => ({ push: mockPush }),
}));

jest.mock('@/features/quote/services/quoteService', () => ({
    quoteService: { listQuotes: jest.fn() },
}));

jest.mock('@/features/cart/services/cartService', () => ({
    cartService: {
        getCart: jest.fn(),
        addItem: jest.fn(),
        updateItem: jest.fn(),
    },
}));

jest.mock('@mantine/notifications', () => ({
    notifications: { show: jest.fn() },
}));

const mockedListQuotes = quoteService.listQuotes as jest.Mock;
const mockedGetCart = cartService.getCart as jest.Mock;
const mockedAddItem = cartService.addItem as jest.Mock;
const mockedUpdateItem = cartService.updateItem as jest.Mock;

const IN_STOCK_QUOTE = {
    id: 'q1',
    quoteNumber: 'Q-001',
    status: 'GENERATED',
    scenario: 'IN_STOCK',
    createdAt: '2026-01-01T00:00:00Z',
    finalTotal: 100,
    currency: 'USD',
    lineItems: [
        {
            id: 'li-1',
            quantity: 2,
            effectiveFinalPrice: 25,
            catalogItem: { id: 'cat-1', partNumber: 'BP-1', partName: 'Brake Pad Set', listPrice: 25 },
            quotedPart: { partNumber: 'BP-1', partName: 'Brake Pad Set', brand: 'Bosch', imageUrl: null },
        },
        {
            id: 'li-2',
            quantity: 1,
            effectiveFinalPrice: 50,
            catalogItem: { id: 'cat-2', partNumber: 'RT-2', partName: 'Rotor', listPrice: 50 },
        },
    ],
};

const OOS_QUOTE = {
    id: 'q2',
    quoteNumber: 'Q-002',
    status: 'FINALIZED',
    scenario: 'OUT_OF_STOCK',
    createdAt: '2026-01-02T00:00:00Z',
    finalTotal: 75,
    currency: 'USD',
    lineItems: [
        {
            id: 'li-3',
            quantity: 3,
            effectiveFinalPrice: 25,
            quotedPart: { partNumber: 'X-9', partName: 'Filter', brand: 'Mann', imageUrl: null },
        },
    ],
};

const makeStore = () =>
    configureStore({ reducer: { cart: cartReducer, checkout: checkoutReducer } });

const renderQuotes = (store = makeStore()) => {
    render(
        <Provider store={store}>
            <MantineProvider>
                <QuotesList />
            </MantineProvider>
        </Provider>
    );
    return store;
};

describe('QuotesList', () => {
    beforeEach(() => {
        mockPush.mockClear();
        mockedListQuotes.mockReset();
        mockedGetCart.mockReset();
        mockedAddItem.mockReset();
        mockedUpdateItem.mockReset();
        mockedListQuotes.mockResolvedValue([IN_STOCK_QUOTE, OOS_QUOTE]);
        mockedGetCart.mockResolvedValue({ items: [] });
        mockedAddItem.mockResolvedValue({ items: [] });
        mockedUpdateItem.mockResolvedValue({ items: [] });
    });

    it('renders tab counts from the fetched quotes', async () => {
        renderQuotes();
        await screen.findByText('Q-001');

        const tabs = screen.getAllByRole('tab');
        expect(tabs).toHaveLength(3);
        expect(tabs[0]).toHaveTextContent('All');
        expect(tabs[0]).toHaveTextContent('2');
        expect(tabs[1]).toHaveTextContent('In Stock');
        expect(tabs[1]).toHaveTextContent('1');
        expect(tabs[2]).toHaveTextContent('Out of Stock');
        expect(tabs[2]).toHaveTextContent('1');
    });

    it('shows the details panel when a quote is selected', async () => {
        renderQuotes();
        await screen.findByText('Q-001');

        expect(screen.queryByText('Quote Information')).not.toBeInTheDocument();
        fireEvent.click(screen.getAllByRole('button', { name: 'View Details' })[0]);

        expect(screen.getByText('Quote Information')).toBeInTheDocument();
        expect(screen.getByText('Brake Pad Set')).toBeInTheDocument();
    });

    it('merges quote items into the backend cart on Go to Cart (update existing, add new) and navigates', async () => {
        mockedGetCart.mockResolvedValue({
            items: [{ id: 'line-9', catalogItemId: 'cat-1', quantity: 1 }],
        });

        renderQuotes();
        await screen.findByText('Q-001');

        // Expand the in-stock quote (first row) and trigger the cart merge.
        fireEvent.click(screen.getAllByRole('button', { name: 'View Details' })[0]);
        fireEvent.click(screen.getByRole('button', { name: /go to cart/i }));

        await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/cart'));

        // Existing catalog item (cat-1) is overridden with the quote quantity.
        expect(mockedUpdateItem).toHaveBeenCalledTimes(1);
        expect(mockedUpdateItem).toHaveBeenCalledWith('line-9', 2);

        // New catalog item (cat-2) is added with the legacy payload shape.
        expect(mockedAddItem).toHaveBeenCalledTimes(1);
        expect(mockedAddItem).toHaveBeenCalledWith({
            catalogItemId: 'cat-2',
            quantity: 1,
            title: 'Rotor',
            price: 50,
            image: undefined,
            brand: undefined,
            partNumber: 'RT-2',
        });
    });

    it('dispatches startQuoteCheckout and navigates on Buy Now', async () => {
        const store = renderQuotes();
        await screen.findByText('Q-002');

        // Expand the out-of-stock FINALIZED quote (second row).
        fireEvent.click(screen.getAllByRole('button', { name: 'View Details' })[1]);
        fireEvent.click(screen.getByRole('button', { name: /buy now/i }));

        const checkout = store.getState().checkout;
        expect(checkout.source).toBe('quote');
        expect(checkout.quoteId).toBe('q2');
        expect(checkout.quoteItems).toHaveLength(1);
        expect(checkout.quoteItems?.[0]).toMatchObject({
            id: 'li-3',
            title: 'Filter',
            price: 25,
            quantity: 3,
            partNumber: 'X-9',
        });
        expect(checkout.quoteTotal).toBe(75);
        expect(checkout.quoteCurrency).toBe('USD');
        expect(mockPush).toHaveBeenCalledWith('/checkout/delivery');
    });
});
