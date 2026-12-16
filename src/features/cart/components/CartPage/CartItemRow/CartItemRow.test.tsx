import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CartItemRow } from './CartItemRow';
import type { CartItem } from '@/store/modules/cart/slice';

// PartThumb's category lookup goes through react-query + imageService; keep
// rows deterministic by resolving to a miss (icon fallback).
jest.mock('@/features/shared/services/imageService', () => ({
    imageService: {
        partCategoryImage: jest.fn().mockResolvedValue({ image_url: null, thumb_url: null, matched: null }),
        partImageByName: jest.fn().mockResolvedValue({ image_url: null, thumb_url: null, matched: null }),
    },
}));

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
    id: 'line-1',
    title: 'Brake Pad Set',
    price: 25,
    unitPrice: 25,
    quantity: 2,
    image: '',
    brand: 'Bosch',
    ...overrides,
});

const renderRow = (props: Partial<Parameters<typeof CartItemRow>[0]> = {}) => {
    const onUpdateQuantity = jest.fn();
    const onRemove = jest.fn();
    render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MantineProvider>
                <CartItemRow
                    item={item()}
                    outOfStock={false}
                    onUpdateQuantity={onUpdateQuantity}
                    onRemove={onRemove}
                    {...props}
                />
            </MantineProvider>
        </QueryClientProvider>
    );
    return { onUpdateQuantity, onRemove };
};

describe('CartItemRow', () => {
    it('renders title, brand, unit price and line total', () => {
        renderRow();
        expect(screen.getByText('Brake Pad Set')).toBeInTheDocument();
        expect(screen.getByText(/Brand: Bosch/)).toBeInTheDocument();
        expect(screen.getByText(/Price: \$25\.00/)).toBeInTheDocument();
        expect(screen.getByText('$50.00')).toBeInTheDocument();
    });

    it('wires quantity buttons and remove', () => {
        const { onUpdateQuantity, onRemove } = renderRow();
        fireEvent.click(screen.getByRole('button', { name: /increase quantity/i }));
        expect(onUpdateQuantity).toHaveBeenCalledWith('line-1', 3);
        fireEvent.click(screen.getByRole('button', { name: /decrease quantity/i }));
        expect(onUpdateQuantity).toHaveBeenCalledWith('line-1', 1);
        fireEvent.click(screen.getByRole('button', { name: /remove item/i }));
        expect(onRemove).toHaveBeenCalledWith('line-1');
    });

    it('hides the decrease button at quantity 1', () => {
        renderRow({ item: item({ quantity: 1 }) });
        expect(screen.queryByRole('button', { name: /decrease quantity/i })).not.toBeInTheDocument();
    });

    it('shows the OOS badge and dash total for unpriced out-of-stock items', () => {
        renderRow({ item: item({ price: 0, unitPrice: 0 }), outOfStock: true });
        expect(screen.getByText('Out of Stock')).toBeInTheDocument();
        expect(screen.getByText('Price: Not available')).toBeInTheDocument();
        expect(screen.getByText('—')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /save for later/i })).not.toBeInTheDocument();
    });
});
