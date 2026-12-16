import {
    parseAvailableFromMessage,
    formatPrice,
    isUUID,
    toNum,
    isItemOutOfStock,
    getApiErrorMessage,
    mapBackendCart,
} from './cart.utils';
import type { CartItem } from '@/store/modules/cart/slice';

const cartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
    id: 'line-1',
    title: 'Brake Pad',
    price: 10,
    quantity: 2,
    image: '',
    ...overrides,
});

describe('parseAvailableFromMessage', () => {
    it('parses the available count and out-of-stock messages', () => {
        expect(parseAvailableFromMessage('Only 64 unit(s) available.')).toBe(64);
        expect(parseAvailableFromMessage('Only 1 unit available')).toBe(1);
        expect(parseAvailableFromMessage('Item is out of stock')).toBe(0);
        expect(parseAvailableFromMessage('some other error')).toBeNull();
        expect(parseAvailableFromMessage('')).toBeNull();
    });
});

describe('toNum / formatPrice / isUUID', () => {
    it('coerces price strings and formats totals', () => {
        expect(toNum('$12.34')).toBe(12.34);
        expect(toNum(5)).toBe(5);
        expect(toNum(undefined)).toBe(0);
        expect(toNum('garbage')).toBe(0);
        expect(formatPrice(12.5)).toBe('$12.50');
    });

    it('recognises UUIDs', () => {
        expect(isUUID('2f1e8a4c-9b3d-4c5e-8f6a-1b2c3d4e5f60')).toBe(true);
        expect(isUUID('944645902')).toBe(false);
    });
});

describe('isItemOutOfStock', () => {
    const none = new Set<string>();

    it('flags zero price, zero quantity, and accepted stock-exceed', () => {
        expect(isItemOutOfStock(cartItem(), none)).toBe(false);
        expect(isItemOutOfStock(cartItem({ price: 0 }), none)).toBe(true);
        expect(isItemOutOfStock(cartItem({ quantity: 0 }), none)).toBe(true);
        expect(isItemOutOfStock(cartItem(), new Set(['line-1']))).toBe(true);
    });
});

describe('getApiErrorMessage', () => {
    it('prefers the backend message, then error message, then empty', () => {
        expect(getApiErrorMessage({ response: { data: { message: 'Only 2 unit(s) available.' } } }))
            .toBe('Only 2 unit(s) available.');
        expect(getApiErrorMessage(new Error('boom'))).toBe('boom');
        expect(getApiErrorMessage('nope')).toBe('');
        expect(getApiErrorMessage(null)).toBe('');
    });
});

describe('mapBackendCart', () => {
    it('maps catalog-item fields with legacy precedence and fallbacks', () => {
        const mapped = mapBackendCart([
            {
                id: 'l1',
                catalogItemId: 'cat-1',
                quantity: 3,
                unitPrice: '$15.00',
                catalogItem: {
                    listPrice: 99,
                    supplierSku: 'SKU-1',
                    part: { partName: 'Oil Filter', partNumber: 'OF-1', imageUrl: '/of.png', brand: 'Bosch' },
                },
            },
            { id: 'l2', catalogItemId: '', quantity: 0 },
        ]);

        expect(mapped[0]).toEqual({
            id: 'l1',
            title: 'Oil Filter',
            price: 15,
            unitPrice: 15,
            quantity: 3,
            image: '/of.png',
            brand: 'Bosch',
            partNumber: 'OF-1',
            catalogItemId: 'cat-1',
        });
        expect(mapped[1]).toEqual({
            id: 'l2',
            title: 'Unknown Part',
            price: 0,
            unitPrice: 0,
            quantity: 0,
            image: '',
            brand: 'OEM',
            partNumber: '',
            catalogItemId: null,
        });
    });
});
