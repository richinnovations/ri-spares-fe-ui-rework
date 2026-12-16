// Converters from a garage vehicle to the two VehicleContext dialects:
//  * search snake_case (URL `vc` param) — drives "Search parts for this vehicle"
//  * product camelCase — lights up the PDP fitment verdict
// Null/undefined when the vehicle carries no TecDoc identity: an unresolved
// free-text vehicle must never pretend to be a settled search context.

import type { VehicleContext as SearchVehicleContext } from '@/features/search/types/dropdown.types';
import type { VehicleContext as ProductVehicleContext } from '@/features/product/types/product.types';
import { encodeVehicleContext } from '@/features/search/utils/vehicleContext';
import type { GarageVehicle } from '../types/garage.types';

export function toSearchVehicleContext(v: GarageVehicle): SearchVehicleContext | null {
  if (v.ktypeId == null && v.linkageTargetId == null) return null;
  return {
    ktype_id: v.ktypeId,
    linkage_target_id: v.linkageTargetId,
    maker_name: v.makerName,
    model_series_name: v.modelSeriesName,
    variant_display: v.variantDisplay ?? undefined,
    image_url: v.imageUrl,
  };
}

/** Display label, e.g. "Hyundai Sonata 2.4 (2018)". */
export function garageVehicleLabel(v: GarageVehicle): string {
  const name = [v.makerName, v.modelSeriesName, v.variantDisplay].filter(Boolean).join(' ');
  return v.year ? `${name} (${v.year})` : name;
}

/**
 * `/search` href with the vehicle settled via `vc` — the backend fetches parts
 * for the ids instead of re-resolving text. Null without TecDoc identity.
 */
export function garageVehicleSearchHref(v: GarageVehicle): string | null {
  const vc = toSearchVehicleContext(v);
  if (!vc) return null;
  const params = new URLSearchParams({ q: garageVehicleLabel(v), mode: 'semantic' });
  return `/search?${params.toString()}&vc=${encodeVehicleContext(vc)}`;
}

export function toProductVehicleContext(v: GarageVehicle): ProductVehicleContext {
  return {
    vin: v.vinNumber ?? undefined,
    makeName: v.makerName,
    modelName: v.modelSeriesName,
    yearFrom: v.year,
    // Canonical ids let the PDP fitment check use the pipeline verdict.
    linkageTargetId: v.linkageTargetId ?? undefined,
    kTypeId: v.ktypeId ?? undefined,
    linkageTargetType: v.linkageTargetType ?? undefined,
  };
}
