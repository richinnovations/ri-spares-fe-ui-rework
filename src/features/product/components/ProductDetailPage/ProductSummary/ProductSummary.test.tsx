import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ProductSummary } from './ProductSummary';
import type { NormalizedProduct } from '../../../types/product.types';

const normalized = (overrides: Partial<NormalizedProduct> = {}): NormalizedProduct => ({
    title: 'Cabin Air Filter for Toyota Innova Hycross',
    image: '/img.png',
    price: '$42.50',
    priceValue: 42.5,
    compareAtPrice: null,
    offerLabel: null,
    currency: null,
    partNo: '87139-0D010',
    brandName: 'Toyota Genuine Parts',
    partType: 'OEM',
    description: 'Compatible across multiple vehicle makes.',
    allImages: ['/img.png'],
    specifications: {},
    compatibility: [],
    aftermarket: [],
    interchanges: [],
    vehicleContext: null,
    specRows: [],
    compatByMake: {},
    fitLabels: [],
    kit: null,
    inStock: true,
    availabilityStatus: 'IN_STOCK',
    catalogItemId: 'cat-1',
    ...overrides,
});

const renderSummary = (product: NormalizedProduct) => {
    const onToggleFavorite = jest.fn();
    const onAddToCart = jest.fn();
    render(
        <MantineProvider>
            <ProductSummary
                product={product}
                isFavorite={false}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
            />
        </MantineProvider>
    );
    return { onToggleFavorite, onAddToCart };
};

describe('ProductSummary', () => {
    it('renders chips, brand, title and meta labels', () => {
        renderSummary(normalized());
        expect(screen.getByText('PartLogiQ Suggest')).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cabin Air Filter');
        expect(screen.getByText('Part Number:')).toBeInTheDocument();
        expect(screen.getByText('87139-0D010')).toBeInTheDocument();
    });

    it('hides kit banner and strike-through without data', () => {
        renderSummary(normalized());
        expect(screen.queryByText(/View Full Kit/)).not.toBeInTheDocument();
        expect(document.querySelector('del')).toBeNull();
    });

    it('shows kit banner, compare-at price and offer label when present', () => {
        renderSummary(
            normalized({
                kit: { name: 'Toyota Filter Kit' },
                compareAtPrice: 50,
                offerLabel: 'Weekend Spcl Offer',
            })
        );
        expect(screen.getByText(/Toyota Filter Kit/)).toBeInTheDocument();
        expect(screen.getByText('View Full Kit')).toBeInTheDocument();
        expect(screen.getByText('$50.00')).toBeInTheDocument();
        expect(screen.getByText('Weekend Spcl Offer')).toBeInTheDocument();
    });

    it('switches the CTA to Request Quote when out of stock', () => {
        renderSummary(normalized({ inStock: false }));
        expect(screen.getByRole('button', { name: /request quote/i })).toBeInTheDocument();
        expect(screen.getByText('On request')).toBeInTheDocument();
    });

    it('wires favorite toggle with aria-pressed and add-to-cart', () => {
        const { onToggleFavorite, onAddToCart } = renderSummary(normalized());
        const favorite = screen.getByRole('button', { name: /save to favorites/i });
        expect(favorite).toHaveAttribute('aria-pressed', 'false');
        fireEvent.click(favorite);
        expect(onToggleFavorite).toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: /add to cart/i }));
        expect(onAddToCart).toHaveBeenCalled();
    });
});
