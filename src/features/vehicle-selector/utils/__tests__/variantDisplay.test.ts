import {
  formatYearRange,
  selectedVehicleLabel,
  toSelectedVehicle,
  variantDescription,
  variantMatchesYear,
} from '../variantDisplay';
import type { SelectorVariant } from '../../types/vehicleSelector.types';

const variant = (over: Partial<SelectorVariant> = {}): SelectorVariant => ({
  linkageTargetId: 3822,
  ktypeId: 3822,
  seriesId: 278,
  seriesName: '145 (930_)',
  name: '1.4 i.e.',
  yearFrom: 1994,
  yearTo: 1996,
  cc: 1351,
  powerHp: 90,
  constructionType: 'Hatchback',
  ...over,
});

describe('variantMatchesYear', () => {
  it('matches inside the window, inclusive at both edges', () => {
    expect(variantMatchesYear(variant(), 1994)).toBe(true);
    expect(variantMatchesYear(variant(), 1995)).toBe(true);
    expect(variantMatchesYear(variant(), 1996)).toBe(true);
  });

  it('rejects outside the window', () => {
    expect(variantMatchesYear(variant(), 1993)).toBe(false);
    expect(variantMatchesYear(variant(), 1997)).toBe(false);
  });

  it('open-ended production (null yearTo) matches any later year', () => {
    expect(variantMatchesYear(variant({ yearTo: null }), 2026)).toBe(true);
    expect(variantMatchesYear(variant({ yearTo: null }), 1993)).toBe(false);
  });

  it('null yearFrom always matches the start; null year filter matches everything', () => {
    expect(variantMatchesYear(variant({ yearFrom: null }), 1980)).toBe(true);
    expect(variantMatchesYear(variant(), null)).toBe(true);
  });
});

describe('formatYearRange', () => {
  it.each([
    [1994, 1996, '1994–1996'],
    [1994, null, '1994–present'],
    [null, 1996, 'until 1996'],
    [1994, 1994, '1994'],
    [null, null, ''],
  ])('(%p, %p) → %p', (from, to, expected) => {
    expect(formatYearRange(from, to)).toBe(expected);
  });
});

describe('variantDescription', () => {
  it('joins available specs with middots', () => {
    expect(variantDescription(variant())).toBe('90 hp · 1351 cc · Hatchback · 1994–1996');
  });

  it('skips null specs', () => {
    expect(variantDescription(variant({ powerHp: null, cc: null, constructionType: null }))).toBe(
      '1994–1996',
    );
  });
});

describe('toSelectedVehicle / selectedVehicleLabel', () => {
  it('carries ids, make context and specs through', () => {
    const sv = toSelectedVehicle(variant(), 2, 'Alfa Romeo', '145');
    expect(sv.linkageTargetId).toBe(3822);
    expect(sv.makeId).toBe(2);
    expect(selectedVehicleLabel(sv)).toBe('Alfa Romeo 145 1.4 i.e.');
  });
});
