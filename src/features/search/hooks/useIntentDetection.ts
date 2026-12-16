'use client';

import { useMemo } from 'react';
import { autoDetectMode, type ExtendedSearchModeId } from '@/features/search/utils/intentAnalyzer';

/**
 * Classifies the current query (VIN / part number / smart / invalid-multiple-VIN) so the UI
 * can reflect the detected mode and drive the [VIN]/[PART #] quick-tag active states.
 */
export function useIntentDetection(term: string): ExtendedSearchModeId {
  return useMemo(() => {
    if (!term.trim()) return 'SEMANTIC';
    return autoDetectMode(term);
  }, [term]);
}
