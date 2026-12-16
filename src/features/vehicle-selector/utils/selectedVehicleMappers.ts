// src/features/vehicle-selector/utils/selectedVehicleMappers.ts
//
// Mappers into the cascade's SelectedVehicle from the two other sources a vehicle can
// arrive by: the ?vehicle= deep link (apresolver /vehicles/{ltid}, snake_case) and a
// garage quick-pick. Pure — unit-tested.

import type { GarageVehicle } from '@/features/garage/types/garage.types';
import type { ResolverVehicleDetail, SelectedVehicle } from '../types/vehicleSelector.types';

/** "1994-07" → 1994; null/garbage → null. */
const yearMonthToYear = (value: string | null): number | null => {
  if (!value) return null;
  const year = Number.parseInt(value.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
};

/** "90 HP" → 90; null/garbage → null. */
const powerToHp = (value: string | null | undefined): number | null => {
  if (!value) return null;
  const hp = Number.parseInt(value, 10);
  return Number.isFinite(hp) ? hp : null;
};

/** Rehydrate from the deep-link detail lookup. */
export function detailToSelectedVehicle(detail: ResolverVehicleDetail): SelectedVehicle {
  return {
    linkageTargetId: detail.linkage_target_id,
    ktypeId: detail.ktype_id,
    makeId: detail.maker_id,
    makerName: detail.maker_name ?? '',
    modelName: detail.model_series_name ?? '',
    variantName: detail.variant_display ?? '',
    yearFrom: yearMonthToYear(detail.year_from),
    yearTo: yearMonthToYear(detail.year_to),
    cc: detail.facets?.cc ?? null,
    powerHp: powerToHp(detail.facets?.power),
    constructionType: detail.facets?.body ?? null,
  };
}

/** Garage quick-pick → SelectedVehicle; null when the vehicle was never TecDoc-resolved. */
export function garageToSelectedVehicle(vehicle: GarageVehicle): SelectedVehicle | null {
  if (vehicle.linkageTargetId == null || vehicle.ktypeId == null) return null;
  return {
    linkageTargetId: vehicle.linkageTargetId,
    ktypeId: vehicle.ktypeId,
    makeId: null,
    makerName: vehicle.makerName,
    modelName: vehicle.modelSeriesName,
    variantName: vehicle.variantDisplay ?? '',
    yearFrom: vehicle.year ?? null,
    yearTo: null,
    cc: null,
    powerHp: null,
    constructionType: null,
  };
}
