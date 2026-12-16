'use client';

// src/features/vehicle-selector/hooks/useVehicleCategories.ts
//
// Data for the inline drilldown: apresolver's per-vehicle categories merged with the
// server's category-groups (images + availability). When the vehicle-specific call
// fails, callers fall back to the market grid (see VehicleCategoryDrilldown).

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import { useCategoryGroups } from '@/features/catalog/hooks/useCategoryGroups';
import { vehicleSelectorService } from '../services/vehicleSelectorService';
import { groupVehicleCategories, type VehicleCategoryGroupVm } from '../utils/groupVehicleCategories';

const VEHICLE_CATEGORIES_STALE_TIME = 5 * 60_000;

export function useVehicleCategories(linkageTargetId: number | null) {
  const vehicleQuery = useQuery({
    queryKey: qk.resolver.vehicleCategories(linkageTargetId ?? -1),
    queryFn: ({ signal }) =>
      vehicleSelectorService.getVehicleCategories(linkageTargetId as number, signal),
    enabled: linkageTargetId !== null,
    staleTime: VEHICLE_CATEGORIES_STALE_TIME,
    retry: 1,
    meta: { suppressGlobalError: true },
  });

  const groupsQuery = useCategoryGroups();

  const vehicleGroups: VehicleCategoryGroupVm[] = useMemo(
    () =>
      vehicleQuery.data
        ? groupVehicleCategories(vehicleQuery.data.categories, groupsQuery.data?.groups ?? [])
        : [],
    [vehicleQuery.data, groupsQuery.data],
  );

  return {
    vehicleGroups,
    /** 'real' | 'derived' | null while loading/failed. */
    fitmentSource: vehicleQuery.data?.source ?? null,
    isLoading: vehicleQuery.isLoading || (vehicleQuery.isSuccess && groupsQuery.isLoading),
    /** Vehicle-specific lookup failed — fall back to the market grid. */
    vehicleUnavailable: vehicleQuery.isError,
    /** Market fallback payload (already loaded for availability anyway). */
    marketGroups: groupsQuery.data?.groups ?? [],
    marketLoading: groupsQuery.isLoading,
  };
}
