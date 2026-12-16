import { createAsyncThunk } from '@reduxjs/toolkit';
import { searchService, SmartSearchResult } from '@/features/search/services/searchService';
import type { SearchMode, VinSearchResult } from '@/features/search/types/searchTypes';
import { RootState } from '../../index';

interface PerformSearchArgs {
  query: string;
  mode: SearchMode;
  sessionToken?: string;
  /** The user's true original query (URL `oq`) — refinement turns must not
   *  overwrite it with the accumulated refined query. */
  originalQuery?: string;
  /** Settled vehicle identity: VIN flows carry `vin`; a "which version?"
   *  pick carries `ktypeId`/`linkageTargetId` (no VIN exists). */
  vehicleContext?: Partial<VinSearchResult>;
}

export const performSearch = createAsyncThunk<
  SmartSearchResult,
  PerformSearchArgs,
  { state: RootState; rejectValue: string }
>('search/performSearch', async (payload, { rejectWithValue, getState }) => {
  const { query, mode, sessionToken } = payload;
  let { vehicleContext } = payload;

  try {
    // Auto-inject vehicle context from state if it's missing in vin_parts mode
    if (mode === 'vin_parts' && !vehicleContext) {
      const results = getState().search.results;
      const vehicle = results.find(
        (r): r is Extract<typeof r, { vin: string }> => 'vin' in r && !!r.vin,
      );
      if (vehicle) vehicleContext = vehicle;
    }

    if (mode === 'vin') {
      return await searchService.searchSmart('VIN_LOOKUP', { text: query }, sessionToken);
    }
    if (mode === 'part') {
      return await searchService.searchSmart('PART_NUMBER', { text: query }, sessionToken);
    }
    if (mode === 'vin_parts' && vehicleContext?.vin) {
      // Build the combined VIN query format the backend expects
      const vinContextString = `VIN:[${vehicleContext.vin}]`;
      return await searchService.searchSmart(
        'SMART',
        { text: `${vinContextString} ${query}`, vehicleContext },
        sessionToken,
      );
    }
    // A vehicleContext with linkageTargetId makes the backend skip text
    // resolution and fetch parts for the already-settled vehicle.
    return await searchService.searchSmart('SMART', { text: query, vehicleContext }, sessionToken);
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Search failed');
  }
});
