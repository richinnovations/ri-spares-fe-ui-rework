'use client';

// Home "Search by Vehicle" section shell state: which vehicle (if any) is settled,
// where it came from (cascade pick, garage quick-pick, or ?vehicle= deep link), and
// the URL sync that makes the resolved state reload/share-safe.

import { useCallback, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '@/store/hooks';
import { selectGarageVehicles } from '@/features/garage/store/garageSlice';
import { garageVehicleLabel } from '@/features/garage/utils/garageVehicleContext';
import { qk } from '@/lib/api/queryKeys';
import { vehicleSelectorService } from '@/features/vehicle-selector/services/vehicleSelectorService';
import type { SelectedVehicle } from '@/features/vehicle-selector/types/vehicleSelector.types';
import {
  detailToSelectedVehicle,
  garageToSelectedVehicle,
} from '@/features/vehicle-selector/utils/selectedVehicleMappers';

export interface GarageQuickPick {
  id: string;
  label: string;
  vehicle: SelectedVehicle;
}

export function useVehicleSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [picked, setPicked] = useState<SelectedVehicle | null>(null);
  /** Make to preselect when "Change vehicle" reopens the cascade. */
  const [changeMakeId, setChangeMakeId] = useState<number | null>(null);
  /** Set once the user explicitly dismisses the deep-linked vehicle. */
  const [dismissedParam, setDismissedParam] = useState(false);

  const vehicleParam = searchParams.get('vehicle');
  const paramLtid = useMemo(() => {
    const n = vehicleParam === null ? NaN : Number(vehicleParam);
    return Number.isInteger(n) && n > 0 ? n : null;
  }, [vehicleParam]);

  // Rehydrate a deep-linked vehicle when nothing was picked this session.
  const detailQuery = useQuery({
    queryKey: qk.resolver.vehicleDetail(paramLtid ?? -1),
    queryFn: ({ signal }) => vehicleSelectorService.getVehicleDetail(paramLtid as number, signal),
    enabled: paramLtid !== null && picked === null && !dismissedParam,
    staleTime: 30 * 60_000,
    retry: false,
    meta: { suppressGlobalError: true },
  });

  // Derived, no state-sync effects: the session pick wins, then the rehydrated deep
  // link. A 404/failed detail lookup simply falls through to the cascade.
  const selected: SelectedVehicle | null =
    picked ??
    (paramLtid !== null && !dismissedParam && detailQuery.data
      ? detailToSelectedVehicle(detailQuery.data)
      : null);

  const rehydrating =
    paramLtid !== null && !dismissedParam && picked === null && detailQuery.isLoading;

  const syncUrl = useCallback(
    (ltid: number | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (ltid === null) params.delete('vehicle');
      else params.set('vehicle', String(ltid));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const resolveVehicle = useCallback(
    (vehicle: SelectedVehicle) => {
      setPicked(vehicle);
      setDismissedParam(false);
      syncUrl(vehicle.linkageTargetId);
    },
    [syncUrl],
  );

  const changeVehicle = useCallback(() => {
    setChangeMakeId(selected?.makeId ?? null);
    setPicked(null);
    setDismissedParam(true);
    syncUrl(null);
  }, [selected, syncUrl]);

  // Garage quick-picks (signed-in users whose vehicles are TecDoc-resolved).
  const garageVehicles = useAppSelector(selectGarageVehicles);
  const quickPicks: GarageQuickPick[] = useMemo(
    () =>
      garageVehicles
        .map((v) => {
          const vehicle = garageToSelectedVehicle(v);
          return vehicle ? { id: v.id, label: garageVehicleLabel(v), vehicle } : null;
        })
        .filter((pick): pick is GarageQuickPick => pick !== null)
        .slice(0, 4),
    [garageVehicles],
  );

  const isQuickPickActive = useCallback(
    (pick: GarageQuickPick) => selected?.linkageTargetId === pick.vehicle.linkageTargetId,
    [selected],
  );

  return {
    selected,
    rehydrating,
    changeMakeId,
    resolveVehicle,
    changeVehicle,
    quickPicks,
    isQuickPickActive,
  };
}
