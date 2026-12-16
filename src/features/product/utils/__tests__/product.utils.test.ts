import {
    normalizeProduct,
    buildRailItems,
    readProductHandoff,
    writeProductHandoff,
    FALLBACK_IMAGE,
} from '../product.utils';
import type { Product } from '../../types/product.types';
import type { MappedProduct } from '@/features/search/services/searchService';
import type { ListingCard } from '@/features/search/types/listing.types';

// Minimal MappedProduct fixture — only the fields the utils touch.
const mockMapped = (overrides: Record<string, unknown> = {}): MappedProduct =>
    ({
        id: 'p1',
        partNumber: '87139-0D010',
        partName: 'Cabin Air Filter',
        title: 'Cabin Air Filter',
        brand: 'Toyota',
        image: '/img/main.png',
        price: 42.5,
        category: 'Filters',
        availabilityStatus: 'IN_STOCK',
        quantityAvailable: 5,
        catalogItemId: 'cat-1',
        raw: { compatibility: [], aftermarket: [], interchanges: [], subImages: [] },
        ...overrides,
    }) as unknown as MappedProduct;

const mockCard = (partNumber: string, id = partNumber): ListingCard =>
    ({
        id,
        partNumber,
        title: `Part ${partNumber}`,
    }) as unknown as ListingCard;

describe('normalizeProduct', () => {
    it('resolves title/image/brand with field precedence and falls back for image', () => {
        const n = normalizeProduct({
            raw: { part_name: 'Raw Name', brand: { name: 'Bosch' } },
        } as Product);
        expect(n.title).toBe('Raw Name');
        expect(n.image).toBe(FALLBACK_IMAGE);
        expect(n.brandName).toBe('Bosch');
    });

    it('computes priceValue and currency-aware display price', () => {
        const n = normalizeProduct({ price: 42.5, raw: { currency: 'INR' } } as Product);
        expect(n.priceValue).toBe(42.5);
        expect(n.price).toBe('₹42.50');
    });

    it('derives compareAtPrice from priceOptions only when a higher option exists', () => {
        const withHigher = normalizeProduct({
            price: 42.5,
            raw: { priceOptions: [{ price: 42.5 }, { price: 50 }] },
        } as Product);
        expect(withHigher.compareAtPrice).toBe(50);

        const single = normalizeProduct({
            price: 42.5,
            raw: { priceOptions: [{ price: 50 }] },
        } as Product);
        expect(single.compareAtPrice).toBeNull();

        const lower = normalizeProduct({
            price: 60,
            raw: { priceOptions: [{ price: 40 }, { price: 50 }] },
        } as Product);
        expect(lower.compareAtPrice).toBeNull();
    });

    it('hides kit and offerLabel unless present on raw', () => {
        const bare = normalizeProduct({} as Product);
        expect(bare.kit).toBeNull();
        expect(bare.offerLabel).toBeNull();

        const withExtras = normalizeProduct({
            raw: { kit: { name: 'Toyota Filter Kit' }, offerLabel: 'Weekend Spcl Offer' },
        } as Product);
        expect(withExtras.kit).toEqual({ name: 'Toyota Filter Kit' });
        expect(withExtras.offerLabel).toBe('Weekend Spcl Offer');
    });

    it('computes inStock with the listing predicate (catalog link + stock + price)', () => {
        const inStock = normalizeProduct({
            price: 10,
            availabilityStatus: 'IN_STOCK',
            quantityAvailable: 2,
            catalogItemId: 'cat-1',
        } as Product);
        expect(inStock.inStock).toBe(true);

        const noCatalog = normalizeProduct({
            price: 10,
            availabilityStatus: 'IN_STOCK',
            quantityAvailable: 2,
        } as Product);
        expect(noCatalog.inStock).toBe(false);
    });
});

describe('buildRailItems', () => {
    it('folds aftermarket entries in, dedupes by part number, excludes the product itself', () => {
        const product = mockMapped({
            raw: {
                compatibility: [],
                interchanges: [],
                subImages: [],
                aftermarket: [
                    { partNumber: 'AM-1', brandName: 'Bosch', tier: 'premium' },
                    { partNumber: 'AM-1', brandName: 'Bosch' }, // duplicate
                    { partNumber: '87139-0D010' }, // the product itself
                ],
            },
        });
        const related = [mockCard('REL-1'), mockCard('AM-1', 'rel-am1')];

        const rail = buildRailItems(product, related);
        const partNumbers = rail.map((c) => c.partNumber);
        expect(partNumbers).toEqual(['AM-1', 'REL-1']);
    });

    it('returns related cards untouched when the product has no aftermarket', () => {
        const rail = buildRailItems(mockMapped(), [mockCard('REL-1')]);
        expect(rail.map((c) => c.partNumber)).toEqual(['REL-1']);
    });
});

describe('product handoff', () => {
    beforeEach(() => sessionStorage.clear());

    it('writes and reads back a product by encoded id', () => {
        const product = mockMapped();
        const id = writeProductHandoff(product);
        expect(id).toBe(encodeURIComponent('87139-0D010'));

        const restored = readProductHandoff(id as string);
        expect(restored?.partNumber).toBe('87139-0D010');
    });

    it('attaches vehicle context when provided', () => {
        const id = writeProductHandoff(mockMapped(), { makeName: 'Toyota' });
        const restored = readProductHandoff(id as string) as MappedProduct & {
            vehicleContext?: { makeName?: string };
        };
        expect(restored.vehicleContext?.makeName).toBe('Toyota');
    });

    it('returns null when the product has no routable identifier', () => {
        const product = mockMapped({ partNumber: undefined, id: undefined, raw: {} });
        expect(writeProductHandoff(product)).toBeNull();
    });

    it('tolerates garbage and absent entries', () => {
        expect(readProductHandoff('missing')).toBeUndefined();
        sessionStorage.setItem('plq_product_bad', 'not json {');
        expect(readProductHandoff('bad')).toBeUndefined();
        sessionStorage.setItem('plq_product_arr', '[1,2]');
        expect(readProductHandoff('arr')).toBeUndefined();
    });
});
