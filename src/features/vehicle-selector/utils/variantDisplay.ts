// src/features/vehicle-selector/utils/variantDisplay.ts
//
// Pure helpers for the cascade: year-bucket math, client-side year filtering, and
// human labels for variants / the resolved vehicle. Kept pure for unit testing.

import type { SelectorVariant, SelectedVehicle } from '../types/vehicleSelector.types';

/**
 * Does a variant's production window cover the given calendar year?
 * yearFrom/yearTo are plain calendar years (apresolver contract). Inclusive at both
 * edges; a null yearTo means still in production; a null yearFrom always matches.
 */
export function variantMatchesYear(
  variant: Pick<SelectorVariant, 'yearFrom' | 'yearTo'>,
  year: number | null,
): boolean {
  if (year === null) return true;
  const startOk = variant.yearFrom === null || variant.yearFrom <= year;
  const endOk = variant.yearTo === null || variant.yearTo >= year;
  return startOk && endOk;
}

/** "1994–2001", "1994–present", or '' when unknown. */
export function formatYearRange(yearFrom: number | null, yearTo: number | null): string {
  if (yearFrom === null && yearTo === null) return '';
  if (yearFrom !== null && yearTo === null) return `${yearFrom}–present`;
  if (yearFrom === null) return `until ${yearTo}`;
  return yearFrom === yearTo ? `${yearFrom}` : `${yearFrom}–${yearTo}`;
}

/** Secondary line for a variant option: "90 hp · 1351 cc · Hatchback · 1994–2001". */
export function variantDescription(variant: SelectorVariant): string {
  return [
    variant.powerHp !== null ? `${variant.powerHp} hp` : null,
    variant.cc !== null ? `${variant.cc} cc` : null,
    variant.constructionType,
    formatYearRange(variant.yearFrom, variant.yearTo) || null,
  ]
    .filter(Boolean)
    .join(' · ');
}

/** "Alfa Romeo 145 1.4 i.e. (930.A3)" — full display line for the resolved vehicle. */
export function selectedVehicleLabel(vehicle: SelectedVehicle): string {
  return [vehicle.makerName, vehicle.modelName, vehicle.variantName].filter(Boolean).join(' ');
}

/** Build the settled selection from a picked variant + its cascade context. */
export function toSelectedVehicle(
  variant: SelectorVariant,
  makeId: number | null,
  makerName: string,
  modelName: string,
): SelectedVehicle {
  return {
    linkageTargetId: variant.linkageTargetId,
    ktypeId: variant.ktypeId,
    makeId,
    makerName,
    modelName,
    variantName: variant.name,
    yearFrom: variant.yearFrom,
    yearTo: variant.yearTo,
    cc: variant.cc,
    powerHp: variant.powerHp,
    constructionType: variant.constructionType,
  };
}
