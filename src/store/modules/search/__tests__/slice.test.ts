import reducer, { clearSearch } from '../slice';
import { performSearch } from '../extra-reducers';
import type { SmartSearchResult } from '@/features/search/services/searchService';

// Regression tests for the smart-search refinement loop: originalQuery must
// stay anchored to the user's true original query across refinement turns,
// otherwise each variant pick re-appends the discriminator to an already
// appended query ("Bmw 3 series Bmw 3 (E30) 315 Bmw 3 (E30) 315 ...").
describe('search slice — performSearch.pending originalQuery handling', () => {
  const initial = reducer(undefined, { type: '@@INIT' });

  it('fresh search (no session token) sets originalQuery to the query', () => {
    const state = reducer(
      initial,
      performSearch.pending('req1', { query: 'Bmw 3 series', mode: 'semantic' }),
    );
    expect(state.originalQuery).toBe('Bmw 3 series');
    expect(state.query).toBe('Bmw 3 series');
  });

  it('refinement turn uses the explicit originalQuery, not the accumulated query', () => {
    const afterFresh = reducer(
      initial,
      performSearch.pending('req1', { query: 'Bmw 3 series', mode: 'semantic' }),
    );
    const state = reducer(
      afterFresh,
      performSearch.pending('req2', {
        query: 'Bmw 3 series Bmw 3 (E30) 315',
        mode: 'semantic',
        sessionToken: 'smart-abc-123',
        originalQuery: 'Bmw 3 series',
      }),
    );
    expect(state.originalQuery).toBe('Bmw 3 series');
    expect(state.query).toBe('Bmw 3 series Bmw 3 (E30) 315');
  });

  it('refinement turn without explicit originalQuery keeps the prior original', () => {
    const afterFresh = reducer(
      initial,
      performSearch.pending('req1', { query: 'Bmw 3 series', mode: 'semantic' }),
    );
    const state = reducer(
      afterFresh,
      performSearch.pending('req2', {
        query: 'Bmw 3 series Bmw 3 (E30) 315',
        mode: 'semantic',
        sessionToken: 'smart-abc-123',
      }),
    );
    expect(state.originalQuery).toBe('Bmw 3 series');
  });

  it('vin_parts search never overwrites originalQuery (legacy behavior)', () => {
    const afterFresh = reducer(
      initial,
      performSearch.pending('req1', { query: 'WVWZZZ1KZ5W000001', mode: 'vin' }),
    );
    const state = reducer(
      afterFresh,
      performSearch.pending('req2', { query: 'brake pads', mode: 'vin_parts' }),
    );
    expect(state.originalQuery).toBe('WVWZZZ1KZ5W000001');
  });
});

// The server ends a session after the round cap (SESSION_ENDED). The slice
// must treat it as terminal: dead token dropped, terminal message stored, and
// clearSearch returns everything to the initial state for the fresh start.
describe('search slice — SESSION_ENDED handling', () => {
  const initial = reducer(undefined, { type: '@@INIT' });

  const sessionEndedPayload: SmartSearchResult = {
    sessionToken: 'smart-abc-123',
    status: 'SESSION_ENDED',
    message: 'We couldn’t find a match for your search. Please start a new search.',
    aiAssist: { llmTried: true, llmHelped: false },
    clarification: null,
    products: [],
    identifiedVehicles: [],
    vehicleCandidates: [],
  };

  const endedState = reducer(
    initial,
    performSearch.fulfilled(sessionEndedPayload, 'req1', {
      query: 'blue one',
      mode: 'semantic',
      sessionToken: 'smart-abc-123',
    }),
  );

  it('sets the terminal status and stores the server message + aiAssist', () => {
    expect(endedState.status).toBe('SESSION_ENDED');
    expect(endedState.terminalMessage).toContain('start a new search');
    expect(endedState.aiAssist).toEqual({ llmTried: true, llmHelped: false });
  });

  it('drops the dead session token and clears refinement state', () => {
    expect(endedState.sessionToken).toBeNull();
    expect(endedState.results).toEqual([]);
    expect(endedState.clarification).toBeNull();
    expect(endedState.vehicleCandidates).toEqual([]);
  });

  it('a later successful search clears the terminal state', () => {
    const revived = reducer(
      endedState,
      performSearch.fulfilled(
        { ...sessionEndedPayload, status: 'CREATED', message: undefined, aiAssist: null, sessionToken: 'smart-new' },
        'req2',
        { query: 'brake pads golf', mode: 'semantic' },
      ),
    );
    expect(revived.status).toBe('SUCCEEDED');
    expect(revived.terminalMessage).toBeNull();
    expect(revived.aiAssist).toBeNull();
    expect(revived.sessionToken).toBe('smart-new');
  });

  it('clearSearch resets to the initial state (Start new search)', () => {
    expect(reducer(endedState, clearSearch())).toEqual(initial);
  });
});
