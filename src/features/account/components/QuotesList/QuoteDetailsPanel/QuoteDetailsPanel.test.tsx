import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import QuoteDetailsPanel from './QuoteDetailsPanel';
import type { QuoteItem } from '@/features/quote/types/quote.types';

const QUOTE: QuoteItem = {
    id: 'q2',
    quoteNumber: 'Q-002',
    status: 'FINALIZED',
    scenario: 'OUT_OF_STOCK',
    createdAt: '2026-01-02T00:00:00Z',
    finalTotal: 75,
    currency: 'USD',
    adminNotes: 'Ships in two batches.',
    lineItems: [
        {
            id: 'li-3',
            quantity: 3,
            effectiveFinalPrice: 25,
            effectiveSupplier: { id: 's1', businessName: 'Acme Parts' },
            quotedPart: { partNumber: 'X-9', partName: 'Filter', brand: 'Mann', imageUrl: null },
        },
    ],
};

const renderPanel = (overrides: Partial<React.ComponentProps<typeof QuoteDetailsPanel>> = {}) => {
    const props = {
        quote: QUOTE,
        inStock: false,
        canBuyNow: true,
        isCarting: false,
        disableCart: false,
        onBuyNow: jest.fn(),
        onGoToCart: jest.fn(),
        ...overrides,
    };
    render(
        <MantineProvider>
            <QuoteDetailsPanel {...props} />
        </MantineProvider>
    );
    return props;
};

describe('QuoteDetailsPanel', () => {
    it('renders quote information, line items, final pricing and summary', () => {
        renderPanel();

        expect(screen.getByText('Quote Information')).toBeInTheDocument();
        expect(screen.getByText('Filter')).toBeInTheDocument();
        expect(screen.getByText('Final Pricing')).toBeInTheDocument();
        expect(screen.getByText('Selected Supplier')).toBeInTheDocument();
        // Supplier shows in both the line-item row and the Final Pricing field.
        expect(screen.getAllByText('Acme Parts')).toHaveLength(2);
        expect(screen.getByText('Grand Total')).toBeInTheDocument();
        expect(screen.getByText('Note from PartLogiQ')).toBeInTheDocument();
        expect(screen.getByText('Ships in two batches.')).toBeInTheDocument();
    });

    it('fires onBuyNow when Buy Now is clicked', () => {
        const props = renderPanel();
        fireEvent.click(screen.getByRole('button', { name: /buy now/i }));
        expect(props.onBuyNow).toHaveBeenCalledTimes(1);
    });

    it('shows the in-stock alert with the Go to Cart action when inStock', () => {
        const props = renderPanel({ inStock: true, canBuyNow: false });
        expect(screen.getByText('These items are in stock')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /go to cart/i }));
        expect(props.onGoToCart).toHaveBeenCalledTimes(1);
    });
});
