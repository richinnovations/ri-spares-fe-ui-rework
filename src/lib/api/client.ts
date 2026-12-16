// src/lib/api/client.ts
//
// The single axios instance for the whole app. The browser talks to the NestJS backends
// directly — there is no proxy layer. One instance, one interceptor chain; per-request behaviour is
// chosen through `config.meta` (see types.ts `RequestMeta`):
//
//   • target        'server' | 'search' | 'resolver'  → picks the baseURL + default profile
//   • auth          which token to attach (ModuleKey | 'module' | 'none')
//   • tenant        attach x-tenant-id (search)
//   • redirectOn401 clear session + bounce to login (authed server pages)
//   • retry         retry idempotent GETs on network/5xx
//
// Each backend's baseURL and default behaviour live in the TARGETS registry below.
// `serverApi` / `searchApi` / `resolverApi` are ergonomic presets over this instance — most
// code uses those; anything bespoke can call `apiClient` with an explicit `meta`.

import axios, {
  AxiosError,
  type AxiosResponse,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { getAccessToken, clearSession } from './auth';
import { MODULES, resolveModule, type ModuleKey } from '@/lib/auth/modules';
import { toApiError } from './errors';
import type { ApiTarget, ApiAuth, RequestMeta } from './types';

// ── Target registry ─────────────────────────────────────────────────────────
//
// One entry per backend. To add a service: add a member to `ApiTarget` (types.ts) and an
// entry here (its baseURL + default use-case profile), then optionally a preset at the
// bottom. Nothing else in the client needs to change — no more binary branching.

interface TargetProfile {
  /** Read lazily at call time so Next-inlined env vars are picked up. */
  baseUrl: () => string | undefined;
  /** Default token strategy for this backend (overridable per request via meta.auth). */
  auth: ApiAuth;
  /** Default: attach x-tenant-id. */
  tenant: boolean;
  /** Default: clear session + redirect to login on 401. */
  redirectOn401: boolean;
}

const TARGETS: Record<ApiTarget, TargetProfile> = {
  // partlogiq-server — authed REST API. Module-scoped token; bounce to login on 401.
  server: {
    baseUrl: () => process.env.NEXT_PUBLIC_MAIN_BACKEND_URL,
    auth: 'module',
    tenant: false,
    redirectOn401: true,
  },
  // partlogiq-search — multi-tenant search. Always x-tenant-id; guest-friendly (no redirect).
  search: {
    baseUrl: () => process.env.NEXT_PUBLIC_SEARCH_BACKEND_URL,
    auth: 'customer',
    tenant: true,
    redirectOn401: false,
  },
  // apresolver — deterministic vehicle resolver (FastAPI). Public: no session, no tenant.
  resolver: {
    baseUrl: () => process.env.NEXT_PUBLIC_RESOLVER_BACKEND_URL,
    auth: 'none',
    tenant: false,
    redirectOn401: false,
  },
};

// ── Resolved per-request behaviour (meta over target-profile defaults) ─────────

interface ResolvedMeta {
  target: ApiTarget;
  auth: ApiAuth;
  tenant: boolean;
  redirectOn401: boolean;
  retry: number;
}

function resolveMeta(meta: RequestMeta | undefined): ResolvedMeta {
  const target = meta?.target ?? 'server';
  const profile = TARGETS[target];
  return {
    target,
    auth: meta?.auth ?? profile.auth,
    tenant: meta?.tenant ?? profile.tenant,
    redirectOn401: meta?.redirectOn401 ?? profile.redirectOn401,
    retry: meta?.retry ?? 0,
  };
}

/** The module whose session governs the current request. */
function moduleFor(auth: ApiAuth): ModuleKey {
  if (auth === 'module') {
    return typeof window === 'undefined' ? 'customer' : resolveModule(window.location.pathname);
  }
  if (auth === 'none') return 'customer'; // only used for 401 redirect target; token isn't attached
  return auth;
}

function tokenFor(auth: ApiAuth): string | null {
  if (auth === 'none' || typeof window === 'undefined') return null;
  return getAccessToken(moduleFor(auth));
}

// ── The instance ───────────────────────────────────────────────────────────────

const apiClient = axios.create({
  timeout: 60_000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const meta = resolveMeta(config.meta);

  config.baseURL = TARGETS[meta.target].baseUrl();

  if (meta.tenant) {
    config.headers['x-tenant-id'] = process.env.NEXT_PUBLIC_SEARCH_TENANT_ID ?? '';
  }

  const token = tokenFor(meta.auth);
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  return config;
});

// Internal retry bookkeeping — kept off the public RequestMeta surface.
type RetriableConfig = InternalAxiosRequestConfig & { __retryCount?: number };

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const meta = resolveMeta(config?.meta);
    const status = error.response?.status;
    const method = (config?.method ?? 'get').toLowerCase();
    const url = config?.url ?? 'unknown';

    // Retry idempotent GETs on network errors / 5xx, with linear backoff.
    const isRetriable = !error.response || (status !== undefined && status >= 500 && status < 600);
    if (config && method === 'get' && isRetriable && meta.retry > 0) {
      config.__retryCount = config.__retryCount ?? 0;
      if (config.__retryCount < meta.retry) {
        config.__retryCount += 1;
        await new Promise((r) => setTimeout(r, 300 * config.__retryCount!));
        return apiClient(config);
      }
    }

    const apiError = toApiError(error);
    console.error(`[api:${meta.target}] ${method.toUpperCase()} ${url} → ${status ?? 'NETWORK'}: ${apiError.message}`);

    // 401 on an authed server page: clear only that module's session and bounce to its
    // login (preserving ?redirect). Auth endpoints (wrong password) are the form's to handle.
    const isAuthRequest = url.includes('/auth/');
    if (status === 401 && meta.redirectOn401 && !isAuthRequest && typeof window !== 'undefined') {
      const moduleKey = moduleFor(meta.auth);
      clearSession(moduleKey);
      const here = window.location.pathname + window.location.search;
      window.location.href = `${MODULES[moduleKey].loginPath}?redirect=${encodeURIComponent(here)}`;
    }

    return Promise.reject(apiError);
  },
);

export default apiClient;

// ── Ergonomic presets ────────────────────────────────────────────────────────
//
// Same method surface as an axios instance (returns AxiosResponse<T>), so existing call
// sites — `const { data } = await serverApi.get<...>(url)` — work unchanged.

// The response-type generic defaults to `any` to mirror axios's own method signatures
// (`get<T = any>`, etc.), so call sites that don't parameterize keep `.data` ergonomics.
// Every real service call passes an explicit `<T>`; the default only preserves drop-in
// compatibility with the previous axios instances.
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ApiClientMethods {
  get: <T = any>(url: string, config?: AxiosRequestConfig) => Promise<AxiosResponse<T>>;
  post: <T = any>(url: string, data?: unknown, config?: AxiosRequestConfig) => Promise<AxiosResponse<T>>;
  put: <T = any>(url: string, data?: unknown, config?: AxiosRequestConfig) => Promise<AxiosResponse<T>>;
  patch: <T = any>(url: string, data?: unknown, config?: AxiosRequestConfig) => Promise<AxiosResponse<T>>;
  delete: <T = any>(url: string, config?: AxiosRequestConfig) => Promise<AxiosResponse<T>>;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function mergeMeta(config: AxiosRequestConfig | undefined, preset: RequestMeta): AxiosRequestConfig {
  // Explicit per-call meta wins over the preset.
  return { ...config, meta: { ...preset, ...config?.meta } };
}

function preset(meta: RequestMeta): ApiClientMethods {
  return {
    get: (url, config) => apiClient.get(url, mergeMeta(config, meta)),
    post: (url, data, config) => apiClient.post(url, data, mergeMeta(config, meta)),
    put: (url, data, config) => apiClient.put(url, data, mergeMeta(config, meta)),
    patch: (url, data, config) => apiClient.patch(url, data, mergeMeta(config, meta)),
    delete: (url, config) => apiClient.delete(url, mergeMeta(config, meta)),
  };
}

/** partlogiq-server: module-scoped token + 401 redirect. */
export const serverApi: ApiClientMethods = preset({ target: 'server' });

/** partlogiq-search: x-tenant-id + optional customer token, guest-friendly (no 401 redirect). */
export const searchApi: ApiClientMethods = preset({ target: 'search' });

/** apresolver: deterministic vehicle resolver — public (no session, no tenant, no redirect). */
export const resolverApi: ApiClientMethods = preset({ target: 'resolver' });
