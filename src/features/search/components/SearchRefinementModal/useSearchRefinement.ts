'use client';
// Logic for the "which version?" refinement modal: reads the backend's
// clarification + vehicleCandidates from Redux and builds the refined query
// the search session resubmits (the backend merges it with the prior turn's
// text via its multi-turn session context).

import { useMemo, useState } from 'react';
import { useAppSelector } from '@/store/hooks';
import {
  selectSearchClarification,
  selectVehicleCandidates,
  selectSearchState,
} from '@/store/modules/search/selectors';
import type { VehicleCandidate } from '../../types/searchTypes';

export interface UseSearchRefinementArgs {
  /** Called with the refined query when the user picks a candidate/suggestion. */
  onRefine: (refinedQuery: string) => void;
  /**
   * VIN flow: when provided, picking a candidate settles the vehicle directly
   * (client-side selection) instead of resubmitting a refined text query.
   */
  onPickVehicle?: (candidate: VehicleCandidate) => void;
}

// Candidate label/discriminator helpers moved to the shared utils (also used
// by the garage add-vehicle flow); re-exported here for existing importers.
export {
  candidateFacetLine,
  candidateYearLabel,
  candidateDiscriminator,
} from '@/features/shared/utils/vehicleCandidates';

import { candidateDiscriminator } from '@/features/shared/utils/vehicleCandidates';

export function useSearchRefinement({ onRefine, onPickVehicle }: UseSearchRefinementArgs) {
  const clarification = useAppSelector(selectSearchClarification);
  const candidates = useAppSelector(selectVehicleCandidates);
  const { query, originalQuery } = useAppSelector(selectSearchState);
  const [freeText, setFreeText] = useState('');

  const baseQuery = originalQuery || query;

  const heading = useMemo(() => {
    if (clarification?.message) return clarification.message;
    return candidates.length > 0
      ? 'Which version of your vehicle?'
      : 'Tell us a bit more about your vehicle';
  }, [clarification, candidates.length]);

  /** User clicked one of the backend's variant candidates. */
  const pickCandidate = (candidate: VehicleCandidate) => {
    const canSettle = candidate.linkageTargetId != null || candidate.ktypeId != null;
    if (onPickVehicle && canSettle) {
      // The candidate carries exact TecDoc ids — settle it directly rather
      // than round-tripping a refined text query.
      onPickVehicle(candidate);
      return;
    }
    const refined = `${baseQuery} ${candidateDiscriminator(candidate)}`.trim();
    onRefine(refined);
  };

  /** User clicked a clarification suggestion chip (make/model/engine string). */
  const pickSuggestion = (suggestion: string) => {
    onRefine(`${baseQuery} ${suggestion}`.trim());
  };

  /** User typed the missing detail themselves. */
  const submitFreeText = () => {
    const value = freeText.trim();
    if (!value) return;
    onRefine(`${baseQuery} ${value}`.trim());
    setFreeText('');
  };

  return {
    heading,
    baseQuery,
    clarification,
    candidates,
    freeText,
    setFreeText,
    pickCandidate,
    pickSuggestion,
    submitFreeText,
  };
}
