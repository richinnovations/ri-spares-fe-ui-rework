// src/lib/api/types.ts
//
// Shared types for the unified axios client (src/lib/api/client.ts).
// partlogiq-server wraps every response in ApiResponse<T>.
// partlogiq-search returns data directly — each service types its own return.

import type { ModuleKey } from '@/lib/auth/modules';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ── Unified-client per-request config ─────────────────────────────────────────
//
// One axios instance backs the whole app; per-request behaviour is chosen through
// `config.meta`. `serverApi`/`searchApi` (see client.ts) just preset `target`; every
// other flag has a sensible default derived from the target inside the interceptor.

/**
 * Which backend a request targets — selects the baseURL and default use-case profile.
 *  - `server`   → partlogiq-server (authed REST API)
 *  - `search`   → partlogiq-search (multi-tenant search microservice)
 *  - `resolver` → apresolver (deterministic vehicle resolver, FastAPI)
 */
export type ApiTarget = 'server' | 'search' | 'resolver';

/**
 * Which token to attach:
 *  - a specific `ModuleKey` → that module's token
 *  - `'module'` → the module that owns the current route (resolveModule)
 *  - `'none'`   → send no Authorization header
 */
export type ApiAuth = ModuleKey | 'module' | 'none';

export interface RequestMeta {
  /** Backend to hit. Default `'server'`. */
  target?: ApiTarget;
  /** Token strategy. Default `'module'` for server, `'customer'` for search. */
  auth?: ApiAuth;
  /** Attach `x-tenant-id`. Default `true` for search, `false` for server. */
  tenant?: boolean;
  /** On 401, clear the session + redirect to login. Default `true` for server, `false` for search. */
  redirectOn401?: boolean;
  /** Retry idempotent (GET) requests on network/5xx errors, up to N times. Default `0`. */
  retry?: number;
}

// Teach axios about `config.meta` so it is type-checked at every call site.
declare module 'axios' {
  interface AxiosRequestConfig {
    meta?: RequestMeta;
  }
}

// ── Auth DTOs ────────────────────────────────────────────────────────────────

export interface LoginCustomerDto {
  email: string;
  password: string;
}

export interface RegisterCustomerDto {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginSupplierDto {
  email: string;
  password: string;
}

export interface RegisterSupplierDto {
  email: string;
  password: string;
  business_name: string;
  phone: string;
}

export interface LoginAdminDto {
  email: string;
  password: string;
}

export interface AuthTokenPayload {
  accessToken: string;
  refreshToken: string;
}

export interface CustomerUser {
  id: string;
  fullName: string;
  email: string;
}

export interface SupplierUser {
  id: string;
  businessName: string;
  email: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
}

export interface CustomerLoginResponse extends AuthTokenPayload {
  user: CustomerUser;
}

export interface SupplierLoginResponse extends AuthTokenPayload {
  supplier: SupplierUser;
}

export interface AdminLoginResponse extends AuthTokenPayload {
  user: AdminUser;
}
