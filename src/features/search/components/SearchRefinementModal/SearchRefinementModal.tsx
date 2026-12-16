'use client';
// "Which version?" refinement modal — renders the backend's real
// clarification + vehicleCandidates payload (no local vehicle catalogue).
// Picking a candidate/suggestion resubmits the search with the discriminating
// text appended; the backend session merges it with the previous turn.

import { FaTimes, FaSearch } from 'react-icons/fa';
import type { VehicleCandidate } from '../../types/searchTypes';
import {
  candidateFacetLine,
  candidateYearLabel,
  useSearchRefinement,
} from './useSearchRefinement';
import styles from './SearchRefinementModal.module.scss';

export interface SearchRefinementModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Resubmit the search with the refined query (same session). */
  onRefine: (refinedQuery: string) => void;
  /** VIN flow: settle a candidate directly instead of refining by text. */
  onPickVehicle?: (candidate: VehicleCandidate) => void;
}

function CandidateCard({
  candidate,
  onPick,
}: {
  candidate: VehicleCandidate;
  onPick: (candidate: VehicleCandidate) => void;
}) {
  const makeModel = [candidate.makerName, candidate.modelSeriesName].filter(Boolean).join(' ');
  const years = candidateYearLabel(candidate);
  const facets = candidateFacetLine(candidate);

  return (
    <button type="button" className={styles.candidateCard} onClick={() => onPick(candidate)}>
      <span className={styles.candidateTitle}>{candidate.variantDisplay}</span>
      {makeModel && <span className={styles.candidateMakeModel}>{makeModel}</span>}
      <span className={styles.candidateMeta}>
        {years && <span>{years}</span>}
        {facets && <span>{facets}</span>}
      </span>
    </button>
  );
}

export default function SearchRefinementModal({
  isOpen,
  onClose,
  onRefine,
  onPickVehicle,
}: SearchRefinementModalProps) {
  const {
    heading,
    baseQuery,
    clarification,
    candidates,
    freeText,
    setFreeText,
    pickCandidate,
    pickSuggestion,
    submitFreeText,
  } = useSearchRefinement({ onRefine, onPickVehicle });

  if (!isOpen) return null;

  const suggestions = clarification?.suggestions ?? [];
  const placeholder =
    clarification?.requiredFields[0]?.examples[0] != null
      ? `e.g. ${clarification.requiredFields[0].examples[0]}`
      : 'Add engine size, year or trim…';

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={heading}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.heading}>{heading}</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close refinement"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {baseQuery && <p className={styles.queryEcho}>Searching: “{baseQuery}”</p>}

        {candidates.length > 0 && (
          <div className={styles.candidateGrid}>
            {candidates.map((candidate) => (
              <CandidateCard
                key={`${candidate.linkageTargetId}-${candidate.variantDisplay}`}
                candidate={candidate}
                onPick={pickCandidate}
              />
            ))}
          </div>
        )}

        {candidates.length === 0 && suggestions.length > 0 && (
          <div className={styles.suggestionRow}>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={styles.suggestionChip}
                onClick={() => pickSuggestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div className={styles.freeTextRow}>
          <input
            className={styles.freeTextInput}
            value={freeText}
            placeholder={placeholder}
            onChange={(e) => setFreeText(e.currentTarget.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitFreeText()}
            aria-label="Add more vehicle details"
          />
          <button
            type="button"
            className={styles.freeTextSubmit}
            onClick={submitFreeText}
            disabled={!freeText.trim()}
            aria-label="Refine search"
          >
            <FaSearch size={16} />
          </button>
        </div>

        {candidates.length > 0 && (
          <p className={styles.truncatedNote}>
            Pick your exact version, or add the engine size / body style above to narrow it down.
          </p>
        )}
      </div>
    </div>
  );
}
