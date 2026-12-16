import { toListingCard } from '../toListingCard';
import type { CategoryPart } from '../../types/catalog.types';

const basePart = (overrides: Partial<CategoryPart> = {}): CategoryPart => ({
  partNumber: '87139-0D010',
  partName: 'Cabin Air Filter',
  brandName: 'Toyota',
  genericArticleId: 12345,
  fitsLinkageTargetIds: [111, 222],
  offers: [
    {
      catalogItemId: 'cat-1',
      supplierId: 'sup-1',
      supplierName: 'Acme Auto',
      isAdminInventory: false,
      condition: 'NEW',
      price: '42.50',
      currency: 'INR',
      quantityAvailable: 5,
    },
  ],
  bestPrice: '42.50',
  totalQuantity: 5,
  inStock: true,
  ...overrides,
});

describe('toListingCard', () => {
  it('maps the full happy-path fields', () => {
    const card = toListingCard(basePart());

    expect(card.id).toBe('87139-0D010');
    expect(card.partNumber).toBe('87139-0D010');
    expect(card.title).toBe('Cabin Air Filter');
    expect(card.brand).toBe('Toyota');
    expect(card.price).toBe(42.5);
    expect(card.currency).toBe('INR');
    expect(card.priceDisplay).toBe('₹42.50');
    expect(card.inStock).toBe(true);
    expect(card.genericArticleId).toBe(12345);
    expect(card.partTypeLabel).toBe('Cabin Air Filter');
    expect(card.availabilityStatus).toBe('IN_STOCK');
    expect(card.quantityAvailable).toBe(5);
    expect(card.catalogItemId).toBe('cat-1');
    expect(card.conditionLabel).toBe('New');
  });

  it('sets unmappable/neutral fields to their null or neutral defaults', () => {
    const card = toListingCard(basePart());

    expect(card.matchPercent).toBeNull();
    expect(card.compareAtPrice).toBeNull();
    expect(card.estimatedPrice).toBeNull();
    expect(card.image).toBeNull();
    expect(card.fitment).toEqual([]);
    expect(card.fitmentSummary).toBe('');
    expect(card.parentPartNumber).toBeNull();
    expect(card.section).toBe('compatible');
  });

  it('falls back title/partTypeLabel to partNumber and empty string when partName is null', () => {
    const card = toListingCard(basePart({ partName: null }));

    expect(card.title).toBe('87139-0D010');
    expect(card.partTypeLabel).toBe('');
  });

  it('falls back brand to empty string when brandName is null', () => {
    const card = toListingCard(basePart({ brandName: null }));
    expect(card.brand).toBe('');
  });

  it('maps out-of-stock parts and a null bestPrice', () => {
    const card = toListingCard(
      basePart({
        inStock: false,
        bestPrice: null,
        offers: [],
        totalQuantity: 0,
      }),
    );

    expect(card.inStock).toBe(false);
    expect(card.availabilityStatus).toBe('OUT_OF_STOCK');
    expect(card.price).toBeNull();
    expect(card.currency).toBeNull();
    expect(card.priceDisplay).toBeNull();
    expect(card.quantityAvailable).toBe(0);
    // No offers at all → catalogItemId stays null and conditionLabel falls back to a
    // non-empty default (PartCard renders it unconditionally via <Tag>).
    expect(card.catalogItemId).toBeNull();
    expect(card.conditionLabel).toBe('New');
  });

  it('derives currency, catalogItemId and conditionLabel from the offer matching bestPrice, not just the first offer', () => {
    const card = toListingCard(
      basePart({
        bestPrice: '30.00',
        offers: [
          {
            catalogItemId: 'cat-1',
            supplierId: 'sup-1',
            supplierName: 'Acme Auto',
            isAdminInventory: false,
            condition: 'USED',
            price: '55.00',
            currency: 'USD',
            quantityAvailable: 2,
          },
          {
            catalogItemId: 'cat-2',
            supplierId: 'sup-2',
            supplierName: 'Bosch Direct',
            isAdminInventory: true,
            condition: 'REFURBISHED',
            price: '30.00',
            currency: 'EUR',
            quantityAvailable: 8,
          },
        ],
      }),
    );

    expect(card.price).toBe(30);
    expect(card.currency).toBe('EUR');
    expect(card.catalogItemId).toBe('cat-2');
    expect(card.conditionLabel).toBe('Refurbished');
  });

  it('maps every offer condition to its display label', () => {
    const cases: Array<[CategoryPart['offers'][number]['condition'], string]> = [
      ['NEW', 'New'],
      ['OPEN_BOX', 'Open Box'],
      ['REFURBISHED', 'Refurbished'],
      ['USED', 'Used'],
    ];

    for (const [condition, label] of cases) {
      const card = toListingCard(
        basePart({
          bestPrice: '10.00',
          offers: [
            {
              catalogItemId: 'cat-x',
              supplierId: 'sup-x',
              supplierName: 'Supplier X',
              isAdminInventory: false,
              condition,
              price: '10.00',
              currency: 'INR',
              quantityAvailable: 1,
            },
          ],
        }),
      );
      expect(card.conditionLabel).toBe(label);
    }
  });

  it('produces a MappedProduct-shaped `source` usable for the detail handoff', () => {
    const card = toListingCard(basePart());

    expect(card.source.partNumber).toBe('87139-0D010');
    expect(card.source.brand).toBe('Toyota');
    expect(card.source.genericArticleId).toBe(12345);
    expect(card.source.catalogItemId).toBe('cat-1');
    expect(card.source.raw.compatibility).toEqual([]);
    expect(card.source.raw.aftermarket).toEqual([]);
    expect(card.source.raw.interchanges).toEqual([]);
    expect(card.source.raw.subImages).toEqual([]);
  });
});
