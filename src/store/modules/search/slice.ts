import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { performSearch } from './extra-reducers';
import type { MappedProduct } from '@/features/search/services/searchService';
import type {
  AiAssistInfo,
  SearchClarification,
  SearchMode,
  SearchUiStatus,
  VehicleCandidate,
  VinSearchResult,
} from '@/features/search/types/searchTypes';
import type {
  FilterGroup,
  ListingFilters,
  ListingSort,
} from '@/features/search/types/listing.types';
import { DEFAULT_FILTERS } from '@/features/search/utils/sectioning';

/** A vehicle merged into the results list, tagged so selectors can split it out. */
export type TaggedVehicleResult = VinSearchResult & { isVehicle: true };

/** One entry of the merged results list (vehicles first, then products). */
export type SearchResultItem = TaggedVehicleResult | MappedProduct;

/** Type guard shared by the selectors (vehicles always carry the tag/VIN). */
export const isVehicleResult = (r: SearchResultItem): r is TaggedVehicleResult =>
  'isVehicle' in r || ('vin' in r && !!r.vin);

interface SearchState {
  query: string;
  originalQuery: string;
  results: SearchResultItem[];
  status: SearchUiStatus;
  error: string | null;
  mode: SearchMode;
  sessionToken: string | null;
  clarification: SearchClarification | null;
  /** "Which version?" candidates from the backend (NEED_MORE_INFO). */
  vehicleCandidates: VehicleCandidate[];
  /** Backend confidence for the whole response (hero "Exact Match" context). */
  confidenceScore: number | null;
  /** Server's terminal message when the session ended (round cap reached). */
  terminalMessage: string | null;
  /** LLM-assist outcome accompanying SESSION_ENDED. */
  aiAssist: AiAssistInfo | null;

  // Listing UI state (sectioned layout — no pagination/view toggle).
  filters: ListingFilters;
  sortOrder: ListingSort;
  bookmarked: Record<string, boolean>;
}

const initialState: SearchState = {
  query: '',
  originalQuery: '',
  results: [],
  status: 'IDLE',
  error: null,
  mode: 'text',
  sessionToken: null,
  clarification: null,
  vehicleCandidates: [],
  confidenceScore: null,
  terminalMessage: null,
  aiAssist: null,

  filters: DEFAULT_FILTERS,
  sortOrder: 'best',
  bookmarked: {},
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
    },
    setResults: (state, action: PayloadAction<SearchResultItem[]>) => {
      state.results = action.payload;
      state.status = 'SUCCEEDED';
    },
    /** Toggle one value inside a multi-select filter group. */
    toggleFilterValue: (
      state,
      action: PayloadAction<{ group: FilterGroup; value: string }>,
    ) => {
      const { group, value } = action.payload;
      const list = state.filters[group];
      state.filters[group] = list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value];
    },
    setIncludeOutOfStock: (state, action: PayloadAction<boolean>) => {
      state.filters.includeOutOfStock = action.payload;
    },
    /** × on an active-filter chip. */
    removeFilterChip: (
      state,
      action: PayloadAction<{ group: FilterGroup; value: string }>,
    ) => {
      const { group, value } = action.payload;
      state.filters[group] = state.filters[group].filter((v) => v !== value);
    },
    clearFilters: (state) => {
      state.filters = DEFAULT_FILTERS;
      state.sortOrder = 'best';
    },
    setSortOrder: (state, action: PayloadAction<ListingSort>) => {
      state.sortOrder = action.payload;
    },
    toggleBookmark: (state, action: PayloadAction<string>) => {
      state.bookmarked[action.payload] = !state.bookmarked[action.payload];
    },
    /** Logout wipes personal artifacts (dispatched by the auth listener). */
    clearBookmarks: (state) => {
      state.bookmarked = {};
    },
    /**
     * User picked one of the backend's "which vehicle?" candidates (VIN flow).
     * Settles the vehicle client-side: the results page then shows the guided
     * "search parts for your vehicle" flow, and the next vin_parts search
     * carries this vehicle's TecDoc ids as vehicleContext.
     */
    selectVehicleCandidate: (state, action: PayloadAction<VehicleCandidate>) => {
      const c = action.payload;
      // The searched VIN lives in the query text (bare or VIN:[…]-prefixed).
      const source = state.originalQuery || state.query;
      const vin =
        source.match(/VIN:\[([A-HJ-NPR-Z0-9]{5,17})\]/i)?.[1] ??
        source.match(/\b[A-HJ-NPR-Z0-9]{17}\b/)?.[0] ??
        '';
      const vehicle: TaggedVehicleResult = {
        id: `kt-${c.ktypeId ?? c.linkageTargetId}`,
        vin: vin.toUpperCase(),
        makeId: c.makerId ?? 0,
        makeName: c.makerName ?? '',
        modelId: c.modelSeriesId ?? 0,
        modelName: c.modelSeriesName ?? '',
        engineCode: c.variantDisplay,
        yearFrom: c.yearFrom != null ? String(c.yearFrom) : '',
        yearTo: c.yearTo != null ? String(c.yearTo) : null,
        ktypeId: c.ktypeId,
        linkageTargetId: c.linkageTargetId,
        genericArticleId: null,
        isVehicle: true,
      };
      state.results = [vehicle];
      state.status = 'SUCCEEDED';
      state.clarification = null;
      state.vehicleCandidates = [];
    },
    clearSearch: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(performSearch.pending, (state, action) => {
        state.status = 'LOADING';
        state.error = null;
        // A new search means fresh facets — stale filter values would silently
        // hide the new results.
        state.filters = DEFAULT_FILTERS;
        state.sortOrder = 'best';
        // Save the query and mode being searched
        if (action.meta.arg.query) state.query = action.meta.arg.query;
        if (action.meta.arg.mode) state.mode = action.meta.arg.mode;
        // originalQuery anchors refinements: a refined turn re-submits
        // `originalQuery + discriminator`, so overwriting it with the
        // accumulated query would compound on every pick (the E30 loop).
        if (action.meta.arg.originalQuery) {
          state.originalQuery = action.meta.arg.originalQuery;
        } else if (
          !action.meta.arg.sessionToken &&
          action.meta.arg.mode !== 'vin_parts' &&
          action.meta.arg.query
        ) {
          state.originalQuery = action.meta.arg.query;
        }
      })
      .addCase(performSearch.fulfilled, (state, action) => {
        state.status = 'SUCCEEDED';
        const { products, identifiedVehicles, sessionToken, clarification, status, vehicleCandidates, confidenceScore } =
          action.payload;

        // Terminal state: the server closed the session (round cap). The old
        // token is dead — never resubmit it; the user starts a new search.
        if (status === 'SESSION_ENDED') {
          state.status = 'SESSION_ENDED';
          state.results = [];
          state.sessionToken = null;
          state.clarification = null;
          state.vehicleCandidates = [];
          state.confidenceScore = null;
          state.terminalMessage = action.payload.message ?? null;
          state.aiAssist = action.payload.aiAssist ?? null;
          return;
        }
        state.terminalMessage = null;
        state.aiAssist = null;

        // Merge identified vehicles and products into results for the selectors to process
        // Vehicles are tagged so selectors can separate them
        const vehicles: TaggedVehicleResult[] = (identifiedVehicles ?? []).map((v) => ({
          ...v,
          isVehicle: true as const,
        }));
        state.results = [...vehicles, ...(products ?? [])];

        state.sessionToken = sessionToken ?? null;
        state.clarification = clarification ?? null;
        state.vehicleCandidates = vehicleCandidates ?? [];
        state.confidenceScore = confidenceScore ?? null;
        if (status === 'NEED_MORE_INFO') state.status = 'NEED_MORE_INFO';
      })
      .addCase(performSearch.rejected, (state, action) => {
        state.status = 'FAILED';
        state.error = (action.payload as string) ?? 'Search failed';
      });
  },
});

export const {
  setQuery,
  setResults,
  toggleFilterValue,
  setIncludeOutOfStock,
  removeFilterChip,
  clearFilters,
  setSortOrder,
  toggleBookmark,
  clearBookmarks,
  selectVehicleCandidate,
  clearSearch,
} = searchSlice.actions;

export default searchSlice.reducer;
