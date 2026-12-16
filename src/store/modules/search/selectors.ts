import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../../index';
import { isVehicleResult } from './slice';
import type { MappedProduct } from '@/features/search/services/searchService';
import {
  applyFilters,
  applySort,
  buildChips,
  buildFacets,
  buildSections,
} from '@/features/search/utils/sectioning';

export const selectSearchState = (state: RootState) => state.search;
export const selectSearchResults = (state: RootState) => state.search.results;
export const selectSearchStatus = (state: RootState) => state.search.status;
export const selectSearchQuery = (state: RootState) => state.search.query;
export const selectSessionToken = (state: RootState) => state.search.sessionToken;
export const selectSearchClarification = (state: RootState) => state.search.clarification;
export const selectVehicleCandidates = (state: RootState) => state.search.vehicleCandidates;
export const selectListingFilters = (state: RootState) => state.search.filters;
export const selectListingSort = (state: RootState) => state.search.sortOrder;

// ── Memoized listing derivations (formerly useMemos in useSearchState) ───────

export const selectPrimaryProducts = createSelector([selectSearchResults], (results) =>
  results.filter((r): r is MappedProduct => !isVehicleResult(r)),
);

export const selectVehicleMatches = createSelector([selectSearchResults], (results) =>
  results.filter(isVehicleResult).filter((r) => !!(r.vin || r.makeName || r.modelName)),
);

/** Raw sections straight from the backend data (pre-filter). */
export const selectSectionedResults = createSelector([selectPrimaryProducts], buildSections);

/** Filter options derived from the live result set. */
export const selectFacets = createSelector([selectPrimaryProducts], buildFacets);

/** What the page renders: sections → filters → sort. */
export const selectFilteredSections = createSelector(
  [selectSectionedResults, selectListingFilters, selectListingSort],
  (sections, filters, sort) => applySort(applyFilters(sections, filters), sort),
);

export const selectActiveFilterChips = createSelector([selectListingFilters], buildChips);

export const selectResultCount = createSelector(
  [selectFilteredSections],
  (s) =>
    (s.exactMatch ? 1 : 0) + s.compatible.length + s.oemEquivalents.length + s.aftermarket.length,
);
