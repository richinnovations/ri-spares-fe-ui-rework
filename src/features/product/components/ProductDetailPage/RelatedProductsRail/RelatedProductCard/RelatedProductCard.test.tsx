import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { RelatedProductCard } from './RelatedProductCard';
import type { ListingCard } from '@/features/search/types/listing.types';

const card = (overrides: Partial<ListingCard> = {}): ListingCard =>
    ({
        id: 'c1',
        partNumber: '27113-1EA0A',
        title: 'Cabin AC Air Filter',
        brand: 'Nissan Genuine Parts',
        conditionLabel: 'Aftermarket',
        matchPercent: 87,
        priceDisplay: '$33.00',
        inStock: true,
        ...overrides,
    }) as ListingCard;

const renderCard = (c: ListingCard, onOpen = jest.fn(), onAddToCart = jest.fn()) => {
    render(
        <MantineProvider>
            <RelatedProductCard card={c} onOpen={onOpen} onAddToCart={onAddToCart} />
        </MantineProvider>
    );
    return { onOpen, onAddToCart };
};

describe('RelatedProductCard', () => {
    it('renders match tag only when matchPercent is present', () => {
        renderCard(card());
        expect(screen.getByText('87% Match')).toBeInTheDocument();
    });

    it('omits the match tag when matchPercent is null', () => {
        renderCard(card({ matchPercent: null }));
        expect(screen.queryByText(/% Match/)).not.toBeInTheDocument();
    });

    it('shows brand, part number and price', () => {
        renderCard(card());
        expect(screen.getByText('Nissan Genuine Parts')).toBeInTheDocument();
        expect(screen.getByText('27113-1EA0A')).toBeInTheDocument();
        expect(screen.getByText('$33.00')).toBeInTheDocument();
    });

    it('falls back to price-on-request and quote CTA when out of stock', () => {
        renderCard(card({ inStock: false, priceDisplay: null }));
        expect(screen.getByText('Price on request')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /request quote/i })).toBeInTheDocument();
    });

    it('fires onOpen from the title and onAddToCart from the CTA', () => {
        const c = card();
        const { onOpen, onAddToCart } = renderCard(c);
        fireEvent.click(screen.getByRole('button', { name: 'Cabin AC Air Filter' }));
        expect(onOpen).toHaveBeenCalledWith(c);
        fireEvent.click(screen.getByRole('button', { name: /add to cart/i }));
        expect(onAddToCart).toHaveBeenCalledWith(c);
    });
});
