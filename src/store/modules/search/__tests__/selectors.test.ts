import { configureStore } from '@reduxjs/toolkit';
import searchReducer, { toggleFilterValue, setSortOrder } from '../slice';
import {
  selectFacets,
  selectFilteredSections,
  selectResultCount,
  selectSectionedResults,
} from '../selectors';
import type { RootState } from '../../../index';
import type { MappedProduct } from '@/features/search/services/searchService';

const mkProduct = (id: string, price: number | null, make: string): MappedProduct =>
  ({
    id,
    catalogItemId: '3f1b9a52-1c9e-4a7b-8f5d-2d6a4b8c9e01',
    brand: 'Toyota',
    title: `Part ${id}`,
    description: '',
    image: null,
    price,
    partNumber: `PN-${id}`,
    partName: 'Brake Disc',
    partDescription: '',
    imageUrl: '',
    type: 'oem',
    category: 'OEM',
    availabilityStatus: 'IN_STOCK',
    quantityAvailable: 3,
    compatibility: [],
    aftermarket: [],
    subImages: [],
    raw: {
      partType: 'OEM',
      currency: 'INR',
      compatibility: [{ manufacturerName: make, modelName: 'Camry', yearStart: 2018, yearEnd: 2022 }],
      aftermarket: [],
      interchanges: [],
      subImages: [],
    },
  }) as MappedProduct;

function makeStore(products: MappedProduct[]) {
  return configureStore({
    reducer: { search: searchReducer },
    preloadedState: {
      search: {
        ...searchReducer(undefined, { type: 'init' }),
        results: products,
        status: 'SUCCEEDED' as const,
      },
    },
  });
}

describe('listing selectors', () => {
  it('memoizes: same state → identical references', () => {
    const store = makeStore([mkProduct('a', 100, 'TOYOTA'), mkProduct('b', 50, 'AUDI')]);
    const state = store.getState() as unknown as RootState;
    expect(selectSectionedResults(state)).toBe(selectSectionedResults(state));
    expect(selectFilteredSections(state)).toBe(selectFilteredSections(state));
  });

  it('recomputes filtered sections when a filter toggles', () => {
    const store = makeStore([mkProduct('a', 100, 'TOYOTA'), mkProduct('b', 50, 'AUDI')]);
    const before = selectFilteredSections(store.getState() as unknown as RootState);
    expect(selectResultCount(store.getState() as unknown as RootState)).toBe(2);

    store.dispatch(toggleFilterValue({ group: 'makes', value: 'TOYOTA' }));
    const after = selectFilteredSections(store.getState() as unknown as RootState);
    expect(after).not.toBe(before);
    // Hero is TOYOTA (first product); AUDI compatible filtered out.
    expect(after.exactMatch?.id).toBe('a');
    expect(after.compatible).toHaveLength(0);
    expect(selectResultCount(store.getState() as unknown as RootState)).toBe(1);
  });

  it('sorts compatible cards by price while facets stay stable', () => {
    const store = makeStore([
      mkProduct('hero', 10, 'TOYOTA'),
      mkProduct('x', 300, 'TOYOTA'),
      mkProduct('y', 100, 'TOYOTA'),
    ]);
    store.dispatch(setSortOrder('price_asc'));
    const state = store.getState() as unknown as RootState;
    expect(selectFilteredSections(state).compatible.map((c) => c.price)).toEqual([100, 300]);
    expect(selectFacets(state).makes).toEqual(['TOYOTA']);
  });
});
