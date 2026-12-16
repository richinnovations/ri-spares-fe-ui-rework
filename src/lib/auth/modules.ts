// Single source of truth for the three app modules (Customer / Supplier / Admin).
// Pure constants + path helpers — NO `window`/node usage — so this is safe to import
// from BOTH the edge middleware and client code. Adding/retheming a module is one entry.

export type ModuleKey = 'customer' | 'supplier' | 'admin';

export interface ModuleConfig {
  key: ModuleKey;
  /** Matches the JWT `type` claim issued by the backend. */
  jwtType: 'user' | 'supplier' | 'admin';
  /** Per-module presence cookie (non-httpOnly); value = access-token `exp` (epoch ms). */
  cookie: string;
  /** localStorage keys, namespaced per module so sessions coexist. */
  tokenKey: string;
  refreshKey: string;
  metaKeys: { name: string; email: string; role: string };
  /** Where to send unauthenticated users for this module. */
  loginPath: string;
  /** Post-login landing for this module. */
  home: string;
  /** Route prefixes that require this module's session. */
  protectedPrefixes: string[];
}

export const MODULE_KEYS: ModuleKey[] = ['customer', 'supplier', 'admin'];

export const MODULES: Record<ModuleKey, ModuleConfig> = {
  customer: {
    key: 'customer',
    jwtType: 'user',
    cookie: 'pl_sess_customer',
    tokenKey: 'auth_token_customer',
    refreshKey: 'refresh_token_customer',
    metaKeys: {
      name: 'user_name_customer',
      email: 'user_email_customer',
      role: 'user_role_customer',
    },
    loginPath: '/auth/login',
    home: '/',
    protectedPrefixes: ['/account', '/profile', '/orders'],
  },
  supplier: {
    key: 'supplier',
    jwtType: 'supplier',
    cookie: 'pl_sess_supplier',
    tokenKey: 'auth_token_supplier',
    refreshKey: 'refresh_token_supplier',
    metaKeys: {
      name: 'user_name_supplier',
      email: 'user_email_supplier',
      role: 'user_role_supplier',
    },
    loginPath: '/auth/supplier/login',
    home: '/supplier/dashboard',
    protectedPrefixes: ['/supplier'],
  },
  admin: {
    key: 'admin',
    jwtType: 'admin',
    cookie: 'pl_sess_admin',
    tokenKey: 'auth_token_admin',
    refreshKey: 'refresh_token_admin',
    metaKeys: {
      name: 'user_name_admin',
      email: 'user_email_admin',
      role: 'user_role_admin',
    },
    loginPath: '/auth/admin/login',
    home: '/admin/dashboard',
    protectedPrefixes: ['/admin'],
  },
};

// Routes that never require auth. '/' is handled specially in middleware (smart redirect).
const PUBLIC_EXACT = new Set(['/', '/search']);
const PUBLIC_PREFIXES = ['/product/'];

// Login/register pages → the module they belong to (for "already logged in → dashboard").
const AUTH_PATHS: Record<string, ModuleKey> = {
  '/auth/login': 'customer',
  '/auth/register': 'customer',
  '/auth/supplier/login': 'supplier',
  '/auth/supplier/register': 'supplier',
  '/auth/admin/login': 'admin',
};

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(prefix + '/');
}

export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_EXACT.has(pathname)) return true;
  return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Which module OWNS a protected path, or null if the path is not a protected area. */
export function moduleForPath(pathname: string): ModuleKey | null {
  for (const key of MODULE_KEYS) {
    if (MODULES[key].protectedPrefixes.some((p) => matchesPrefix(pathname, p))) {
      return key;
    }
  }
  return null;
}

/** The module whose session/token should be used when acting on a given path. */
export function resolveModule(pathname: string): ModuleKey {
  return moduleForPath(pathname) ?? 'customer';
}

/** If `pathname` is a login/register page, the module it belongs to; else null. */
export function authModuleForPath(pathname: string): ModuleKey | null {
  return AUTH_PATHS[pathname] ?? null;
}

/**
 * Validate a post-login `?redirect=` target: must be a same-origin relative path,
 * not an auth page, and within the module's own area. Returns null if unsafe.
 */
export function safeRedirect(param: string | null, module: ModuleKey): string | null {
  if (!param || !param.startsWith('/') || param.startsWith('//')) return null;
  if (param.startsWith('/auth')) return null;
  if (module === 'customer') {
    if (param.startsWith('/supplier') || param.startsWith('/admin')) return null;
    return param;
  }
  return param.startsWith('/' + module) ? param : null;
}
