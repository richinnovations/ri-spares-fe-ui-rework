'use client';

// src/features/vehicle-selector/hooks/useVehicleSelector.ts
//
// All state + data logic for the Make → Model → Year → Variant cascade. Variants are
// fetched once per (make, model) WITHOUT the year param; year narrowing is client-side
// so switching year costs no network call.

import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { qk } from '@/lib/api/queryKeys';
import type { ComboboxOption } from '@/components/ui';
import { vehicleSelectorService } from '../services/vehicleSelectorService';
import type { SelectedVehicle } from '../types/vehicleSelector.types';
import { toSelectedVehicle, variantDescription, variantMatchesYear } from '../utils/variantDisplay';

// Catalog data only changes on an apresolver revision bump — cache generously.
const SELECTOR_STALE_TIME = 30 * 60_000;

interface UseVehicleSelectorArgs {
  onResolved: (vehicle: SelectedVehicle) => void;
  /** Pre-select a make (used by "Change" to reopen the cascade in place). */
  initialMakeId?: number | null;
}

export function useVehicleSelector({ onResolved, initialMakeId = null }: UseVehicleSelectorArgs) {
  const [makeId, setMakeId] = useState<number | null>(initialMakeId);
  const [bucketKey, setBucketKey] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);

  const makesQuery = useQuery({
    queryKey: qk.resolver.selectorMakes(),
    queryFn: ({ signal }) => vehicleSelectorService.getMakes(signal),
    staleTime: SELECTOR_STALE_TIME,
    meta: { suppressGlobalError: true },
  });

  const modelsQuery = useQuery({
    queryKey: qk.resolver.selectorModels(makeId ?? -1),
    queryFn: ({ signal }) => vehicleSelectorService.getModels(makeId as number, signal),
    enabled: makeId !== null,
    staleTime: SELECTOR_STALE_TIME,
    meta: { suppressGlobalError: true },
  });

  const variantsQuery = useQuery({
    queryKey: qk.resolver.selectorVariants(makeId ?? -1, bucketKey ?? ''),
    queryFn: ({ signal }) =>
      vehicleSelectorService.getVariants(makeId as number, bucketKey as string, signal),
    enabled: makeId !== null && bucketKey !== null,
    staleTime: SELECTOR_STALE_TIME,
    meta: { suppressGlobalError: true },
  });

  const makes = useMemo(() => makesQuery.data?.makes ?? [], [makesQuery.data]);
  const models = useMemo(() => modelsQuery.data?.models ?? [], [modelsQuery.data]);
  const allVariants = useMemo(() => variantsQuery.data?.variants ?? [], [variantsQuery.data]);

  const makeOptions: ComboboxOption[] = useMemo(
    () =>
      makes.map((make) => ({
        value: String(make.makeId),
        label: make.name,
        thumbSrc: make.logoUrl,
      })),
    [makes],
  );

  const modelOptions: ComboboxOption[] = useMemo(
    () =>
      models.map((model) => ({
        value: model.bucketKey,
        label: model.displayName,
        description:
          [
            model.yearFrom !== null || model.yearTo !== null
              ? `${model.yearFrom ?? '…'}–${model.yearTo ?? 'present'}`
              : null,
            model.seriesCount > 1 ? `${model.seriesCount} series` : null,
          ]
            .filter(Boolean)
            .join(' · ') || undefined,
      })),
    [models],
  );

  const yearOptions: ComboboxOption[] = useMemo(
    () =>
      (variantsQuery.data?.years ?? [])
        .slice()
        .sort((a, b) => b - a)
        .map((y) => ({ value: String(y), label: String(y) })),
    [variantsQuery.data],
  );

  const filteredVariants = useMemo(
    () => allVariants.filter((variant) => variantMatchesYear(variant, year)),
    [allVariants, year],
  );

  const variantOptions: ComboboxOption[] = useMemo(
    () =>
      filteredVariants.map((variant) => ({
        value: String(variant.linkageTargetId),
        label: variant.name,
        description: variantDescription(variant),
        leftIcon: 'car' as const,
      })),
    [filteredVariants],
  );

  const pickMake = useCallback((value: string | null) => {
    setMakeId(value === null ? null : Number(value));
    setBucketKey(null);
    setYear(null);
  }, []);

  const pickModel = useCallback((value: string | null) => {
    setBucketKey(value);
    setYear(null);
  }, []);

  const pickYear = useCallback((value: string | null) => {
    setYear(value === null ? null : Number(value));
  }, []);

  const pickVariant = useCallback(
    (value: string | null) => {
      if (value === null) return;
      const variant = filteredVariants.find((v) => String(v.linkageTargetId) === value);
      if (!variant) return;
      const makerName = makes.find((m) => m.makeId === makeId)?.name ?? '';
      const modelName = variantsQuery.data?.displayName ?? bucketKey ?? '';
      onResolved(toSelectedVehicle(variant, makeId, makerName, modelName));
    },
    [filteredVariants, makes, makeId, bucketKey, variantsQuery.data, onResolved],
  );

  return {
    makeId,
    bucketKey,
    year,
    makeOptions,
    modelOptions,
    yearOptions,
    variantOptions,
    pickMake,
    pickModel,
    pickYear,
    pickVariant,
    makesLoading: makesQuery.isLoading,
    modelsLoading: modelsQuery.isLoading,
    variantsLoading: variantsQuery.isLoading,
    makesError: makesQuery.isError,
    retryMakes: makesQuery.refetch,
    variantCount: filteredVariants.length,
  };
}
