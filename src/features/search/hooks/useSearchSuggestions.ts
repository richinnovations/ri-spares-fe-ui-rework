'use client';

import { useEffect, useState } from 'react';
import { searchService } from '@/features/search/services/searchService';

/**
 * Debounced live suggestions. Mirrors the legacy bar's rule: only fetch for >2 chars and
 * never in BULK mode. Returns plain `string[]` (the service's current shape).
 */
export function useSearchSuggestions(term: string, mode: string) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = term.trim();
    if (mode === 'BULK' || trimmed.length <= 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const result = await searchService.getSuggestions(trimmed, 10);
        setSuggestions(Array.isArray(result) ? result : []);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(handle);
  }, [term, mode]);

  return { suggestions, loading };
}
