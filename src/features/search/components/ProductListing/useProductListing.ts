'use client';

// The listing page's single logic surface: everything is read from Redux via
// memoized selectors and mutated via dispatched actions/thunks. Only viewport
// ephemera (filter drawer, success toast) stay local.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectActiveFilterChips,
  selectFacets,
  selectFilteredSections,
  selectListingFilters,
  selectListingSort,
  selectResultCount,
  selectSearchState,
  selectSectionedResults,
  selectVehicleMatches,
} from '@/store/modules/search/selectors';
import {
  clearFilters,
  clearSearch,
  removeFilterChip,
  selectVehicleCandidate,
  setIncludeOutOfStock,
  setSortOrder,
  toggleFilterValue,
} from '@/store/modules/search/slice';
import { performSearch } from '@/store/modules/search/extra-reducers';
import { addToCartSmart } from '@/store/modules/cart/thunks';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { buildCandidateSettleTarget } from '../../utils/vehicleContext';
import type { FilterGroup, ListingCard, ListingSort } from '../../types/listing.types';
import type { VehicleCandidate } from '../../types/searchTypes';

export interface UseProductListingArgs {
  onSearch?: (query: string, mode: string, sessionToken?: string, vc?: string) => void;
}

export function useProductListing({ onSearch }: UseProductListingArgs) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const search = useAppSelector(selectSearchState);
  const vehicleMatches = useAppSelector(selectVehicleMatches);
  const rawSections = useAppSelector(selectSectionedResults);
  const sections = useAppSelector(selectFilteredSections);
  const facets = useAppSelector(selectFacets);
  const filters = useAppSelector(selectListingFilters);
  const chips = useAppSelector(selectActiveFilterChips);
  const sortOrder = useAppSelector(selectListingSort);
  const resultCount = useAppSelector(selectResultCount);

  // Viewport ephemera — deliberately NOT in Redux.
  const [isFilterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [refineDismissed, setRefineDismissed] = useState(false);
  const [toast, setToast] = useState<{ title: string; hint?: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // A new search run gets a fresh chance to show the refinement modal
  // ("adjust state during render" — no effect, no cascading re-render).
  const [prevStatus, setPrevStatus] = useState(search.status);
  if (prevStatus !== search.status) {
    setPrevStatus(search.status);
    if (search.status === 'LOADING') setRefineDismissed(false);
  }

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const hasPrimaries =
    !!rawSections.exactMatch ||
    rawSections.compatible.length > 0 ||
    rawSections.oemEquivalents.length > 0 ||
    rawSections.aftermarket.length > 0;

  const addToCart = useCallback(
    async (card: ListingCard) => {
      const result = await dispatch(addToCartSmart(card));
      if (addToCartSmart.fulfilled.match(result) && result.payload === 'added') {
        // OOS adds get the quote hint — the cart's Request-a-Quote path prices them.
        setToast({
          title: card.title,
          hint: card.inStock ? undefined : UI_TEXT.searchResults.listing.addedOosHint,
        });
        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), card.inStock ? 3000 : 5000);
      }
      // 'redirected' shows its own notification; rejection surfaces via the
      // thunk's rejectWithValue → global error handling is intentionally quiet
      // here, matching the legacy inline notification:
      if (addToCartSmart.rejected.match(result) && result.payload) {
        setToast(null);
      }
      return result;
    },
    [dispatch],
  );

  const performVinPartsSearch = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      dispatch(performSearch({ query: trimmed, mode: 'vin_parts' }));
    },
    [dispatch],
  );

  // SESSION_ENDED: back to the landing hero with a clean slate. Clearing Redux
  // alone is not enough — the /search page re-dispatches from URL params, so
  // navigating away (replace, so Back doesn't re-trigger) is what breaks the loop.
  const startNewSearch = useCallback(() => {
    dispatch(clearSearch());
    router.replace('/');
  }, [dispatch, router]);

  const handleRefine = useCallback(
    (refinedQuery: string) => {
      setRefineDismissed(false);
      onSearch?.(refinedQuery, search.mode || 'semantic', search.sessionToken ?? undefined);
    },
    [onSearch, search.mode, search.sessionToken],
  );

  // VIN flows settle client-side (guided parts flow). Semantic picks settle
  // by TecDoc id via a follow-up search — never by appending text to the
  // query (that produced the runaway "Bmw 3 (E30) 315 ×N" loop).
  const settleSemanticCandidate = useCallback(
    (candidate: VehicleCandidate) => {
      const target = buildCandidateSettleTarget(candidate, {
        originalQuery: search.originalQuery,
        query: search.query,
        mode: search.mode || 'semantic',
        sessionToken: search.sessionToken,
      });
      if (target) onSearch?.(target.q, target.mode, target.st, target.vc);
    },
    [onSearch, search.originalQuery, search.query, search.mode, search.sessionToken],
  );

  const pickVehicleCandidate =
    search.mode === 'vin' || search.mode === 'vin_parts'
      ? (candidate: VehicleCandidate) => dispatch(selectVehicleCandidate(candidate))
      : search.mode === 'semantic'
        ? settleSemanticCandidate
        : undefined;

  const displayTitle =
    search.originalQuery ||
    search.query ||
    (vehicleMatches[0]
      ? [vehicleMatches[0].yearFrom, vehicleMatches[0].makeName, vehicleMatches[0].modelName]
          .filter(Boolean)
          .join(' ')
      : '');

  return {
    status: search.status,
    mode: search.mode,
    query: search.query,
    clarification: search.clarification,
    displayTitle,
    vehicleMatches,
    rawSections,
    sections,
    hasPrimaries,
    facets,
    filters,
    chips,
    sortOrder,
    resultCount,

    refineDismissed,
    dismissRefine: () => setRefineDismissed(true),
    handleRefine,
    pickVehicleCandidate,

    terminalMessage: search.terminalMessage,
    aiAssist: search.aiAssist,
    startNewSearch,

    toggleFilter: (group: FilterGroup, value: string) =>
      dispatch(toggleFilterValue({ group, value })),
    setIncludeOutOfStock: (value: boolean) => dispatch(setIncludeOutOfStock(value)),
    removeChip: (group: FilterGroup, value: string) =>
      dispatch(removeFilterChip({ group, value })),
    clearAllFilters: () => dispatch(clearFilters()),
    setSort: (value: ListingSort) => dispatch(setSortOrder(value)),

    addToCart,
    performVinPartsSearch,

    isFilterDrawerOpen,
    openFilters: () => setFilterDrawerOpen(true),
    closeFilters: () => setFilterDrawerOpen(false),

    toast,
    dismissToast: () => setToast(null),
  };
}

export type ProductListingVm = ReturnType<typeof useProductListing>;
