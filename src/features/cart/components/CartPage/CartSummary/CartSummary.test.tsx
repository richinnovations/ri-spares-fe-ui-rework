import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { CartSummary } from './CartSummary';

const renderSummary = (overrides: Partial<Parameters<typeof CartSummary>[0]> = {}) => {
    const onCheckout = jest.fn();
    const onRequestQuote = jest.fn();
    render(
        <MantineProvider>
            <CartSummary
                subtotal={50}
                deliveryFee={20}
                total={70}
                inStockCount={2}
                totalCount={2}
                allOutOfStock={false}
                quoteLoading={false}
                onCheckout={onCheckout}
                onRequestQuote={onRequestQuote}
                {...overrides}
            />
        </MantineProvider>
    );
    return { onCheckout, onRequestQuote };
};

describe('CartSummary', () => {
    it('renders totals including the fixed delivery fee', () => {
        renderSummary();
        expect(screen.getByText('$50.00')).toBeInTheDocument();
        expect(screen.getByText('$20.00')).toBeInTheDocument();
        expect(screen.getByText('$70.00')).toBeInTheDocument();
    });

    it('enables checkout with in-stock items and fires callbacks', () => {
        const { onCheckout, onRequestQuote } = renderSummary();
        const checkout = screen.getByRole('button', { name: /checkout \(2 items\)/i });
        fireEvent.click(checkout);
        expect(onCheckout).toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: /request for quote/i }));
        expect(onRequestQuote).toHaveBeenCalled();
    });

    it('disables checkout and warns when everything is out of stock', () => {
        renderSummary({ inStockCount: 0, allOutOfStock: true, subtotal: 0, total: 0, deliveryFee: 0 });
        expect(screen.getByRole('button', { name: /^checkout$/i })).toBeDisabled();
        expect(screen.getByText(/all items in your cart are out of stock/i)).toBeInTheDocument();
    });
});
