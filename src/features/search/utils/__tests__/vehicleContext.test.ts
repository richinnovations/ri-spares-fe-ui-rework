import {
  buildCandidateSettleTarget,
  candidateVehicleContext,
  encodeVehicleContext,
  parseVehicleContextParam,
  toSearchVehicleContext,
} from '../vehicleContext';
import type { VehicleCandidate } from '../../types/searchTypes';

const CANDIDATE: VehicleCandidate = {
  linkageTargetId: 6146,
  linkageTargetType: 'P',
  ktypeId: 6146,
  variantDisplay: '315',
  yearFrom: 1982,
  yearTo: 1991,
  facets: { fuel: 'Petrol', body: 'Saloon', power: null, cc: null, engineLiters: null, drive: null },
  makerId: 16,
  makerName: 'Bmw',
  modelSeriesId: 290,
  modelSeriesName: '3 (E30)',
};

describe('candidateVehicleContext', () => {
  it('maps a candidate to the snake_case URL vc shape (hero convention)', () => {
    expect(candidateVehicleContext(CANDIDATE)).toEqual({
      ktype_id: 6146,
      linkage_target_id: 6146,
      maker_name: 'Bmw',
      model_series_name: '3 (E30)',
      variant_display: '315',
    });
  });
});

describe('encodeVehicleContext / parseVehicleContextParam', () => {
  it('round-trips through the URL param encoding', () => {
    const vc = candidateVehicleContext(CANDIDATE);
    expect(parseVehicleContextParam(encodeVehicleContext(vc))).toEqual(vc);
  });

  it('returns null for a missing or malformed param', () => {
    expect(parseVehicleContextParam(null)).toBeNull();
    expect(parseVehicleContextParam('not-json')).toBeNull();
  });
});

describe('toSearchVehicleContext', () => {
  it('converts the snake_case vc into the backend camelCase shape', () => {
    expect(
      toSearchVehicleContext({
        ktype_id: 6146,
        linkage_target_id: 6146,
        maker_name: 'Bmw',
        model_series_name: '3 (E30)',
        variant_display: '315',
      }),
    ).toEqual({
      ktypeId: 6146,
      linkageTargetId: 6146,
      makeName: 'Bmw',
      modelName: '3 (E30)',
    });
  });

  it('coerces string ids to numbers (resolver payloads vary)', () => {
    const ctx = toSearchVehicleContext({ ktype_id: '6146', linkage_target_id: '6146' });
    expect(ctx).toEqual({ ktypeId: 6146, linkageTargetId: 6146 });
  });

  it('returns undefined for null input', () => {
    expect(toSearchVehicleContext(null)).toBeUndefined();
  });
});

describe('buildCandidateSettleTarget', () => {
  it('settles by id: q anchors to the original query, vc carries the TecDoc ids', () => {
    const target = buildCandidateSettleTarget(CANDIDATE, {
      originalQuery: 'Bmw 3 series',
      query: 'Bmw 3 series Bmw 3 (E30) 315',
      mode: 'semantic',
      sessionToken: 'smart-abc-123',
    });

    expect(target).not.toBeNull();
    expect(target?.q).toBe('Bmw 3 series');
    expect(target?.mode).toBe('semantic');
    expect(target?.st).toBe('smart-abc-123');
    expect(parseVehicleContextParam(target?.vc ?? null)).toEqual(
      candidateVehicleContext(CANDIDATE),
    );
  });

  it('falls back to the current query when there is no original', () => {
    const target = buildCandidateSettleTarget(CANDIDATE, {
      originalQuery: '',
      query: 'Bmw 3 series',
      mode: 'semantic',
      sessionToken: null,
    });
    expect(target?.q).toBe('Bmw 3 series');
    expect(target?.st).toBeUndefined();
  });

  it('returns null when the candidate has no TecDoc ids (text refine instead)', () => {
    const target = buildCandidateSettleTarget(
      { ...CANDIDATE, ktypeId: null, linkageTargetId: null },
      { originalQuery: 'Bmw 3 series', query: 'Bmw 3 series', mode: 'semantic', sessionToken: null },
    );
    expect(target).toBeNull();
  });
});
