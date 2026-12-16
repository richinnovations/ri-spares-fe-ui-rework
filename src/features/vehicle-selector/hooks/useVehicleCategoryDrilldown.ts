'use client';

// src/features/vehicle-selector/hooks/useVehicleCategoryDrilldown.ts
//
// Drilldown state: stage 1 (assembly-group grid) ⇄ stage 2 (category grid), plus the
// handoff to /categories/[id] carrying the resolved vehicle as the `vc` param.

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { encodeVehicleContext } from '@/features/search/utils/vehicleContext';
import type { VehicleContext } from '@/features/search/types/dropdown.types';
import type { SelectedVehicle } from '../types/vehicleSelector.types';
import { useVehicleCategories } from './useVehicleCategories';
import type { VehicleCategoryGroupVm } from '../utils/groupVehicleCategories';

export function useVehicleCategoryDrilldown(vehicle: SelectedVehicle) {
  const router = useRouter();
  const data = useVehicleCategories(vehicle.linkageTargetId);
  const [selectedGroupKey, setSelectedGroupKey] = useState<string | null>(null);

  // Vehicle-specific groups when available; market taxonomy as the degraded fallback.
  const groups: VehicleCategoryGroupVm[] = useMemo(() => {
    if (!data.vehicleUnavailable) return data.vehicleGroups;
    return data.marketGroups.map((group) => ({
      key: group.assemblyGroupNodeId === null ? 'other' : String(group.assemblyGroupNodeId),
      assemblyGroupNodeId: group.assemblyGroupNodeId,
      name: group.name,
      slug: group.slug,
      imageUrl: group.imageUrl,
      availability: group.availability,
      categories: group.categories.map((category) => ({
        genericArticleId: category.genericArticleId,
        name: category.name,
        articleCount: 0,
        imageUrl: category.imageUrl,
        availability: category.availability,
      })),
    }));
  }, [data.vehicleUnavailable, data.vehicleGroups, data.marketGroups]);

  const selectedGroup = useMemo(
    () => groups.find((group) => group.key === selectedGroupKey) ?? null,
    [groups, selectedGroupKey],
  );

  const openGroup = useCallback((key: string) => setSelectedGroupKey(key), []);
  const backToGroups = useCallback(() => setSelectedGroupKey(null), []);

  const vehicleContext: VehicleContext = useMemo(
    () => ({
      ktype_id: vehicle.ktypeId,
      linkage_target_id: vehicle.linkageTargetId,
      maker_name: vehicle.makerName,
      model_series_name: vehicle.modelName,
      variant_display: vehicle.variantName,
    }),
    [vehicle],
  );

  const openCategory = useCallback(
    (genericArticleId: number, name: string) => {
      // vc is pre-encoded by encodeVehicleContext (hero-search convention) — concat, don't re-encode.
      router.push(
        `/categories/${genericArticleId}?name=${encodeURIComponent(name)}&vc=${encodeVehicleContext(vehicleContext)}`,
      );
    },
    [router, vehicleContext],
  );

  return {
    groups,
    selectedGroup,
    openGroup,
    backToGroups,
    openCategory,
    isLoading: data.isLoading || (data.vehicleUnavailable && data.marketLoading),
    vehicleUnavailable: data.vehicleUnavailable,
    isDerivedFit: data.fitmentSource === 'derived',
  };
}
