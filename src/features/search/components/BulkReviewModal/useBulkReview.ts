'use client';
// Logic for the bulk-search review modal: parse the uploaded file into items,
// run the real bulk search, expose per-item results + summary for the view.

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { searchService } from '../../services/searchService';
import type { BulkSearchItemResult, BulkSearchSummary } from '../../types/searchTypes';
import { parseBulkFile } from './bulkFileParser';

export type BulkReviewPhase = 'parsing' | 'ready' | 'searching' | 'done' | 'error';

export function useBulkReview(file: File | null, isOpen: boolean) {
  const router = useRouter();
  const [phase, setPhase] = useState<BulkReviewPhase>('parsing');
  const [items, setItems] = useState<string[]>([]);
  const [results, setResults] = useState<BulkSearchItemResult[]>([]);
  const [summary, setSummary] = useState<BulkSearchSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Parse whenever a (re)opened modal has a file.
  useEffect(() => {
    if (!isOpen || !file) return;
    let cancelled = false;
    setPhase('parsing');
    setResults([]);
    setSummary(null);
    setError(null);

    parseBulkFile(file)
      .then((parsed) => {
        if (cancelled) return;
        setItems(parsed);
        setPhase('ready');
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Could not read the file.');
        setPhase('error');
      });

    return () => {
      cancelled = true;
    };
  }, [file, isOpen]);

  const runSearch = useCallback(async () => {
    if (!items.length) return;
    setPhase('searching');
    setError(null);
    try {
      const res = await searchService.searchBulk(items);
      setResults(res.results);
      setSummary(res.summary);
      setPhase('done');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Bulk search failed. Please try again.');
      setPhase('error');
    }
  }, [items]);

  /** Open the full results page for one row (same session continues there). */
  const viewItem = useCallback(
    (item: BulkSearchItemResult) => {
      // VIN rows use vin mode so the results-page picker settles candidates
      // client-side (semantic mode would text-refine, which can't narrow a VIN).
      const isVin = /^[A-HJ-NPR-Z0-9]{17}$/i.test(item.input.trim());
      const params = new URLSearchParams({ q: item.input, mode: isVin ? 'vin' : 'semantic' });
      if (item.sessionToken) params.set('st', item.sessionToken);
      router.push(`/search?${params.toString()}`);
    },
    [router],
  );

  return { phase, items, results, summary, error, runSearch, viewItem };
}
