// src/lib/api/auth.ts
//
// Module-scoped session storage. Each module (customer/supplier/admin) keeps its own
// localStorage token keys and its own non-httpOnly presence cookie, so all three can be
// logged in at once in the same browser. The cookie value is the access token's `exp`
// (epoch ms) so middleware.ts (which cannot read localStorage) can detect expiry.

import { MODULES, MODULE_KEYS, type ModuleKey } from '@/lib/auth/modules';

export interface ModuleSession {
  loggedIn: boolean;
  name: string | null;
  email: string | null;
  role: string | null;
}

function setCookie(name: string, value: string, days = 7): void {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; path=/; expires=${expires}; SameSite=Lax`;
}

function deleteCookie(name: string): void {
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

/** Decode a JWT payload (no signature verification — for reading exp/type/role only). */
export function decodeJwt(
  token: string,
): { exp?: number; type?: string; role?: string; id?: string; email?: string } | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getAccessToken(module: ModuleKey): string | null {
  return localStorage.getItem(MODULES[module].tokenKey);
}

export function getRefreshToken(module: ModuleKey): string | null {
  return localStorage.getItem(MODULES[module].refreshKey);
}

export function setSession(
  module: ModuleKey,
  params: { access: string; refresh: string; name: string; email: string; role?: string },
): void {
  const cfg = MODULES[module];
  localStorage.setItem(cfg.tokenKey, params.access);
  localStorage.setItem(cfg.refreshKey, params.refresh);
  localStorage.setItem(cfg.metaKeys.name, params.name);
  localStorage.setItem(cfg.metaKeys.email, params.email);
  if (params.role) localStorage.setItem(cfg.metaKeys.role, params.role);

  // Presence cookie: value = access-token exp in epoch ms (fallback 1 day from now).
  const decoded = decodeJwt(params.access);
  const expMs = decoded?.exp ? decoded.exp * 1000 : Date.now() + 864e5;
  setCookie(cfg.cookie, String(expMs));
}

/** Update stored name/email/role for a module without re-issuing tokens (e.g. profile edit). */
export function setSessionMeta(
  module: ModuleKey,
  params: { name?: string; email?: string; role?: string },
): void {
  const cfg = MODULES[module];
  if (params.name != null) localStorage.setItem(cfg.metaKeys.name, params.name);
  if (params.email != null) localStorage.setItem(cfg.metaKeys.email, params.email);
  if (params.role != null) localStorage.setItem(cfg.metaKeys.role, params.role);
}

export function clearSession(module: ModuleKey): void {
  const cfg = MODULES[module];
  localStorage.removeItem(cfg.tokenKey);
  localStorage.removeItem(cfg.refreshKey);
  localStorage.removeItem(cfg.metaKeys.name);
  localStorage.removeItem(cfg.metaKeys.email);
  localStorage.removeItem(cfg.metaKeys.role);
  deleteCookie(cfg.cookie);
}

export function getSession(module: ModuleKey): ModuleSession {
  const cfg = MODULES[module];
  const token = localStorage.getItem(cfg.tokenKey);
  if (!token) return { loggedIn: false, name: null, email: null, role: null };
  return {
    loggedIn: true,
    name: localStorage.getItem(cfg.metaKeys.name),
    email: localStorage.getItem(cfg.metaKeys.email),
    role: localStorage.getItem(cfg.metaKeys.role),
  };
}

/** Modules that currently have a stored token (for UI that needs to know all sessions). */
export function getActiveModules(): ModuleKey[] {
  return MODULE_KEYS.filter((m) => !!localStorage.getItem(MODULES[m].tokenKey));
}
