import { detailToSelectedVehicle, garageToSelectedVehicle } from '../selectedVehicleMappers';
import type { ResolverVehicleDetail } from '../../types/vehicleSelector.types';
import type { GarageVehicle } from '@/features/garage/types/garage.types';

const detail: ResolverVehicleDetail = {
  linkage_target_id: 3822,
  linkage_target_type: 'P',
  ktype_id: 3822,
  maker_id: 2,
  maker_name: 'Alfa Romeo',
  model_series_id: 278,
  model_series_name: '145',
  variant_display: '1.4 i.e.',
  year_from: '1994-07',
  year_to: '1996-12',
  facets: { fuel: null, body: 'Hatchback', power: '90 HP', cc: 1351, engine_liters: null, drive: null },
  image_url: null,
  image_thumb_url: null,
};

const garageVehicle: GarageVehicle = {
  id: 'g1',
  makerName: 'Hyundai',
  modelSeriesName: 'Sonata',
  variantDisplay: '2.4',
  year: 2018,
  vinNumber: null,
  fuelType: null,
  ktypeId: 555,
  linkageTargetId: 555,
  linkageTargetType: 'P',
  imageUrl: null,
  verificationStatus: 'UNVERIFIED',
  verifiedAt: null,
  createdAt: '2026-01-01T00:00:00Z',
};

describe('detailToSelectedVehicle', () => {
  it('maps snake_case detail to the cascade shape, parsing "YYYY-MM" years and facet specs', () => {
    const sv = detailToSelectedVehicle(detail);
    expect(sv).toMatchObject({
      linkageTargetId: 3822,
      ktypeId: 3822,
      makeId: 2,
      makerName: 'Alfa Romeo',
      modelName: '145',
      variantName: '1.4 i.e.',
      yearFrom: 1994,
      yearTo: 1996,
      cc: 1351,
      powerHp: 90,
      constructionType: 'Hatchback',
    });
  });

  it('empty-strings null display fields and null-safes years/facets', () => {
    const sv = detailToSelectedVehicle({
      ...detail,
      maker_name: null,
      variant_display: null,
      year_from: null,
      year_to: null,
      facets: null,
    });
    expect(sv.makerName).toBe('');
    expect(sv.variantName).toBe('');
    expect(sv.yearFrom).toBeNull();
    expect(sv.powerHp).toBeNull();
    expect(sv.constructionType).toBeNull();
  });
});

describe('garageToSelectedVehicle', () => {
  it('maps a TecDoc-resolved garage vehicle', () => {
    const sv = garageToSelectedVehicle(garageVehicle);
    expect(sv).toMatchObject({ linkageTargetId: 555, makerName: 'Hyundai', yearFrom: 2018 });
  });

  it('returns null when the garage vehicle was never resolved', () => {
    expect(garageToSelectedVehicle({ ...garageVehicle, linkageTargetId: null })).toBeNull();
    expect(garageToSelectedVehicle({ ...garageVehicle, ktypeId: null })).toBeNull();
  });
});
