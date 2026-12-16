import {
  applyFilters,
  applySort,
  buildChips,
  buildFacets,
  buildSections,
  DEFAULT_FILTERS,
} from '../sectioning';
import type { MappedProduct } from '../../services/searchService';

// Fixture mirroring the real "brake disc" MockAI payload: a primary Toyota disc
// with BREMBO/TRW aftermarket rows and a 0.99-confidence supersession
// interchange, plus a second in-stock primary.
const product = (overrides: Partial<MappedProduct>): MappedProduct =>
  ({
    id: 'p1',
    catalogItemId: null,
    brand: 'Toyota',
    title: 'Brake Disc',
    description: '',
    image: null,
    price: null,
    partNumber: '43512-06150',
    partName: 'Brake Disc',
    partDescription: '',
    imageUrl: '',
    type: 'oem',
    category: 'ORIGINAL',
    availabilityStatus: 'NOT_LISTED',
    quantityAvailable: 0,
    compatibility: [],
    aftermarket: [],
    subImages: [],
    raw: {
      compatibility: [],
      aftermarket: [],
      interchanges: [],
      subImages: [],
    },
    ...overrides,
  }) as MappedProduct;

const fixture: MappedProduct[] = [
  product({
    id: 'p1',
    partNumber: '43512-06150',
    raw: {
      partType: 'ORIGINAL',
      currency: 'INR',
      compatibility: [
        { manufacturerName: 'TOYOTA', modelName: 'Camry', yearStart: 2018, yearEnd: 2023 },
        { manufacturerName: 'TOYOTA', modelName: 'Avalon', yearStart: 2019, yearEnd: 2022 },
      ],
      aftermarket: [
        {
          partNumber: 'BR-09.A407.11',
          brandName: 'BREMBO',
          tier: 'premium',
          estimatedPrice: 4300,
          catalogPrice: 4200,
          currency: 'INR',
          quantityAvailable: 4,
          availabilityStatus: 'IN_STOCK',
        },
        {
          partNumber: 'TRW-DF6602',
          brandName: 'TRW',
          tier: 'mid-range',
          catalogPrice: 2900,
          currency: 'INR',
          quantityAvailable: 0,
          availabilityStatus: 'NOT_LISTED',
        },
      ],
      interchanges: [
        {
          partNumber: '43512-06160',
          brandName: 'Toyota',
          relationType: 'supersedes',
          confidenceScore: 0.99,
          catalogPrice: 3500,
          currency: 'INR',
          quantityAvailable: 2,
          availabilityStatus: 'IN_STOCK',
        },
      ],
      subImages: [],
    },
  }),
  product({
    id: 'p2',
    partNumber: '7L0698151J',
    title: 'Front Brake Pad Set',
    partName: 'Brake Pad Set',
    catalogItemId: '3f1b9a52-1c9e-4a7b-8f5d-2d6a4b8c9e01',
    price: 1800,
    availabilityStatus: 'IN_STOCK',
    quantityAvailable: 5,
    raw: {
      partType: 'OEM',
      currency: 'INR',
      compatibility: [
        { manufacturerName: 'AUDI', modelName: 'A4 B8', yearStart: 2008, yearEnd: 2015 },
      ],
      aftermarket: [],
      interchanges: [],
      subImages: [],
    },
  }),
];

describe('buildSections', () => {
  it('classifies hero / compatible / interchange / aftermarket from real fields', () => {
    const s = buildSections(fixture);
    expect(s.exactMatch?.partNumber).toBe('43512-06150');
    expect(s.exactMatch?.conditionLabel).toBe('OEM Genuine');
    expect(s.compatible.map((c) => c.partNumber)).toEqual(['7L0698151J']);
    expect(s.oemEquivalents).toHaveLength(1);
    expect(s.oemEquivalents[0].matchPercent).toBe(99); // real 0.99 confidence
    expect(s.aftermarket.map((c) => c.conditionLabel)).toEqual([
      'Premium Aftermarket',
      'Aftermarket',
    ]);
  });

  it('never fabricates a match percent where the backend has none', () => {
    const s = buildSections(fixture);
    expect(s.exactMatch?.matchPercent).toBeNull();
    expect(s.compatible[0].matchPercent).toBeNull();
    expect(s.aftermarket.every((c) => c.matchPercent === null)).toBe(true);
  });

  it('children inherit parent fitment and format currency-aware prices', () => {
    const s = buildSections(fixture);
    expect(s.oemEquivalents[0].fitmentSummary).toBe('TOYOTA Camry, TOYOTA Avalon');
    expect(s.oemEquivalents[0].priceDisplay).toBe('₹3500.00');
  });

  it('carries the aftermarket supplier estimate for the quote context', () => {
    const s = buildSections(fixture);
    expect(s.aftermarket.map((c) => c.estimatedPrice)).toEqual([4300, null]);
    expect(s.exactMatch?.estimatedPrice).toBeNull();
    expect(s.oemEquivalents[0].estimatedPrice).toBeNull();
  });

  it('marks out-of-stock via the legacy predicate (needs catalog link + qty + price)', () => {
    const s = buildSections(fixture);
    expect(s.compatible[0].inStock).toBe(true);
    // Interchange has stock+price but no catalogItemId → not orderable.
    expect(s.oemEquivalents[0].inStock).toBe(false);
  });
});

describe('applyFilters', () => {
  it('filters by make across sections (children via inherited fitment)', () => {
    const filtered = applyFilters(buildSections(fixture), {
      ...DEFAULT_FILTERS,
      makes: ['AUDI'],
    });
    expect(filtered.exactMatch).toBeNull();
    expect(filtered.compatible).toHaveLength(1);
    expect(filtered.oemEquivalents).toHaveLength(0);
  });

  it('filters by year range coverage', () => {
    const filtered = applyFilters(buildSections(fixture), {
      ...DEFAULT_FILTERS,
      years: ['2020'],
    });
    expect(filtered.exactMatch?.partNumber).toBe('43512-06150'); // 2018–2023 covers 2020
    expect(filtered.compatible).toHaveLength(0); // AUDI 2008–2015 does not
  });

  it('hides non-orderable cards when includeOutOfStock is off', () => {
    const filtered = applyFilters(buildSections(fixture), {
      ...DEFAULT_FILTERS,
      includeOutOfStock: false,
    });
    expect(filtered.exactMatch).toBeNull();
    expect(filtered.compatible).toHaveLength(1);
    expect(filtered.oemEquivalents).toHaveLength(0);
    expect(filtered.aftermarket).toHaveLength(0);
  });
});

describe('applySort / facets / chips', () => {
  it('sorts sections by price without touching the hero', () => {
    const sorted = applySort(buildSections(fixture), 'price_desc');
    expect(sorted.aftermarket.map((c) => c.price)).toEqual([4200, 2900]);
    expect(sorted.exactMatch?.partNumber).toBe('43512-06150');
  });

  it('derives facets only from live data', () => {
    const facets = buildFacets(fixture);
    expect(facets.makes).toEqual(['AUDI', 'TOYOTA']);
    expect(facets.conditions).toEqual(
      expect.arrayContaining(['OEM Genuine', 'OEM', 'OEM Equivalent', 'Premium Aftermarket']),
    );
    expect(facets.years).toContain('2015');
    expect(facets.partTypes).toEqual(['Brake Disc', 'Brake Pad Set']);
  });

  it('builds removable chips from active filters only', () => {
    expect(buildChips({ ...DEFAULT_FILTERS, makes: ['TOYOTA'], years: ['2020'] })).toEqual([
      { group: 'makes', value: 'TOYOTA' },
      { group: 'years', value: '2020' },
    ]);
  });
});
