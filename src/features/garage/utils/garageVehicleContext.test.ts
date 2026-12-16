import {
  garageVehicleLabel,
  garageVehicleSearchHref,
  toProductVehicleContext,
  toSearchVehicleContext,
} from './garageVehicleContext';
import { parseVehicleContextParam } from '@/features/search/utils/vehicleContext';
import type { GarageVehicle } from '../types/garage.types';

const resolved: GarageVehicle = {
  id: 'v-1',
  makerName: 'Hyundai',
  modelSeriesName: 'Sonata',
  variantDisplay: '2.4',
  year: 2018,
  vinNumber: 'KMHE241GXFA048574',
  fuelType: null,
  ktypeId: 129728,
  linkageTargetId: 129728,
  linkageTargetType: 'P',
  imageUrl: 'http://localhost:8000/static/images/models/hyundai/sonata_160.webp',
  verificationStatus: 'VIN_VERIFIED',
  verifiedAt: null,
  createdAt: '2026-07-29T00:00:00.000Z',
};

const freeText: GarageVehicle = {
  ...resolved,
  id: 'v-2',
  ktypeId: null,
  linkageTargetId: null,
  linkageTargetType: null,
  verificationStatus: 'UNVERIFIED',
};

describe('toSearchVehicleContext', () => {
  it('maps a resolved vehicle to the snake_case vc shape', () => {
    expect(toSearchVehicleContext(resolved)).toEqual({
      ktype_id: 129728,
      linkage_target_id: 129728,
      maker_name: 'Hyundai',
      model_series_name: 'Sonata',
      variant_display: '2.4',
      image_url: resolved.imageUrl,
    });
  });

  it('returns null without TecDoc identity — never a fake settled context', () => {
    expect(toSearchVehicleContext(freeText)).toBeNull();
  });
});

describe('garageVehicleSearchHref', () => {
  it('builds a /search href whose vc round-trips through the URL parser', () => {
    const href = garageVehicleSearchHref(resolved);
    expect(href).toContain('/search?');
    const vcParam = new URLSearchParams(href!.split('?')[1]).get('vc');
    expect(parseVehicleContextParam(vcParam)).toEqual(
      toSearchVehicleContext(resolved),
    );
  });

  it('is null for a free-text vehicle', () => {
    expect(garageVehicleSearchHref(freeText)).toBeNull();
  });
});

describe('labels + product context', () => {
  it('labels as "Maker Series Variant (year)"', () => {
    expect(garageVehicleLabel(resolved)).toBe('Hyundai Sonata 2.4 (2018)');
  });

  it('maps to the camelCase product fitment shape with canonical ids', () => {
    expect(toProductVehicleContext(resolved)).toEqual({
      vin: 'KMHE241GXFA048574',
      makeName: 'Hyundai',
      modelName: 'Sonata',
      yearFrom: 2018,
      linkageTargetId: 129728,
      kTypeId: 129728,
      linkageTargetType: 'P',
    });
  });
});
