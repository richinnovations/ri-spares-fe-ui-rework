'use client';

import { useMemo, useState } from 'react';
import { useResolveVehicle, useResolveByVin } from '@/features/search/hooks/useResolver';
import { useCheckCompatibility } from '../../../hooks/useCheckCompatibility';
import type { CompatibilityEntry, FitmentVerdict, VehicleContext } from '../../../types/product.types';
import {
  candidateFromVehicleContext,
  candidatesFromParseResult,
  candidatesFromVinResponse,
  evaluateFitment,
  vehicleRefFromParseResult,
  vehicleRefFromVehicleContext,
  vehicleRefFromVinResponse,
  verdictFromServer,
} from '../../../utils/fitment.utils';

export type FitmentTab = 'smart' | 'vin';

export interface UseFitmentCheckArgs {
  partNumber: string;
  compatibility: CompatibilityEntry[];
  vehicleContext: VehicleContext | null;
}

/**
 * Fitment verdict for the PDP checker. The resolver identifies the vehicle;
 * when it yields canonical TecDoc ids the verdict comes from the server's
 * pipeline check-compatibility (TecDoc/cache oracle). Without ids — or when
 * the pipeline is degraded — the legacy client-side fuzzy matcher answers.
 * A vehicle handed off from a vehicle-scoped search pre-populates the verdict.
 */
export function useFitmentCheck({ partNumber, compatibility, vehicleContext }: UseFitmentCheckArgs) {
  const [tab, setTab] = useState<FitmentTab>('smart');
  const [input, setInput] = useState('');
  // Locked-in query text — resolver queries only run after an explicit submit.
  const [submitted, setSubmitted] = useState('');

  const smartQuery = useResolveVehicle(submitted, tab === 'smart' && !!submitted);
  const vinQuery = useResolveByVin(submitted, tab === 'vin' && !!submitted);

  const activeQuery = tab === 'smart' ? smartQuery : vinQuery;

  // Canonical vehicle ref for the pipeline check — from the active resolver
  // result after a submit, else from the handed-off vehicle context.
  const vehicleRef = useMemo(() => {
    if (submitted) {
      if (tab === 'smart' && smartQuery.data) return vehicleRefFromParseResult(smartQuery.data);
      if (tab === 'vin' && vinQuery.data) return vehicleRefFromVinResponse(vinQuery.data);
      return null;
    }
    return vehicleRefFromVehicleContext(vehicleContext);
  }, [submitted, tab, smartQuery.data, vinQuery.data, vehicleContext]);

  const compatQuery = useCheckCompatibility(partNumber, vehicleRef, vehicleRef !== null);

  const verdict: FitmentVerdict | null = useMemo(() => {
    const pipeline =
      vehicleRef && compatQuery.data
        ? verdictFromServer(compatQuery.data, vehicleRef.label ?? submitted)
        : null;
    // A definitive pipeline verdict is authoritative. An indefinite one
    // (unknown part/vehicle) only stands when the local matcher can't do
    // better — internal marketplace part numbers are unknown to TecDoc, but
    // the product's own compatibility list may still answer.
    if (pipeline && pipeline.status !== 'unknown') return pipeline;
    if (vehicleRef && compatQuery.isFetching) return null; // still checking

    // Degraded / id-less path: the legacy client-side fuzzy matcher.
    const local: FitmentVerdict | null = (() => {
      if (submitted) {
        if (activeQuery.isError) {
          return { status: 'unknown', vehicleLabel: submitted, source: 'local' };
        }
        if (tab === 'smart' && smartQuery.data) {
          const { candidates, message } = candidatesFromParseResult(smartQuery.data);
          return { ...evaluateFitment(candidates, compatibility, message), source: 'local' };
        }
        if (tab === 'vin' && vinQuery.data) {
          const { candidates, message } = candidatesFromVinResponse(vinQuery.data);
          return { ...evaluateFitment(candidates, compatibility, message), source: 'local' };
        }
        return null; // still resolving
      }
      if (vehicleContext) {
        return {
          ...evaluateFitment([candidateFromVehicleContext(vehicleContext)], compatibility),
          source: 'local',
        };
      }
      return null;
    })();

    if (local && local.status !== 'unknown') return local;
    return pipeline ?? local;
  }, [
    vehicleRef,
    compatQuery.data,
    compatQuery.isFetching,
    submitted,
    tab,
    activeQuery.isError,
    smartQuery.data,
    vinQuery.data,
    compatibility,
    vehicleContext,
  ]);

  const changeTab = (next: string) => {
    setTab(next as FitmentTab);
    setSubmitted('');
  };

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (trimmed) setSubmitted(trimmed);
  };

  const searchQuery = submitted || input.trim();

  return {
    tab,
    changeTab,
    input,
    setInput,
    submit,
    verdict,
    isChecking:
      (!!submitted && activeQuery.isFetching) || (vehicleRef !== null && compatQuery.isFetching),
    searchHref: searchQuery ? `/search?q=${encodeURIComponent(searchQuery)}&mode=semantic` : null,
  };
}
