import reducer, {
  authHydrated,
  authLoggedIn,
  authLoggedOut,
  selectAuthReady,
  selectIsLoggedIn,
} from '../slice';
import type { RootState } from '../../../index';

const asRoot = (auth: ReturnType<typeof reducer>) => ({ auth }) as RootState;

describe('auth slice', () => {
  it('starts unknown (pre-hydration)', () => {
    const state = reducer(undefined, { type: 'init' });
    expect(state.status).toBe('unknown');
    expect(selectAuthReady(asRoot(state))).toBe(false);
  });

  it('hydrates to authed with a session snapshot', () => {
    const state = reducer(undefined, authHydrated({ name: 'Ravi', email: 'r@x.co' }));
    expect(state.status).toBe('authed');
    expect(selectIsLoggedIn(asRoot(state))).toBe(true);
    expect(state.user?.name).toBe('Ravi');
  });

  it('hydrates to guest without a session', () => {
    const state = reducer(undefined, authHydrated(null));
    expect(state.status).toBe('guest');
    expect(selectAuthReady(asRoot(state))).toBe(true);
    expect(selectIsLoggedIn(asRoot(state))).toBe(false);
  });

  it('login and logout flip status', () => {
    let state = reducer(undefined, authHydrated(null));
    state = reducer(state, authLoggedIn({ name: 'Ravi', email: 'r@x.co' }));
    expect(state.status).toBe('authed');
    state = reducer(state, authLoggedOut());
    expect(state.status).toBe('guest');
    expect(state.user).toBeNull();
  });
});
