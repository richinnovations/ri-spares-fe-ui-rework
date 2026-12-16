# Role-Based Routing Design

**Date:** 2026-04-18

## Goal

Implement middleware-enforced role-based routing for the Next.js frontend supporting three user types (customer, supplier, admin) that coexist in a single application, with each role having access only to its own protected routes.

---

## Section 1 — Cookie & Auth Layer

### Cookie Strategy

Two non-httpOnly cookies set by the client after login:

| Cookie | Values | Purpose |
|---|---|---|
| `auth_present` | `1` | Signals authenticated session to middleware |
| `user_role` | `customer` \| `supplier` \| `admin` | Role signal for middleware route enforcement |

Both cookies must be non-httpOnly so Next.js middleware (Edge Runtime) can read them via `request.cookies`.

### Changes to `src/lib/api/auth.ts`

- `setTokens(tokens, role: UserRole)` — sets `auth_present` + `user_role` cookies with `path=/; SameSite=Lax`
- `clearTokens()` — deletes both cookies by setting `Max-Age=0`
- `getSessionFromStorage()` — returns `userType` read from `user_role` cookie (`document.cookie` parse), alongside existing `loggedIn`, `name`, `email`

### Changes to `useAuthStatus()` hook

Returns `userType: UserRole | undefined` as a new field. No other breaking changes.

---

## Section 2 — Middleware Routing Rules

### Route Classification

| Prefix / Path | Allowed role | Unauthenticated redirect | Wrong-role redirect |
|---|---|---|---|
| `/`, `/search`, `/product/[id]` | Public — anyone | — | — |
| `/auth/login`, `/auth/register` | Unauthenticated only | — (allow) | `getRoleHome(role)` |
| `/auth/admin/login` | Unauthenticated only | — (allow) | `getRoleHome(role)` |
| `/account`, `/profile`, `/orders/*` | `customer` | `/auth/login` | `getRoleHome(role)` |
| `/supplier/*` | `supplier` | `/auth/login` | `getRoleHome(role)` |
| `/admin/*` | `admin` | `/auth/admin/login` | `getRoleHome(role)` |

### Middleware Decision Tree (evaluated in order)

1. Path is public → `next()` immediately, no cookie checks
2. Path is an auth page + `auth_present` cookie present → redirect to `getRoleHome(user_role)`
3. Path is protected + no `auth_present` → redirect to login (`/auth/admin/login` for `/admin/*`, else `/auth/login`)
4. Path is protected + `auth_present` + role mismatch → redirect to `getRoleHome(user_role)`
5. Path is protected + `auth_present` + role matches → `next()`

No `?redirect=` query param — wrong-role users land on their own role home, no redirect chain.

### `getRoleHome` logic

```
customer  →  /
supplier  →  /supplier/dashboard
admin     →  /admin/dashboard
```

---

## Section 3 — Supplier Route Tree

The existing `SupplierLayout.tsx` SPA (with `activeTab` state) is replaced by real Next.js routes.

### New file structure under `src/app/supplier/`

```
src/app/supplier/
  layout.tsx               ← sidebar nav using usePathname() for active state; renders <children>
  page.tsx                 ← redirect to /supplier/dashboard
  dashboard/page.tsx
  orders/page.tsx
  products/
    page.tsx               ← all products list
    add/page.tsx
    catalogs/page.tsx
  delivery/page.tsx
  messages/page.tsx
  earnings/page.tsx
  withdraw/page.tsx
  upload/page.tsx
  profile/page.tsx
  settings/
    store/page.tsx
    payment/page.tsx
```

### Migration approach

- Remove `activeTab` state and `renderContent()` switch from `SupplierLayout.tsx`
- Sidebar tab `onClick` handlers become `router.push('/supplier/<route>')`
- Active tab highlight uses `usePathname()` instead of `activeTab` comparison
- Existing tab content components are extracted into their corresponding `page.tsx` files without being rewritten
- Sidebar visual structure is unchanged

---

## Section 4 — Supporting Hooks & Utilities

### New file: `src/lib/auth/roles.ts`

Single source of truth for role logic, used by both middleware and client code:

```typescript
export type UserRole = 'customer' | 'supplier' | 'admin';

export function getRoleHome(role: UserRole | string | undefined): string {
  if (role === 'supplier') return '/supplier/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  return '/';
}

export function getRoleLoginPath(pathname: string): string {
  if (pathname.startsWith('/admin')) return '/auth/admin/login';
  return '/auth/login';
}
```

### Login page changes

Three login pages (`/auth/login`, `/auth/register` post-login, `/auth/admin/login`) update their success handler to call `router.push(getRoleHome(role))` using the `role` field from the login API response. No hardcoded redirect paths.

---

## Files Created or Modified

| File | Action |
|---|---|
| `src/lib/auth/roles.ts` | Create — role utilities |
| `src/lib/api/auth.ts` | Modify — cookie set/clear, `getSessionFromStorage` returns `userType` |
| `src/middleware.ts` | Modify — full rewrite with role-aware rules |
| `src/features/auth/hooks/useAuthStatus.ts` | Modify — add `userType` field |
| `src/features/supplier/components/SupplierLayout.tsx` | Modify — remove SPA tab logic, use `usePathname()` |
| `src/app/supplier/layout.tsx` | Create — thin layout wrapping SupplierLayout |
| `src/app/supplier/page.tsx` | Create — redirect to `/supplier/dashboard` |
| `src/app/supplier/dashboard/page.tsx` | Create |
| `src/app/supplier/orders/page.tsx` | Create |
| `src/app/supplier/products/page.tsx` | Create |
| `src/app/supplier/products/add/page.tsx` | Create |
| `src/app/supplier/products/catalogs/page.tsx` | Create |
| `src/app/supplier/delivery/page.tsx` | Create |
| `src/app/supplier/messages/page.tsx` | Create |
| `src/app/supplier/earnings/page.tsx` | Create |
| `src/app/supplier/withdraw/page.tsx` | Create |
| `src/app/supplier/upload/page.tsx` | Create |
| `src/app/supplier/profile/page.tsx` | Create |
| `src/app/supplier/settings/store/page.tsx` | Create |
| `src/app/supplier/settings/payment/page.tsx` | Create |
| `src/app/auth/login/page.tsx` | Modify — use `getRoleHome()` after login |
| `src/app/auth/register/page.tsx` | Modify — use `getRoleHome()` after login |
| `src/app/auth/admin/login/page.tsx` | Modify — use `getRoleHome()` after login |
