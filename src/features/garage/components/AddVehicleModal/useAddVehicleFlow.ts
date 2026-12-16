'use client';

// Step machine for the guided add-vehicle flow:
//   method → (vin | resolve | manual) → confirm
// VIN and resolve picks carry TecDoc identity into `pending`; manual entry is
// the explicit fallback. Confirm collects year (when unknown), an optional VIN
// attach and fuel type, then dispatches the add thunk. The server stamps the
// verification status — this hook only reports it back.

import { useCallback, useState } from 'react';
import { notifications } from '@mantine/notifications';
import { useAppDispatch } from '@/store/hooks';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type {
  ResolvedVehicle,
  VariantCandidate,
  VinSuggestion,
} from '@/features/search/types/resolver.types';
import { addGarageVehicle, type GarageApiError } from '../../store/garageSlice';
import type {
  CreateVehiclePayload,
  GarageFuelType,
  GarageVehicle,
} from '../../types/garage.types';

const text = UI_TEXT.account.garage;

export type AddVehicleStep = 'method' | 'vin' | 'resolve' | 'manual' | 'confirm';

/** Everything confirmed so far; `year` stays optional until the confirm step. */
export interface PendingVehicle extends Omit<CreateVehiclePayload, 'year'> {
  year?: number;
}

export interface ManualValues {
  makerName: string;
  modelSeriesName: string;
  variantDisplay: string;
  year: string;
  vinNumber: string;
}

const toNumber = (v: number | string | null | undefined): number | undefined => {
  if (v == null || v === '') return undefined; // Number('') === 0, not a year
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
};

export function useAddVehicleFlow(onClose: () => void) {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<AddVehicleStep>('method');
  const [pending, setPending] = useState<PendingVehicle | null>(null);
  /** VIN typed in the VIN step, carried into resolve/manual when decode missed. */
  const [carriedVin, setCarriedVin] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStep('method');
    setPending(null);
    setCarriedVin('');
    setSaving(false);
    setSaveError(null);
  }, []);

  const close = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  // --- step transitions ---------------------------------------------------

  const chooseVin = useCallback(() => setStep('vin'), []);
  const chooseResolve = useCallback(() => setStep('resolve'), []);
  const chooseManual = useCallback(() => setStep('manual'), []);
  const back = useCallback(() => {
    setSaveError(null);
    setStep((current) => (current === 'confirm' ? 'method' : 'method'));
  }, []);

  /** VIN decode candidate picked — full TecDoc identity, VIN attached. */
  const pickVinSuggestion = useCallback((s: VinSuggestion, vin: string) => {
    setPending({
      makerName: s.makeName ?? '',
      modelSeriesName: s.modelSeriesName ?? '',
      variantDisplay: s.variantName ?? undefined,
      year: toNumber(s.yearFrom) ?? undefined,
      vinNumber: vin,
      ktypeId: toNumber(s.kTypeId),
      linkageTargetId: toNumber(s.linkageTargetId),
      linkageTargetType: s.linkageTargetType ?? 'P',
      imageUrl: s.imageUrl ?? undefined,
      entryMethod: 'VIN',
    });
    setStep('confirm');
  }, []);

  /** /parse-query SUCCESS vehicle confirmed. */
  const pickResolvedVehicle = useCallback((v: ResolvedVehicle) => {
    setPending({
      makerName: v.maker_name ?? '',
      modelSeriesName: v.model_series_name ?? '',
      variantDisplay: v.variant_display ?? undefined,
      year: toNumber(v.year) ?? toNumber(v.year_from),
      vinNumber: carriedVin || undefined,
      ktypeId: toNumber(v.ktype_id),
      linkageTargetId: toNumber(v.linkage_target_id),
      linkageTargetType: v.linkage_target_type ?? 'P',
      imageUrl: v.image_url ?? undefined,
      entryMethod: 'RESOLVER',
    });
    setStep('confirm');
  }, [carriedVin]);

  /** SELECT_VARIANT candidate picked. */
  const pickVariantCandidate = useCallback((c: VariantCandidate, year?: number) => {
    setPending({
      makerName: c.maker_name ?? '',
      modelSeriesName: c.model_series_name ?? '',
      variantDisplay: c.variant_display ?? undefined,
      year,
      vinNumber: carriedVin || undefined,
      ktypeId: toNumber(c.ktype_id),
      linkageTargetId: toNumber(c.linkage_target_id),
      linkageTargetType: c.linkage_target_type ?? 'P',
      imageUrl: c.image_url ?? undefined,
      entryMethod: 'RESOLVER',
    });
    setStep('confirm');
  }, [carriedVin]);

  /** Manual fallback submitted (already rule-validated by useValidatedForm). */
  const submitManual = useCallback((values: ManualValues) => {
    setPending({
      makerName: values.makerName.trim(),
      modelSeriesName: values.modelSeriesName.trim(),
      variantDisplay: values.variantDisplay.trim() || undefined,
      year: toNumber(values.year),
      vinNumber: values.vinNumber.trim().toUpperCase() || carriedVin || undefined,
      entryMethod: 'MANUAL',
    });
    setStep('confirm');
  }, [carriedVin]);

  // --- confirm-step edits -------------------------------------------------

  const setYear = useCallback((year: number | undefined) => {
    setPending((p) => (p ? { ...p, year } : p));
  }, []);

  const attachVin = useCallback((vin: string) => {
    setPending((p) => (p ? { ...p, vinNumber: vin.trim().toUpperCase() || undefined } : p));
  }, []);

  const setFuelType = useCallback((fuelType: GarageFuelType | undefined) => {
    setPending((p) => (p ? { ...p, fuelType } : p));
  }, []);

  // --- save ---------------------------------------------------------------

  const save = useCallback(async () => {
    if (!pending || pending.year == null) return;
    setSaving(true);
    setSaveError(null);
    try {
      const created: GarageVehicle = await dispatch(
        addGarageVehicle({ ...pending, year: pending.year }),
      ).unwrap();
      notifications.show({
        color: created.verificationStatus === 'MISMATCH' ? 'yellow' : 'green',
        message:
          created.verificationStatus === 'MISMATCH'
            ? text.addFlow.confirm.mismatchWarning
            : `${created.makerName} ${created.modelSeriesName} added to your garage.`,
      });
      close();
    } catch (err) {
      const apiError = err as Partial<GarageApiError>;
      if (apiError.status === 409) {
        setSaveError(
          pending.vinNumber ? text.addFlow.errors.vinDuplicate : text.addFlow.errors.duplicate,
        );
      } else {
        setSaveError(apiError.message || text.addFlow.errors.addFallback);
      }
    } finally {
      setSaving(false);
    }
  }, [pending, dispatch, close]);

  return {
    step,
    pending,
    carriedVin,
    setCarriedVin,
    saving,
    saveError,
    chooseVin,
    chooseResolve,
    chooseManual,
    back,
    pickVinSuggestion,
    pickResolvedVehicle,
    pickVariantCandidate,
    submitManual,
    setYear,
    attachVin,
    setFuelType,
    save,
    close,
  };
}

export type UseAddVehicleFlow = ReturnType<typeof useAddVehicleFlow>;
