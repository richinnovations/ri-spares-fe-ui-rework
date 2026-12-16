'use client';

// src/features/vehicle-selector/hooks/useResolvedVehicleCard.ts
//
// View-model for the resolved-vehicle summary card: image lookup, spec tags,
// and save-to-garage (reusing the garage thunk; 409 = already saved).

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { getSession } from '@/lib/api/auth';
import { MODULES } from '@/lib/auth/modules';
import { useVehicleImage } from '@/features/shared/hooks/useVehicleImage';
import { addGarageVehicle, type GarageApiError } from '@/features/garage/store/garageSlice';
import type { SelectedVehicle } from '../types/vehicleSelector.types';
import { formatYearRange, selectedVehicleLabel } from '../utils/variantDisplay';

type SaveState = 'idle' | 'saving' | 'saved' | 'duplicate' | 'error' | 'signedOut';

export function useResolvedVehicleCard(vehicle: SelectedVehicle) {
  const dispatch = useAppDispatch();
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client read of localStorage session state, not a derived/cascading update.
    setIsLoggedIn(getSession('customer').loggedIn);
  }, []);

  // Reset transient save feedback when the vehicle changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- deliberate reset keyed on vehicle identity.
    setSaveState('idle');
  }, [vehicle.linkageTargetId]);

  const imageQuery = useVehicleImage(vehicle.makerName, vehicle.modelName);

  const title = selectedVehicleLabel(vehicle);
  const yearRange = formatYearRange(vehicle.yearFrom, vehicle.yearTo);

  const specTags = useMemo(
    () =>
      [
        yearRange || null,
        vehicle.powerHp !== null ? `${vehicle.powerHp} hp` : null,
        vehicle.cc !== null ? `${vehicle.cc} cc` : null,
        vehicle.constructionType,
      ].filter((tag): tag is string => Boolean(tag)),
    [yearRange, vehicle.powerHp, vehicle.cc, vehicle.constructionType],
  );

  const saveYear = vehicle.yearFrom ?? vehicle.yearTo;
  const canSave = saveYear !== null && saveState !== 'saving' && saveState !== 'saved';

  const save = useCallback(async () => {
    if (saveYear === null) return;
    if (!isLoggedIn) {
      setSaveState('signedOut');
      return;
    }
    setSaveState('saving');
    try {
      await dispatch(
        addGarageVehicle({
          makerName: vehicle.makerName,
          modelSeriesName: vehicle.modelName,
          variantDisplay: vehicle.variantName || undefined,
          year: saveYear,
          ktypeId: vehicle.ktypeId,
          linkageTargetId: vehicle.linkageTargetId,
          linkageTargetType: 'P',
          imageUrl: imageQuery.data?.image_url ?? undefined,
          entryMethod: 'RESOLVER',
        }),
      ).unwrap();
      setSaveState('saved');
    } catch (err) {
      const apiError = err as Partial<GarageApiError>;
      setSaveState(apiError.status === 409 ? 'duplicate' : 'error');
    }
  }, [dispatch, isLoggedIn, saveYear, vehicle, imageQuery.data]);

  return {
    title,
    specTags,
    ktypeId: vehicle.ktypeId,
    imageUrl: imageQuery.data?.image_url ?? null,
    save,
    canSave,
    saveState,
    loginPath: MODULES.customer.loginPath,
  };
}
