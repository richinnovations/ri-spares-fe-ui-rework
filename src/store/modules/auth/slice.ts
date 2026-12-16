import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../index';

export interface AuthUser {
  name: string | null;
  email: string | null;
}

export type AuthStatus = 'unknown' | 'guest' | 'authed';

/**
 * Runtime source of truth for the CUSTOMER session. localStorage (via
 * lib/api/auth) stays the persistence layer; this slice is what components,
 * thunks and listeners read so logged-in vs logged-out behaviour is
 * state-driven. Hydrated once on boot by StoreProvider; updated by the auth
 * hooks on login/register/logout. Supplier/admin sessions remain
 * localStorage-read (module-scoped portals with their own guards).
 */
interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
}

const initialState: AuthState = {
  status: 'unknown',
  user: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** Boot-time snapshot from localStorage (null = no session). */
    authHydrated: (state, action: PayloadAction<AuthUser | null>) => {
      state.status = action.payload ? 'authed' : 'guest';
      state.user = action.payload;
    },
    authLoggedIn: (state, action: PayloadAction<AuthUser>) => {
      state.status = 'authed';
      state.user = action.payload;
    },
    authLoggedOut: (state) => {
      state.status = 'guest';
      state.user = null;
    },
  },
});

export const { authHydrated, authLoggedIn, authLoggedOut } = authSlice.actions;

export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectIsLoggedIn = (state: RootState) => state.auth.status === 'authed';
export const selectAuthUser = (state: RootState) => state.auth.user;
/** False only during the pre-hydration frame. */
export const selectAuthReady = (state: RootState) => state.auth.status !== 'unknown';

export default authSlice.reducer;
